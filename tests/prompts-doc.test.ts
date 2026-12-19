import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildSystemPrompt } from "../src/lib/intake/prompt";

describe("PROMPTS.md", () => {
  it("contains the exact system prompt used in code, so the docs cannot drift", () => {
    const doc = readFileSync("PROMPTS.md", "utf8");
    expect(doc).toContain(buildSystemPrompt());
  });
});
