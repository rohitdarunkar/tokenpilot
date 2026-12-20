import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FAQ } from "../src/lib/faq";

const words = (s: string) => s.trim().split(/\s+/).length;

describe("LANDING_COPY.md", () => {
  const doc = readFileSync("LANDING_COPY.md", "utf8");

  it("contains every FAQ question and answer shown on the site, word for word", () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(5);
    for (const item of FAQ) {
      expect(doc).toContain(item.question);
      expect(doc).toContain(item.answer);
    }
    expect(FAQ.map((f) => f.question)).toEqual(expect.arrayContaining(["Is my data stored?", "How accurate is this?"]));
  });

  it("keeps the headline within 10 words and the subheadline within 25", () => {
    const headline = /\*\*Headline[^*]*\*\*\s*(.+)/.exec(doc)?.[1] ?? "";
    const sub = /\*\*Subheadline[^*]*\*\*\s*(.+)/.exec(doc)?.[1] ?? "";
    expect(words(headline)).toBeLessThanOrEqual(10);
    expect(words(sub)).toBeLessThanOrEqual(25);
    expect(doc).toMatch(/MOCKED/);
  });
});
