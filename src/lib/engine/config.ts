import type { TaskType } from "./types";

/** Meterline's committed-capacity discount, applied last to remaining list-price spend. */
export const COMMITTED_DISCOUNT = 0.2;

/**
 * Share of cached-prefix tokens that actually hit the cache. Assumption: 90%.
 * Real hit rates depend on traffic gaps vs cache TTL (5 min on Anthropic by default).
 */
export const CACHE_HIT_RATE = 0.9;

/**
 * Assumed share of requests that are "easy" enough for the cheapest capable model.
 * These are judgment calls, documented in ARCHITECTURE.md. Frontier-required lines get 0.
 */
export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  classification_extraction: 0.7,
  summarisation: 0.5,
  rag_qa: 0.4,
  chat: 0.35,
  code_generation: 0.2,
  agentic: 0.1,
};

/** A downgrade must save at least this fraction to be recommended (avoids churn for tiny gains). */
export const MIN_DOWNGRADE_SAVING = 0.05;

export const HIGH_SAVINGS_MONTHLY = 1000;
export const LOW_SAVINGS_MONTHLY = 50;
export const EFFICIENT_LEVER_SHARE = 0.05;
