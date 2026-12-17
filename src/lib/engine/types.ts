export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "together";

export type ModelClass = "flagship" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

export type QualityRequirement = "frontier" | "good_enough" | "cheapest";

/** 1 = frontier, 2 = strong, 3 = capable for simple work, 4 = not recommended. */
export type QualityTier = 1 | 2 | 3 | 4;

export interface ModelPricing {
  id: string;
  provider: Provider;
  name: string;
  modelClass: ModelClass;
  /** USD per 1M tokens, standard (non-batch, non-cached) short-context rate. */
  inputPer1M: number;
  outputPer1M: number;
  /** USD per 1M cached input tokens (cache hit). null = no caching offered. */
  cacheReadPer1M: number | null;
  /** Cache write price as a multiple of input price (1 = no write surcharge). */
  cacheWriteMultiplier: number;
  /** Batch discount as a fraction (0.5 = 50% off). 0 = no batch API. */
  batchDiscount: number;
  /** Whether the provider documents that cache and batch discounts stack. */
  cacheStacksWithBatch: boolean;
  sourceUrl: string;
  checkedOn: string;
  notes?: string;
}

export interface WorkloadLine {
  id: string;
  label?: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  /** Fraction (0-1) of input tokens that is a repeated prefix. */
  cachedPrefixShare: number;
  /** Fraction (0-1) of requests that can wait up to 24 hours. */
  batchShare: number;
}

export type LeverKey = "downgrade" | "routing" | "batch" | "caching" | "committed";

export type LeverSavings = Record<LeverKey, number>;

export interface ModelOption {
  modelId: string;
  monthlyAtList: number;
  qualityTier: QualityTier;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  label?: string;
  currentModelId: string;
  recommendedModelId: string;
  routing: { routerModelId: string; easyShare: number } | null;
  currentMonthly: number;
  optimisedMonthly: number;
  savingsMonthly: number;
  levers: LeverSavings;
  /** Spend after each stage: [current, downgrade, routing, batch, caching, committed]. */
  stages: number[];
  options: ModelOption[];
  reason: string;
  warnings: string[];
}

export type Verdict =
  | "high_savings"
  | "committed_only"
  | "moderate"
  | "efficient";

export interface Report {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  savingsMonthly: number;
  savingsAnnual: number;
  /** Savings from levers 1-4 only (excludes Meterline's committed discount). */
  leverSavingsMonthly: number;
  byLever: LeverSavings;
  verdict: Verdict;
}
