/** Abuse protection for the LLM endpoint: per-IP rate limits and a hard daily spend cap. */

export interface Store {
  /** Atomically add `amount` to an integer counter, refresh its TTL, and return the new value. */
  incrBy(key: string, amount: number, ttlSeconds: number): Promise<number>;
}

export class MemoryStore implements Store {
  private data = new Map<string, { value: number; expiresAt: number }>();
  constructor(private now: () => number = Date.now) {}

  async incrBy(key: string, amount: number, ttlSeconds: number): Promise<number> {
    const t = this.now();
    const hit = this.data.get(key);
    const value = (hit && hit.expiresAt > t ? hit.value : 0) + amount;
    this.data.set(key, { value, expiresAt: t + ttlSeconds * 1000 });
    return value;
  }
}

/** Durable counters over Upstash's REST API, shared across serverless instances. */
export class UpstashStore implements Store {
  constructor(
    private url: string,
    private token: string,
    private fetchFn: typeof fetch = fetch,
  ) {}

  async incrBy(key: string, amount: number, ttlSeconds: number): Promise<number> {
    const res = await this.fetchFn(`${this.url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        ["INCRBY", key, String(amount)],
        ["EXPIRE", key, String(ttlSeconds)],
      ]),
    });
    if (!res.ok) throw new Error(`Store responded ${res.status}`);
    const data = (await res.json()) as { result?: number; error?: string }[];
    const value = data[0]?.result;
    if (typeof value !== "number") throw new Error(data[0]?.error ?? "Store returned no value");
    return value;
  }
}

export interface RateLimits {
  perMinute: number;
  perDay: number;
}

export const DEFAULT_LIMITS: RateLimits = { perMinute: 5, perDay: 30 };

export type RateResult = { ok: true } | { ok: false; retryAfterSeconds: number; scope: "minute" | "day" };

export async function checkRateLimit(
  store: Store,
  ip: string,
  nowMs: number,
  limits: RateLimits = DEFAULT_LIMITS,
): Promise<RateResult> {
  const minute = Math.floor(nowMs / 60_000);
  const day = Math.floor(nowMs / 86_400_000);

  const perMinute = await store.incrBy(`rl:m:${ip}:${minute}`, 1, 120);
  if (perMinute > limits.perMinute) {
    return { ok: false, scope: "minute", retryAfterSeconds: 60 - Math.floor((nowMs / 1000) % 60) };
  }
  const perDay = await store.incrBy(`rl:d:${ip}:${day}`, 1, 172_800);
  if (perDay > limits.perDay) {
    return { ok: false, scope: "day", retryAfterSeconds: 86_400 - Math.floor((nowMs / 1000) % 86_400) };
  }
  return { ok: true };
}

/** The brief requires that no visitor can cost more than $5/day, so the budget is clamped below that. */
export const MAX_DAILY_BUDGET_USD = 4.5;

export function clampBudget(requested: number): number {
  if (!Number.isFinite(requested) || requested <= 0) return 0;
  return Math.min(requested, MAX_DAILY_BUDGET_USD);
}

/** Worst-case cost of one call: assume 2 characters per token in, and the full output allowance out. */
export function estimateWorstCaseCostUsd(args: {
  promptChars: number;
  maxOutputTokens: number;
  inputPricePerM: number;
  outputPricePerM: number;
}): number {
  const inputTokens = Math.ceil(args.promptChars / 2);
  return (inputTokens * args.inputPricePerM + args.maxOutputTokens * args.outputPricePerM) / 1_000_000;
}

const MICRO = 1_000_000;

export type SpendResult = { ok: true; spentUsd: number } | { ok: false; spentUsd: number };

/** Reserve the worst-case cost BEFORE calling the model. If it would pass the cap, release it and refuse. */
export async function reserveSpend(store: Store, costUsd: number, budgetUsd: number, nowMs: number): Promise<SpendResult> {
  const day = Math.floor(nowMs / 86_400_000);
  const key = `spend:${day}`;
  const micro = Math.max(1, Math.ceil(costUsd * MICRO));
  const total = await store.incrBy(key, micro, 172_800);
  if (total > Math.floor(budgetUsd * MICRO)) {
    await store.incrBy(key, -micro, 172_800);
    return { ok: false, spentUsd: (total - micro) / MICRO };
  }
  return { ok: true, spentUsd: total / MICRO };
}

export type WindowResult = { ok: true } | { ok: false; retryAfterSeconds: number };

/** Fixed-window limiter for any scope ("reports", "leads", ...). */
export async function checkWindow(
  store: Store,
  scope: string,
  ip: string,
  nowMs: number,
  limit: number,
  windowSeconds: number,
): Promise<WindowResult> {
  const windowId = Math.floor(nowMs / (windowSeconds * 1000));
  const count = await store.incrBy(`w:${scope}:${ip}:${windowId}`, 1, windowSeconds * 2);
  if (count <= limit) return { ok: true };
  const elapsed = Math.floor(nowMs / 1000) % windowSeconds;
  return { ok: false, retryAfterSeconds: windowSeconds - elapsed };
}
