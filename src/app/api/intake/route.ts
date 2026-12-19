import { NextResponse } from "next/server";
import { clampBudget, MemoryStore, UpstashStore, type Store } from "@/lib/intake/guards";
import { handleIntake, type IntakeEnv } from "@/lib/intake/handler";
import { MAX_DESCRIPTION_CHARS } from "@/lib/intake/prompt";


function num(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return value !== undefined && Number.isFinite(n) ? n : fallback;
}

const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

// One store per server instance. Production uses Upstash so counters are shared across instances.
const store: Store =
  upstashUrl && upstashToken ? new UpstashStore(upstashUrl, upstashToken) : new MemoryStore();

function readEnv(): IntakeEnv {
  return {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: process.env.INTAKE_MODEL ?? "claude-haiku-5-5",
    dailyBudgetUsd: clampBudget(num(process.env.INTAKE_DAILY_BUDGET_USD, 2)),
    // Defaults are Haiku 5.5's higher long-prompt rates, a 5x over-estimate, on purpose.
    inputPricePerM: num(process.env.INTAKE_INPUT_PRICE_PER_M, 0.5),
    outputPricePerM: num(process.env.INTAKE_OUTPUT_PRICE_PER_M, 2.5),
    production: process.env.NODE_ENV === "production",
    durableStore: Boolean(upstashUrl && upstashToken),
    timeoutMs: 15_000,
  };
}

export async function POST(request: Request) {
  const raw = await request.text();
  // Hard body limit before parsing: the description limit plus JSON overhead.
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
