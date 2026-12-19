import { NextResponse } from "next/server";
import { MemoryStore, UpstashStore, type Store } from "@/lib/intake/guards";
import { handleCreateReport, type ReportsEnv } from "@/lib/reports/handler";
import { getSiteUrl } from "@/lib/site";

const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const store: Store = upstashUrl && upstashToken ? new UpstashStore(upstashUrl, upstashToken) : new MemoryStore();

const MAX_BODY_CHARS = 20_000;

function readEnv(): ReportsEnv {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const cap = Number(process.env.EMAIL_DAILY_CAP);
  return {
    storage: supabaseUrl && serviceRoleKey ? { url: supabaseUrl.replace(/\/$/, ""), serviceRoleKey } : undefined,
    resend: resendKey
      ? {
          apiKey: resendKey,
          apiUrl: process.env.RESEND_API_URL ?? "https://api.resend.com",
          from: process.env.EMAIL_FROM ?? "TokenPilot <onboarding@resend.dev>",
        }
      : undefined,
    siteUrl: getSiteUrl(),
    emailDailyCap: Number.isFinite(cap) && cap > 0 ? cap : 50,
  };
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) {
    return NextResponse.json({ ok: false, reason: "bad_request", message: "That request was too large." }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    body = undefined;
  }

  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";

  const outcome = await handleCreateReport(
    { store, fetchFn: fetch, env: readEnv(), nowMs: Date.now(), logError: (i) => console.error("[reports]", JSON.stringify(i)) },
    ip,
    body,
  );
  const headers: Record<string, string> = {};
  if ("retryAfterSeconds" in outcome && outcome.retryAfterSeconds) headers["Retry-After"] = String(outcome.retryAfterSeconds);
  return NextResponse.json(outcome.body, { status: outcome.status, headers });
}
