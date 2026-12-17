import { describe, expect, it } from "vitest";
import { analyseWorkload, requestCost } from "../src/lib/engine/engine";
import { getModel } from "../src/lib/data/models";
import { COMMITTED_DISCOUNT } from "../src/lib/engine/config";
import type { WorkloadLine } from "../src/lib/engine/types";

const base: WorkloadLine = {
  id: "l1",
  modelId: "openai/gpt-6.3-astra",
  requestsPerMonth: 40_000,
  inputTokens: 2000,
  outputTokens: 500,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0,
  batchShare: 0,
};

const line = (o: Partial<WorkloadLine> = {}): WorkloadLine => ({ ...base, ...o });

describe("cost engine", () => {
  it("computes current monthly cost from published per-token prices", () => {
    // 40k * (2000*$8 + 500*$40)/1M = 40k * $0.036 = $1,440
    const r = analyseWorkload([line()]);
    expect(r.currentMonthly).toBeCloseTo(1440, 6);
  });

  it("downgrades only to models that meet the quality requirement", () => {
    const frontier = analyseWorkload([line({ quality: "frontier" })]);
    const rec = getModel(frontier.lines[0].recommendedModelId);
    expect(rec.modelClass).toBe("flagship");

    const relaxed = analyseWorkload([line({ quality: "good_enough" })]);
    expect(getModel(relaxed.lines[0].recommendedModelId).modelClass).not.toBe("small");
  });

  it("never recommends a small model for agentic work unless the user accepts 'cheapest'", () => {
    const r = analyseWorkload([line({ task: "agentic", quality: "good_enough" })]);
    expect(getModel(r.lines[0].recommendedModelId).modelClass).not.toBe("small");
    // Only a small, documented share of agentic traffic may be routed down.
    expect(r.lines[0].routing?.easyShare ?? 0).toBeLessThanOrEqual(0.1);
  });

  it("batch savings are zero at 0% and positive when traffic can wait", () => {
    const none = analyseWorkload([line({ quality: "frontier", batchShare: 0 })]);
    const some = analyseWorkload([line({ quality: "frontier", batchShare: 0.5 })]);
    expect(none.byLever.batch).toBe(0);
    expect(some.byLever.batch).toBeGreaterThan(0);
  });

  it("prices caching on the RECOMMENDED model, not the one being replaced", () => {
    const l = line({ quality: "good_enough", cachedPrefixShare: 0.8 });
    const r = analyseWorkload([l]).lines[0];
    const rec = getModel(r.recommendedModelId);
    const current = getModel(l.modelId);
    expect(rec.id).not.toBe(current.id);

    const savingOnRec =
      requestCost(rec, l, { batch: false, cache: false }) -
      requestCost(rec, l, { batch: false, cache: true });
    const savingOnCurrent =
      requestCost(current, l, { batch: false, cache: false }) -
      requestCost(current, l, { batch: false, cache: true });
    // Pipeline caching saving must be based on the cheaper model, so it is smaller.
    expect(r.levers.caching).toBeLessThan(savingOnCurrent * l.requestsPerMonth);
    expect(r.levers.caching).toBeGreaterThan(0);
    expect(savingOnRec).toBeLessThan(savingOnCurrent);
  });

  it("does not double-count: lever savings sum exactly to total savings", () => {
    const l = line({ cachedPrefixShare: 0.6, batchShare: 0.4 });
    const r = analyseWorkload([l]);
    const leverSum = Object.values(r.byLever).reduce((a, b) => a + b, 0);
    expect(leverSum).toBeCloseTo(r.savingsMonthly, 6);
  });

  it("combined savings are less than the sum of each lever applied alone", () => {
    const l = line({ cachedPrefixShare: 0.6, batchShare: 0.5 });
    const cur = getModel(l.modelId);
    const alone =
      l.requestsPerMonth *
      (requestCost(cur, l, { batch: false, cache: false }) -
        requestCost(cur, l, { batch: true, cache: false }) +
        (requestCost(cur, l, { batch: false, cache: false }) -
          requestCost(cur, l, { batch: false, cache: true })));
    const r = analyseWorkload([l]);
    const preCommitted = r.byLever.batch + r.byLever.caching;
    // Batch + caching measured in sequence on the final model, never exceeding naive stacking
    // of both levers on the original expensive model.
    expect(preCommitted).toBeLessThan(alone);
  });

  it("every stage is non-increasing in spend", () => {
    const r = analyseWorkload([line({ cachedPrefixShare: 0.5, batchShare: 0.3 })]);
    const s = r.lines[0].stages;
    for (let i = 1; i < s.length; i++) expect(s[i]).toBeLessThanOrEqual(s[i - 1] + 1e-9);
  });

  it("applies the committed discount as exactly 20% of remaining spend", () => {
    const r = analyseWorkload([line({ quality: "frontier" })]).lines[0];
    const preCommitted = r.stages[4];
    expect(r.levers.committed).toBeCloseTo(preCommitted * COMMITTED_DISCOUNT, 6);
  });

  it("reports an already-efficient setup honestly instead of inventing savings", () => {
    const r = analyseWorkload([
      line({
        modelId: "openai/gpt-6-luna",
        task: "classification_extraction",
        quality: "cheapest",
        requestsPerMonth: 20_000,
      }),
    ]);
    expect(r.verdict).toBe("efficient");
    expect(r.savingsMonthly).toBeLessThan(50);
  });

  it("flags high savings above $1,000/month", () => {
    const r = analyseWorkload([line({ requestsPerMonth: 2_000_000, quality: "good_enough" })]);
    expect(r.verdict).toBe("high_savings");
    expect(r.savingsMonthly).toBeGreaterThan(1000);
  });
});
