import type {
  ModelPricing,
  QualityRequirement,
  QualityTier,
  TaskType,
} from "../engine/types";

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
  "deepseek/deepseek-v4-pro": {
    chat: 2, summarisation: 2, rag_qa: 2, classification_extraction: 2, code_generation: 2, agentic: 3,
  },
  "mistral/mistral-large-4": {
    chat: 3, summarisation: 3, rag_qa: 3, classification_extraction: 2, code_generation: 3, agentic: 4,
  },
  "together/muse-spark-open-816b": {
    chat: 3, summarisation: 3, rag_qa: 3, classification_extraction: 2, code_generation: 3, agentic: 4,
  },
  "mistral/mistral-small-4": {
    chat: 3, summarisation: 3, rag_qa: 3, classification_extraction: 2, code_generation: 3, agentic: 4,
  },
  "together/llama-3.3-70b-turbo": {
    chat: 3, summarisation: 3, rag_qa: 3, classification_extraction: 2, code_generation: 4, agentic: 4,
  },
  "mistral/ministral-3-3b": {
    chat: 4, summarisation: 4, rag_qa: 4, classification_extraction: 3, code_generation: 4, agentic: 4,
  },
  "together/llama-3-8b-lite": {
    chat: 4, summarisation: 4, rag_qa: 4, classification_extraction: 3, code_generation: 4, agentic: 4,
  },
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
