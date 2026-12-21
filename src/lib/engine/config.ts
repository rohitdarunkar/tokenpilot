import type { TaskType } from "./types";

export const COMMITTED_DISCOUNT = 0.2;

export const CACHE_HIT_RATE = 0.9;

export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  classification_extraction: 0.7,
  summarisation: 0.5,
  rag_qa: 0.4,
  chat: 0.35,
  code_generation: 0.2,
  agentic: 0.1,
};

export const MIN_DOWNGRADE_SAVING = 0.05;

export const HIGH_SAVINGS_MONTHLY = 1000;
export const LOW_SAVINGS_MONTHLY = 50;
export const EFFICIENT_LEVER_SHARE = 0.05;
