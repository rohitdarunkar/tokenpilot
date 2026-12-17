import type { ModelPricing } from "../engine/types";

const CHECKED = "2026-12-15";

const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const ANTHROPIC_CACHE = "https://platform.claude.com/docs/en/build-with-claude/prompt-caching";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const TOGETHER = "https://www.together.ai/pricing";

export const MODELS: ModelPricing[] = [
  // OpenAI
  {
    id: "openai/gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", modelClass: "flagship",
    inputPer1M: 8, outputPer1M: 40, cacheReadPer1M: 0.4, cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5, cacheStacksWithBatch: false, sourceUrl: OPENAI, checkedOn: CHECKED,
    notes: "Standard rate up to 272K input tokens; above that input doubles and output is 1.5x. 30-minute cache write $10/1M.",
  },
  {
    id: "openai/gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", modelClass: "mid",
    inputPer1M: 2, outputPer1M: 10, cacheReadPer1M: 0.1, cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5, cacheStacksWithBatch: false, sourceUrl: OPENAI, checkedOn: CHECKED,
    notes: "30-minute cache write $2.50/1M.",
  },
  {
    id: "openai/gpt-6-luna", provider: "openai", name: "GPT-6 Luna", modelClass: "small",
    inputPer1M: 0.1, outputPer1M: 0.5, cacheReadPer1M: 0.01, cacheWriteMultiplier: 1,
    batchDiscount: 0.5, cacheStacksWithBatch: false, sourceUrl: OPENAI, checkedOn: CHECKED,
    notes: "No cache-write price found for Luna; assumed no surcharge. Verify.",
  },
  // Anthropic
  {
    id: "anthropic/claude-fable-5-2", provider: "anthropic", name: "Claude Fable 5.2", modelClass: "flagship",
    inputPer1M: 8, outputPer1M: 40, cacheReadPer1M: 0.2, cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5, cacheStacksWithBatch: true, sourceUrl: ANTHROPIC, checkedOn: CHECKED,
    notes: "5-minute cache write $10/1M. Cache multipliers stack with Batch per Anthropic docs: " + ANTHROPIC_CACHE,
  },
  {
    id: "anthropic/claude-opus-5-5", provider: "anthropic", name: "Claude Opus 5.5", modelClass: "flagship",
    inputPer1M: 4, outputPer1M: 20, cacheReadPer1M: 0.2, cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5, cacheStacksWithBatch: true, sourceUrl: ANTHROPIC, checkedOn: CHECKED,
    notes: "5-minute cache write $5/1M.",
  },
  {
    id: "anthropic/claude-sonnet-5-5", provider: "anthropic", name: "Claude Sonnet 5.5", modelClass: "mid",
    inputPer1M: 2, outputPer1M: 10, cacheReadPer1M: 0.1, cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5, cacheStacksWithBatch: true, sourceUrl: ANTHROPIC, checkedOn: CHECKED,
    notes: "5-minute cache write $2.50/1M.",
  },
  {
    id: "anthropic/claude-haiku-5-5", provider: "anthropic", name: "Claude Haiku 5.5", modelClass: "small",
    inputPer1M: 0.1, outputPer1M: 0.5, cacheReadPer1M: 0.01, cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5, cacheStacksWithBatch: true, sourceUrl: ANTHROPIC, checkedOn: CHECKED,
    notes: "Rates for prompts up to 100K tokens; above that input $0.50 / output $2.50. 5-minute cache write $0.125/1M.",
  },
  // Google
  {
    id: "google/gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", modelClass: "flagship",
    inputPer1M: 4, outputPer1M: 20, cacheReadPer1M: 0.2, cacheWriteMultiplier: 1,
    batchDiscount: 0.5, cacheStacksWithBatch: true, sourceUrl: GOOGLE, checkedOn: CHECKED,
    notes: "Rate effective from 2026-12-01 (was $2/$10). Implicit caching only.",
  },
  {
    id: "google/gemini-3.8-flash", provider: "google", name: "Gemini 3.8 Flash", modelClass: "mid",
    inputPer1M: 0.75, outputPer1M: 3.75, cacheReadPer1M: 0.075, cacheWriteMultiplier: 1,
    batchDiscount: 0.5, cacheStacksWithBatch: true, sourceUrl: GOOGLE, checkedOn: CHECKED,
    notes: "Google marks this rate as effective through 2026-12-31; doubles on 2027-01-01. Explicit caching adds $0.50/1M-token/hour storage, not modelled.",
  },
  {
    id: "google/gemini-3.1-flash-lite", provider: "google", name: "Gemini 3.1 Flash-Lite", modelClass: "small",
    inputPer1M: 0.25, outputPer1M: 1.5, cacheReadPer1M: 0.025, cacheWriteMultiplier: 1,
    batchDiscount: 0.5, cacheStacksWithBatch: true, sourceUrl: GOOGLE, checkedOn: CHECKED,
    notes: "Explicit caching adds $1.00/1M-token/hour storage, not modelled.",
  },
  // Mistral
  {
    id: "mistral/mistral-large-4", provider: "mistral", name: "Mistral Large 4", modelClass: "flagship",
    inputPer1M: 0.7, outputPer1M: 2.1, cacheReadPer1M: 0.07, cacheWriteMultiplier: 1,
    batchDiscount: 0.5, cacheStacksWithBatch: false, sourceUrl: MISTRAL, checkedOn: CHECKED,
    notes: "Price cut on 2026-10-29. Batch halves price per Mistral pricing FAQ.",
  },
  {
    id: "mistral/mistral-small-4", provider: "mistral", name: "Mistral Small 4", modelClass: "mid",
    inputPer1M: 0.15, outputPer1M: 0.6, cacheReadPer1M: 0.015, cacheWriteMultiplier: 1,
    batchDiscount: 0.5, cacheStacksWithBatch: false, sourceUrl: MISTRAL, checkedOn: CHECKED,
    notes: "Mistral Medium 3.5 is deprecated (retires 2027-04-30), so Small 4 is used as the mid tier.",
  },
  {
    id: "mistral/ministral-3-3b", provider: "mistral", name: "Ministral 3 3B", modelClass: "small",
    inputPer1M: 0.1, outputPer1M: 0.1, cacheReadPer1M: 0.01, cacheWriteMultiplier: 1,
    batchDiscount: 0.5, cacheStacksWithBatch: false, sourceUrl: MISTRAL, checkedOn: CHECKED,
  },
  // DeepSeek (peak / standard rates, the conservative choice; off-peak is half)
  {
    id: "deepseek/deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", modelClass: "flagship",
    inputPer1M: 1.32, outputPer1M: 3.96, cacheReadPer1M: 0.044, cacheWriteMultiplier: 1,
    batchDiscount: 0, cacheStacksWithBatch: false, sourceUrl: DEEPSEEK, checkedOn: CHECKED,
    notes: "Peak rate; off-peak is half ($0.66/$1.98). No batch API found. DeepSeek has no mid-tier model, so none is listed.",
  },
  {
    id: "deepseek/deepseek-v4.1-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", modelClass: "small",
    inputPer1M: 0.3, outputPer1M: 1.2, cacheReadPer1M: 0.006, cacheWriteMultiplier: 1,
    batchDiscount: 0, cacheStacksWithBatch: false, sourceUrl: DEEPSEEK, checkedOn: CHECKED,
    notes: "Peak rate; off-peak is half ($0.15/$0.60). Automatic caching, no write surcharge.",
  },
  // Open-weight models on Together AI
  {
    id: "together/muse-spark-open-816b", provider: "together", name: "Muse Spark Open 816B (Together)", modelClass: "flagship",
    inputPer1M: 1.25, outputPer1M: 4.25, cacheReadPer1M: 0.15, cacheWriteMultiplier: 1,
    batchDiscount: 0.5, cacheStacksWithBatch: false, sourceUrl: TOGETHER, checkedOn: CHECKED,
    notes: "Open-weight (Meta). Together batch discount of 50% is assumed; VERIFY on pricing page.",
  },
  {
    id: "together/llama-3.3-70b-turbo", provider: "together", name: "Llama 3.3 70B Turbo (Together)", modelClass: "mid",
    inputPer1M: 1.04, outputPer1M: 1.04, cacheReadPer1M: null, cacheWriteMultiplier: 1,
    batchDiscount: 0.5, cacheStacksWithBatch: false, sourceUrl: "https://docs.together.ai/docs/serverless", checkedOn: CHECKED,
    notes: "No cached-input price listed. Batch discount assumed 50%; VERIFY.",
  },
  {
    id: "together/llama-3-8b-lite", provider: "together", name: "Llama 3 8B Instruct Lite (Together)", modelClass: "small",
    inputPer1M: 0.14, outputPer1M: 0.14, cacheReadPer1M: null, cacheWriteMultiplier: 1,
    batchDiscount: 0.5, cacheStacksWithBatch: false, sourceUrl: TOGETHER, checkedOn: CHECKED,
    notes: "Batch discount assumed 50%; VERIFY.",
  },
];

export function getModel(id: string): ModelPricing {
  const model = MODELS.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model id: ${id}`);
  return model;
}

/** Display labels used by the analyzer UI's provider dropdown. */
export const PROVIDER_LABELS: Record<ModelPricing["provider"], string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  together: "Open-weight (Together AI)",
};

export const PROVIDER_ORDER: ModelPricing["provider"][] = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "together",
];
