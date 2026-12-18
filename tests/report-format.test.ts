import { describe, expect, it } from "vitest";
import { analyseWorkload } from "../src/lib/engine/engine";
import { formatUSD, isAggressiveSavings, leverChartData, verdictCopy, LEVER_ORDER } from "../src/lib/report/format";
import type { WorkloadLine } from "../src/lib/engine/types";

const base: WorkloadLine = {
  id: "l1",
  modelId: "openai/gpt-6.3-astra",
  requestsPerMonth: 40_000,
  inputTokens: 2000,
  outputTokens: 500,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.5,
  batchShare: 0.2,
};

describe("report formatting", () => {
  it("formats dollars with sensible precision and never shows negative zero", () => {
    expect(formatUSD(1440)).toBe("$1,440");
    expect(formatUSD(4.5)).toBe("$4.50");
    expect(formatUSD(-0.0001)).toBe("$0.00");
  });

  it("orders chart levers exactly as the engine applies them", () => {
    expect(LEVER_ORDER.map((l) => l.key)).toEqual(["downgrade", "routing", "batch", "caching", "committed"]);
    const report = analyseWorkload([base]);
    const data = leverChartData(report);
    expect(data.map((d) => d.key)).toEqual(LEVER_ORDER.map((l) => l.key));
    const sum = data.reduce((s, d) => s + d.value, 0);
    expect(sum).toBeCloseTo(report.savingsMonthly, 6);
  });

  it("describes a tiny, efficient workload honestly", () => {
    const report = analyseWorkload([
      { ...base, modelId: "openai/gpt-6-luna", task: "classification_extraction", quality: "cheapest", requestsPerMonth: 20_000 },
    ]);
    const copy = verdictCopy(report);
    expect(copy.tone).toBe("efficient");
    expect(copy.body).toMatch(/will not invent more/);
  });

  it("points high-savings reports at Meterline", () => {
    const report = analyseWorkload([{ ...base, requestsPerMonth: 2_000_000 }]);
    const copy = verdictCopy(report);
    expect(copy.tone).toBe("high");
    expect(copy.body).toMatch(/Meterline/);
  });

  it("warns when savings exceed 70% of current spend", () => {
    const huge = analyseWorkload([{ ...base, requestsPerMonth: 2_000_000 }]);
    expect(isAggressiveSavings(huge)).toBe(true);
    const frontier = analyseWorkload([{ ...base, quality: "frontier", cachedPrefixShare: 0, batchShare: 0 }]);
    expect(isAggressiveSavings(frontier)).toBe(false);
  });
});
