import { describe, expect, it } from "vitest";
import {
  MAX_DAILY_BUDGET_USD,
  MemoryStore,
  UpstashStore,
  checkRateLimit,
  clampBudget,
  estimateWorstCaseCostUsd,
  reserveSpend,
} from "../src/lib/intake/guards";

const T0 = Date.UTC(2026, 11, 18, 10, 0, 0);

describe("rate limiting", () => {
  it("allows the per-minute quota, then blocks with a retry hint", async () => {
    const store = new MemoryStore(() => T0);
    for (let i = 0; i < 5; i++) expect((await checkRateLimit(store, "1.1.1.1", T0)).ok).toBe(true);
    const blocked = await checkRateLimit(store, "1.1.1.1", T0);
    expect(blocked).toMatchObject({ ok: false, scope: "minute" });
    if (!blocked.ok) expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("counts each IP separately and resets in the next minute", async () => {
    const store = new MemoryStore(() => T0);
    for (let i = 0; i < 6; i++) await checkRateLimit(store, "1.1.1.1", T0);
    expect((await checkRateLimit(store, "2.2.2.2", T0)).ok).toBe(true);
    expect((await checkRateLimit(store, "1.1.1.1", T0 + 61_000)).ok).toBe(true);
  });

  it("enforces a per-day ceiling across minutes", async () => {
    const store = new MemoryStore(() => T0);
    let last;
    for (let i = 0; i < 31; i++) last = await checkRateLimit(store, "3.3.3.3", T0 + i * 61_000);
    expect(last).toMatchObject({ ok: false, scope: "day" });
  });
});

describe("daily spend cap", () => {
  it("never lets reserved spend pass the budget, and releases refused reservations", async () => {
    const store = new MemoryStore(() => T0);
    expect((await reserveSpend(store, 0.6, 1, T0)).ok).toBe(true);
    expect((await reserveSpend(store, 0.6, 1, T0)).ok).toBe(false);
    // The refused 0.6 was released, so a smaller call still fits.
    expect((await reserveSpend(store, 0.3, 1, T0)).ok).toBe(true);
  });

  it("clamps any configured budget below the $5/day ceiling", () => {
    expect(clampBudget(100)).toBe(MAX_DAILY_BUDGET_USD);
    expect(MAX_DAILY_BUDGET_USD).toBeLessThan(5);
    expect(clampBudget(-3)).toBe(0);
    expect(clampBudget(Number.NaN)).toBe(0);
  });

  it("estimates a worst-case call cost from prompt size and output allowance", () => {
    const cost = estimateWorstCaseCostUsd({ promptChars: 4000, maxOutputTokens: 1500, inputPricePerM: 0.5, outputPricePerM: 2.5 });
    // 2000 input tokens * $0.5/M + 1500 * $2.5/M = $0.00475
    expect(cost).toBeCloseTo(0.00475, 8);
  });
});

describe("durable store", () => {
  it("sends INCRBY and EXPIRE to Upstash and returns the counter", async () => {
    let sent: unknown;
    const fakeFetch = (async (_url: string, init: RequestInit) => {
      sent = JSON.parse(String(init.body));
      return new Response(JSON.stringify([{ result: 7 }, { result: 1 }]), { status: 200 });
    }) as unknown as typeof fetch;
    const store = new UpstashStore("https://example.upstash.io", "tok", fakeFetch);
    expect(await store.incrBy("k", 2, 60)).toBe(7);
    expect(sent).toEqual([["INCRBY", "k", "2"], ["EXPIRE", "k", "60"]]);
  });
});
