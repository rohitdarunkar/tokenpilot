import { NextResponse } from "next/server";
import { clampBudget, MemoryStore, UpstashStore, type Store } from "@/lib/intake/guards";
import { handleIntake, type IntakeEnv } from "@/lib/intake/handler";
import { MAX_DESCRIPTION_CHARS } from "@/lib/intake/prompt";
import type { Provider } from "@/lib/intake/providers";


function num(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return value !== undefined && Number.isFinite(n) ? n : fallback;
}

const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const store: Store =
  upstashUrl && upstashToken ? new UpstashStore(upstashUrl, upstashToken) : new MemoryStore();

function readEnv(): IntakeEnv {
  const geminiKey = process.env.GEMINI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const requested = process.env.INTAKE_PROVIDER;
  const provider: Provider =
    requested === "anthropic" || requested === "gemini" ? requested : geminiKey ? "gemini" : "anthropic";
  const gemini = provider === "gemini";

  return {
    provider,
    apiKey: gemini ? geminiKey : anthropicKey,
    model: process.env.INTAKE_MODEL ?? (gemini ? "gemini-3.8-flash" : "claude-haiku-5-5"),
    dailyBudgetUsd: clampBudget(num(process.env.INTAKE_DAILY_BUDGET_USD, 2)),
    inputPricePerM: num(process.env.INTAKE_INPUT_PRICE_PER_M, gemini ? 1.5 : 0.5),
    outputPricePerM: num(process.env.INTAKE_OUTPUT_PRICE_PER_M, gemini ? 7.5 : 2.5),
    production: process.env.NODE_ENV === "production",
    durableStore: Boolean(upstashUrl && upstashToken),
    timeoutMs: 15_000,
  };
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_DESCRIPTION_CHARS * 2 + 200) {
    return NextResponse.json(
      { ok: false, reason: "too_long", message: `Keep the description under ${MAX_DESCRIPTION_CHARS} characters.` },
      { status: 413 },
    );
  }

  let description: unknown;
  try {
    description = (JSON.parse(raw) as { description?: unknown }).description;
  } catch {
    description = undefined;
  }

  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";

  const outcome = await handleIntake(
    {
      store,
      fetchFn: fetch,
      env: readEnv(),
      nowMs: Date.now(),
      logError: (info) => console.error("[intake]", JSON.stringify(info)),
    },
    ip,
    description,
  );
  const headers: Record<string, string> = {};
  if ("retryAfterSeconds" in outcome && outcome.retryAfterSeconds) headers["Retry-After"] = String(outcome.retryAfterSeconds);
  return NextResponse.json(outcome.body, { status: outcome.status, headers });
}
