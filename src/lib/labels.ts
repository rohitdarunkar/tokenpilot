import type { QualityRequirement, TaskType } from "./engine/types";

/** Display strings used by the analyzer form, keyed by the engine's enum values. */
export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification_extraction: "Classification / Extraction",
  summarisation: "Summarisation",
  code_generation: "Code Generation",
  rag_qa: "RAG / Q&A",
  agentic: "Agentic / Multi-step",
};

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

function invert<K extends string>(map: Record<K, string>): Record<string, K> {
  return Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k])) as Record<string, K>;
}

export const TASKS_BY_LABEL = invert(TASK_LABELS);
export const QUALITY_BY_LABEL = invert(QUALITY_LABELS);
