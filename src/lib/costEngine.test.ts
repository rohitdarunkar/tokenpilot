import { describe, it, expect } from "vitest";

import {
  calculateBaselineCost,
  calculateOptimizations,
  calculatePortfolio,
} from "./costEngine";

import { modelPricing } from "./pricing/models";

const openAIModel = modelPricing.find(
  (model) => model.id === "gpt-6.1-sol"
)!;

const sampleWorkload = {
  id: "test-1",
  provider: "OpenAI",
  model: "gpt-6.1-sol",
  requests: 100000,
  inputTokens: 2000,
  outputTokens: 500,
  taskType: "Chat",
  quality: "Good enough is fine",
  repeatedPrefix: 40,
  batchEligible: 10,
};

describe("TokenPilot Cost Engine", () => {
  it("calculates baseline input and output costs", () => {
    const result = calculateBaselineCost(
      sampleWorkload,
      openAIModel
    );

    expect(result.inputCost).toBe(200);
    expect(result.outputCost).toBe(250);
    expect(result.totalCost).toBe(450);
  });

  it("calculates caching savings", () => {
    const result = calculateOptimizations(
      sampleWorkload,
      openAIModel
    );

    expect(result.cachingSavings).toBe(76);
  });

  it("calculates batch savings without double-counting cached input", () => {
    const result = calculateOptimizations(
      sampleWorkload,
      openAIModel
    );

    expect(result.batchSavings).toBe(31.2);
  });

  it("calculates Meterline discount on remaining spend", () => {
    const result = calculateOptimizations(
      sampleWorkload,
      openAIModel,
      0.2
    );

    expect(result.meterlineSavings).toBe(68.56);
  });

  it("calculates annual savings", () => {
    const result = calculateOptimizations(
      sampleWorkload,
      openAIModel
    );

    expect(result.annualSavings).toBe(4118.4);
  });

  it("rejects invalid request counts", () => {
    expect(() =>
      calculateBaselineCost(
        { ...sampleWorkload, requests: -100 },
        openAIModel
      )
    ).toThrow();
  });

  it("rejects percentages above 100", () => {
    expect(() =>
      calculateOptimizations(
        { ...sampleWorkload, repeatedPrefix: 150 },
        openAIModel
      )
    ).toThrow();
  });

  it("calculates portfolio totals", () => {
    const result = calculatePortfolio([
      sampleWorkload,
      {
        ...sampleWorkload,
        id: "test-2",
        requests: 50000,
      },
    ]);

    expect(result.summary.monthlyBaseline).toBe(675);
    expect(result.summary.monthlyOptimized).toBe(503.6);
  });
});