import type {
  ModelPricing,
  QualityRequirement,
  QualityTier,
  TaskType,
} from "../engine/types";

/**
 * Quality tiers: 1 = frontier, 2 = strong, 3 = capable for simple work, 4 = not recommended.
 *
 * Two layers:
 *  1. CLASS_TIERS gives a default by task type and model class (flagship / mid / small).
 *  2. MODEL_OVERRIDES corrects the default where a benchmark or provider doc says the class
 *     default is wrong (e.g. DeepSeek V4 Pro is priced like a mid model but ranks near the top).
 *
 * Every placement, and every override, is justified with a source in MODEL_TIERS.md.
 */
export const CLASS_TIERS: Record<TaskType, Record<ModelPricing["modelClass"], QualityTier>> = {
  chat: { flagship: 1, mid: 2, small: 3 },
  classification_extraction: { flagship: 1, mid: 2, small: 2 },
  summarisation: { flagship: 1, mid: 2, small: 3 },
  code_generation: { flagship: 1, mid: 2, small: 4 },
  rag_qa: { flagship: 1, mid: 2, small: 3 },
  agentic: { flagship: 1, mid: 3, small: 4 },
};

type Override = Partial<Record<TaskType, QualityTier>>;

export const MODEL_OVERRIDES: Record<string, Override> = {
  // Text Arena puts V4 Pro ~50-70 Elo under #1; priced like a mid model. Judgment: tier 2 everywhere.
  "deepseek/deepseek-v4-pro": {
    chat: 2, summarisation: 2, rag_qa: 2, classification_extraction: 2, code_generation: 2, agentic: 3,
  },
  // No benchmark found for Mistral Large 4; unproven models are not treated as "strong" for
  // quality-sensitive tasks until evidence exists (judgment, see MODEL_TIERS.md).
  "mistral/mistral-large-4": {
    chat: 3, summarisation: 3, rag_qa: 3, classification_extraction: 2, code_generation: 3, agentic: 4,
  },
  // The open-weight release is not directly benchmarked; same conservative treatment (judgment).
  "together/muse-spark-open-816b": {
    chat: 3, summarisation: 3, rag_qa: 3, classification_extraction: 2, code_generation: 3, agentic: 4,
  },
  // No benchmark found for Mistral Small 4; without evidence it is not treated as "strong" (judgment).
  "mistral/mistral-small-4": {
    chat: 3, summarisation: 3, rag_qa: 3, classification_extraction: 2, code_generation: 3, agentic: 4,
  },
  // Llama 3.3 is a 2024 model; Scale's SWE-bench Pro lists old Llama/Codestral entries in single digits.
  "together/llama-3.3-70b-turbo": {
    chat: 3, summarisation: 3, rag_qa: 3, classification_extraction: 2, code_generation: 4, agentic: 4,
  },
  // 3B/8B-class models: Text Arena shows an 8B-class model ~150-250 Elo below the frontier.
  "mistral/ministral-3-3b": {
    chat: 4, summarisation: 4, rag_qa: 4, classification_extraction: 3, code_generation: 4, agentic: 4,
  },
  "together/llama-3-8b-lite": {
    chat: 4, summarisation: 4, rag_qa: 4, classification_extraction: 3, code_generation: 4, agentic: 4,
  },
  // Anthropic's model-selection guide lists agentic tool use for Sonnet and subagent tasks for Haiku.
  "anthropic/claude-sonnet-5-5": { agentic: 2 },
  "anthropic/claude-haiku-5-5": { agentic: 3 },
};

export const MAX_TIER_FOR: Record<QualityRequirement, QualityTier> = {
  frontier: 1,
  good_enough: 2,
  cheapest: 3,
};

export function qualityTier(model: ModelPricing, task: TaskType): QualityTier {
  return MODEL_OVERRIDES[model.id]?.[task] ?? CLASS_TIERS[task][model.modelClass];
}

export function meetsRequirement(
  model: ModelPricing,
  task: TaskType,
  requirement: QualityRequirement,
): boolean {
  return qualityTier(model, task) <= MAX_TIER_FOR[requirement];
}
