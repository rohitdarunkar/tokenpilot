import { describe, expect, it } from "vitest";
import { MemoryStore } from "../src/lib/intake/guards";
import { handleIntake, type IntakeEnv } from "../src/lib/intake/handler";
import { buildRequest, extractError, extractText } from "../src/lib/intake/providers";

const NOW = Date.UTC(2026, 11, 19, 10, 0, 0);
const gemini: IntakeEnv = {
  provider: "gemini",
  apiKey: "gem-key",
  model: "gemini-3.8-flash",
  dailyBudgetUsd: 1,
  inputPricePerM: 1.5,
  outputPricePerM: 7.5,
  production: false,
  durableStore: false,
  timeoutMs: 100,
};

const line = {
  id: "support-chat", label: "Support chatbot", modelId: "openai/gpt-6.3-astra", requestsPerMonth: 40000,
  inputTokens: 3000, outputTokens: 300, task: "chat", quality: "good_enough", cachedPrefixShare: 0.6, batchShare: 0,
  inferredFields: ["inputTokens"],
};

describe("provider adapters", () => {
  it("builds a Gemini request with the key in a header, never in the URL", () => {
    const req = buildRequest({ provider: "gemini", apiKey: "secret-key", model: "gemini-3.8-flash" }, "SYS", "USER");
    expect(req.url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent");
    expect(req.url).not.toContain("secret-key");
    expect(req.headers["x-goog-api-key"]).toBe("secret-key");
    const body = JSON.parse(req.body);
    expect(body.generationConfig.responseMimeType).toBe("application/json");
    expect(body.systemInstruction.parts[0].text).toBe("SYS");
  });

  it("extracts text and errors for both providers, ignoring thought parts", () => {
    const g = { candidates: [{ content: { parts: [{ text: "thinking", thought: true }, { text: '{"lines":[]}' }] } }] };
    expect(extractText("gemini", g)).toBe('{"lines":[]}');
    expect(extractText("gemini", { candidates: [] })).toBe("");
    expect(extractText("anthropic", { content: [{ type: "text", text: "hi" }] })).toBe("hi");
    expect(extractError("gemini", { error: { status: "RESOURCE_EXHAUSTED", message: "quota" } })).toEqual({ type: "RESOURCE_EXHAUSTED", message: "quota" });
  });

  it("runs the full intake flow against a mocked Gemini reply", async () => {
    let seenUrl = "";
    const fetchFn = (async (url: string) => {
      seenUrl = url;
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ lines: [line] }) }] } }] }));
    }) as unknown as typeof fetch;
    const out = await handleIntake({ store: new MemoryStore(() => NOW), fetchFn, env: gemini, nowMs: NOW }, "1.1.1.1", "40k chats a month");
    expect(out.status).toBe(200);
    expect(seenUrl).toContain("generativelanguage.googleapis.com");
  });

  it("falls back cleanly when the free quota is exhausted (429), logging the cause", async () => {
    const logs: unknown[] = [];
    const fetchFn = (async () =>
      new Response(JSON.stringify({ error: { status: "RESOURCE_EXHAUSTED", message: "Quota exceeded" } }), { status: 429 })) as unknown as typeof fetch;
    const out = await handleIntake(
      { store: new MemoryStore(() => NOW), fetchFn, env: gemini, nowMs: NOW, logError: (i) => logs.push(i) },
      "1.1.1.1",
      "40k chats a month",
    );
    expect(out.body).toMatchObject({ ok: false, reason: "upstream_error" });
    expect(logs[0]).toMatchObject({ stage: "gemini_response", status: 429, type: "RESOURCE_EXHAUSTED" });
    expect(JSON.stringify(logs)).not.toContain("gem-key");
  });

  it("treats a blocked or empty Gemini answer as a failure, not a crash", async () => {
    const fetchFn = (async () => new Response(JSON.stringify({ candidates: [{ finishReason: "SAFETY" }] }))) as unknown as typeof fetch;
    const out = await handleIntake({ store: new MemoryStore(() => NOW), fetchFn, env: gemini, nowMs: NOW }, "1.1.1.1", "40k chats a month");
    expect(out.body).toMatchObject({ ok: false, reason: "empty" });
  });

  it("retries on a backup model when the first returns 503 high demand", async () => {
    const seen: string[] = [];
    const fetchFn = (async (url: string) => {
      seen.push(url);
      if (seen.length === 1) {
        return new Response(JSON.stringify({ error: { status: "UNAVAILABLE", message: "high demand" } }), { status: 503 });
      }
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ lines: [line] }) }] } }] }));
    }) as unknown as typeof fetch;
    const out = await handleIntake(
      { store: new MemoryStore(() => NOW), fetchFn, env: { ...gemini, fallbackModels: ["gemini-3.6-flash"] }, nowMs: NOW },
      "2.2.2.2",
      "40k chats a month",
    );
    expect(out.status).toBe(200);
    expect(seen).toHaveLength(2);
    expect(seen[0]).toContain("gemini-3.8-flash");
    expect(seen[1]).toContain("gemini-3.6-flash");
  });

  it("does not retry on a non-retryable error such as a bad key (400)", async () => {
    let calls = 0;
    const fetchFn = (async () => {
      calls++;
      return new Response(JSON.stringify({ error: { status: "INVALID_ARGUMENT", message: "bad key" } }), { status: 400 });
    }) as unknown as typeof fetch;
    const out = await handleIntake(
      { store: new MemoryStore(() => NOW), fetchFn, env: { ...gemini, fallbackModels: ["gemini-3.6-flash"] }, nowMs: NOW },
      "3.3.3.3",
      "40k chats a month",
    );
    expect(out.status).toBe(502);
    expect(calls).toBe(1);
  });
});
