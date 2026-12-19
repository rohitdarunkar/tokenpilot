import { getModel, PROVIDER_LABELS } from "../data/models";
import { QUALITY_LABELS, TASK_LABELS } from "../labels";
import type { IntakeResult } from "../schema";

/** A workload row as the analyzer form stores it (display strings, percentages 0-100). */
export interface FormWorkload {
  id: string;
  label?: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  taskType: string;
  quality: string;
  repeatedPrefix: number;
  batchEligible: number;
  /** Form field names whose values the AI estimated rather than read from the text. */
  inferred?: string[];
}

/** Intake JSON key -> form field name(s). The model id drives both the provider and model dropdowns. */
const FIELD_MAP: Record<string, string[]> = {
  modelId: ["provider", "model"],
  requestsPerMonth: ["requests"],
  inputTokens: ["inputTokens"],
  outputTokens: ["outputTokens"],
  task: ["taskType"],
  quality: ["quality"],
  cachedPrefixShare: ["repeatedPrefix"],
  batchShare: ["batchEligible"],
};

export function toFormWorkload(line: IntakeResult["lines"][number], index: number): FormWorkload {
  const model = getModel(line.modelId);
  const inferred = Array.from(new Set(line.inferredFields.flatMap((f) => FIELD_MAP[f] ?? [])));
  return {
    id: `${line.id}-${index}`,
    label: line.label,
    provider: PROVIDER_LABELS[model.provider],
    model: model.id,
    requests: line.requestsPerMonth,
    inputTokens: line.inputTokens,
    outputTokens: line.outputTokens,
    taskType: TASK_LABELS[line.task],
    quality: QUALITY_LABELS[line.quality],
    repeatedPrefix: Math.round(line.cachedPrefixShare * 100),
    batchEligible: Math.round(line.batchShare * 100),
    inferred,
  };
}
