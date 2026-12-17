import { IntakeResultSchema, type IntakeResult } from "../schema";

export type ParseOutcome =
  | { ok: true; data: IntakeResult }
  | { ok: false; reason: "empty" | "not_json" | "invalid_schema"; detail: string };

/** Turn raw LLM text into validated workload lines, or a typed failure for the fallback UI. */
export function parseIntakeResponse(raw: string): ParseOutcome {
  const text = raw.trim();
  if (!text) return { ok: false, reason: "empty", detail: "Model returned no text." };

  const unfenced = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let json: unknown;
  try {
    json = JSON.parse(unfenced);
  } catch {
    return { ok: false, reason: "not_json", detail: "Response was not valid JSON." };
  }

  const parsed = IntakeResultSchema.safeParse(json);
  if (!parsed.success) {
    return {
      ok: false,
      reason: "invalid_schema",
      detail: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    };
  }
  return { ok: true, data: parsed.data };
}
