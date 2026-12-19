/** Provider adapters for the intake call. Pure functions: easy to test, no network here. */

export type Provider = "anthropic" | "gemini";

export interface ProviderConfig {
  provider: Provider;
  apiKey: string;
  model: string;
}

export interface BuiltRequest {
  url: string;
  headers: Record<string, string>;
  body: string;
}

/** Output allowance per provider. Gemini's allowance is larger because thinking tokens count against it. */
export const MAX_OUTPUT_TOKENS: Record<Provider, number> = { anthropic: 1500, gemini: 2500 };

export function buildRequest(cfg: ProviderConfig, system: string, userMessage: string): BuiltRequest {
  if (cfg.provider === "gemini") {
    return {
      url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent`,
      headers: { "content-type": "application/json", "x-goog-api-key": cfg.apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: userMessage }] }],
        generationConfig: {
          maxOutputTokens: MAX_OUTPUT_TOKENS.gemini,
          // Ask for JSON natively; the Zod schema still validates everything.
          responseMimeType: "application/json",
        },
      }),
    };
  }
  return {
    url: "https://api.anthropic.com/v1/messages",
    headers: { "content-type": "application/json", "x-api-key": cfg.apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: cfg.model,
      max_tokens: MAX_OUTPUT_TOKENS.anthropic,
      system,
      messages: [{ role: "user", content: userMessage }],
    }),
  };
}

/** Pull the model's text out of a successful response body. Returns "" if there is none (e.g. blocked). */
export function extractText(provider: Provider, data: unknown): string {
  if (provider === "gemini") {
    const d = data as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
    const parts = d.candidates?.[0]?.content?.parts ?? [];
    return parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
  }
  const d = data as { content?: { type: string; text?: string }[] };
  return (d.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
}

/** Normalise both providers' error bodies into a type and short message for server-side logs. */
export function extractError(provider: Provider, data: unknown): { type?: string; message?: string } {
  if (provider === "gemini") {
    const d = data as { error?: { status?: string; message?: string } };
    return { type: d.error?.status, message: d.error?.message?.slice(0, 200) };
  }
  const d = data as { error?: { type?: string; message?: string } };
  return { type: d.error?.type, message: d.error?.message?.slice(0, 200) };
}
