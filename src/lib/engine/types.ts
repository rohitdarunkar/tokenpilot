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

export type QualityTier = 1 | 2 | 3 | 4;

export interface ModelPricing {
  id: string;
  provider: Provider;
  name: string;
  modelClass: ModelClass;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M: number | null;
  cacheWriteMultiplier: number;
  batchDiscount: number;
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
  cachedPrefixShare: number;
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
  leverSavingsMonthly: number;
  byLever: LeverSavings;
  verdict: Verdict;
}
