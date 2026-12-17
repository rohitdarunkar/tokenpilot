import { analyseWorkload } from "./engine/engine";
import type { Report, WorkloadLine } from "./engine/types";
import { WorkloadLineSchema } from "./schema";

/** Shape used by the analyzer form (display strings, percentages 0-100). */
export interface WorkloadInput {
  id: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  taskType: string;
  quality: string;
  repeatedPrefix: number;
  batchEligible: number;
}

const TASKS: Record<string, WorkloadLine["task"]> = {
  "Chat": "chat",
  "Classification / Extraction": "classification_extraction",
  "Summarisation": "summarisation",
  "Code Generation": "code_generation",
  "RAG / Q&A": "rag_qa",
  "Agentic / Multi-step": "agentic",
};

const QUALITY: Record<string, WorkloadLine["quality"]> = {
  "Must stay frontier": "frontier",
  "Good enough is fine": "good_enough",
  "Cheapest that works": "cheapest",
};

/** Convert a form row into the engine's validated line type. Throws a readable Error if invalid. */
export function toWorkloadLine(input: WorkloadInput): WorkloadLine {
  const task = TASKS[input.taskType];
  const quality = QUALITY[input.quality];
  if (!task) throw new Error(`Unknown task type: ${input.taskType}`);
  if (!quality) throw new Error(`Unknown quality requirement: ${input.quality}`);

  const parsed = WorkloadLineSchema.safeParse({
    id: input.id,
    modelId: input.model,
    requestsPerMonth: input.requests,
    inputTokens: input.inputTokens,
    outputTokens: input.outputTokens,
    task,
    quality,
    cachedPrefixShare: input.repeatedPrefix / 100,
    batchShare: input.batchEligible / 100,
  });
  if (!parsed.success) {
    const detail = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid workload: ${detail}`);
  }
  return parsed.data;
}

export function analyzeWorkloads(inputs: WorkloadInput[]): Report {
  return analyseWorkload(inputs.map(toWorkloadLine));
}
