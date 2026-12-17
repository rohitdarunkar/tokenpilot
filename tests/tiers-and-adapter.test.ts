import { describe, expect, it } from "vitest";
import { analyzeWorkloads, toWorkloadLine, type WorkloadInput } from "../src/lib/costEngine";
import { getModel, MODELS, PROVIDER_ORDER } from "../src/lib/data/models";
import { meetsRequirement, qualityTier } from "../src/lib/data/tiers";

const form: WorkloadInput = {
  id: "w1",
  provider: "OpenAI",
  model: "openai/gpt-6.3-astra",
  requests: 40000,
  inputTokens: 2000,
  outputTokens: 500,
  taskType: "Chat",
  quality: "Good enough is fine",
  repeatedPrefix: 30,
  batchEligible: 20,
};

describe("form adapter", () => {
  it("maps display strings and percentages to engine values", () => {
    const line = toWorkloadLine(form);
    expect(line).toMatchObject({ task: "chat", quality: "good_enough", cachedPrefixShare: 0.3, batchShare: 0.2 });
  });

  it("rejects unknown models and bad percentages with a readable error", () => {
    expect(() => toWorkloadLine({ ...form, model: "gpt-6.1-sol" })).toThrow(/Invalid workload/);
    expect(() => toWorkloadLine({ ...form, repeatedPrefix: 140 })).toThrow(/Invalid workload/);
    expect(() => toWorkloadLine({ ...form, taskType: "Poetry" })).toThrow(/Unknown task type/);
  });

  it("runs end to end from form input to a report", () => {
    const report = analyzeWorkloads([form]);
    expect(report.currentMonthly).toBeGreaterThan(0);
    expect(report.optimisedMonthly).toBeLessThanOrEqual(report.currentMonthly);
  });
});

describe("model catalog and tiers", () => {
  it("covers all six provider groups, each with a flagship and a smallest model", () => {
    for (const provider of PROVIDER_ORDER) {
      const classes = MODELS.filter((m) => m.provider === provider).map((m) => m.modelClass);
      expect(classes).toContain("flagship");
      expect(classes).toContain("small");
    }
  });

  it("applies per-model overrides over class defaults", () => {
    const pro = getModel("deepseek/deepseek-v4-pro");
    expect(qualityTier(pro, "chat")).toBe(2);
    expect(meetsRequirement(pro, "chat", "frontier")).toBe(false);
    expect(meetsRequirement(getModel("openai/gpt-6.3-astra"), "chat", "frontier")).toBe(true);
  });

  it("keeps tiny models out of chat but allows them for cheap classification", () => {
    const tiny = getModel("mistral/ministral-3-3b");
    expect(meetsRequirement(tiny, "chat", "cheapest")).toBe(false);
    expect(meetsRequirement(tiny, "classification_extraction", "cheapest")).toBe(true);
  });
});
