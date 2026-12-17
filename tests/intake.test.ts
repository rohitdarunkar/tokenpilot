import { describe, expect, it } from "vitest";
import { parseIntakeResponse } from "../src/lib/intake/parse";

const validLine = {
  id: "support-bot",
  modelId: "openai/gpt-6.3-astra",
  requestsPerMonth: 40000,
  inputTokens: 3000,
  outputTokens: 400,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.7,
  batchShare: 0,
  inferredFields: ["inputTokens", "cachedPrefixShare"],
};

describe("intake LLM output validation", () => {
  it("accepts valid JSON, including when wrapped in markdown fences", () => {
    const raw = "```json\n" + JSON.stringify({ lines: [validLine] }) + "\n```";
    const out = parseIntakeResponse(raw);
    expect(out.ok).toBe(true);
    if (out.ok) expect(out.data.lines[0].inferredFields).toContain("inputTokens");
  });

  it("rejects text that is not JSON so the UI can fall back to the manual form", () => {
    const out = parseIntakeResponse("Sure! Here is your workload: about 40k chats.");
    expect(out).toMatchObject({ ok: false, reason: "not_json" });
  });

  it("rejects hallucinated model ids and out-of-range values", () => {
    const bad = { lines: [{ ...validLine, modelId: "openai/gpt-9000", cachedPrefixShare: 1.7 }] };
    const out = parseIntakeResponse(JSON.stringify(bad));
    expect(out).toMatchObject({ ok: false, reason: "invalid_schema" });
  });

  it("rejects empty output and empty line arrays", () => {
    expect(parseIntakeResponse("  ")).toMatchObject({ ok: false, reason: "empty" });
    expect(parseIntakeResponse('{"lines":[]}')).toMatchObject({ ok: false, reason: "invalid_schema" });
  });
});
