export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google Gemini"
  | "Mistral"
  | "DeepSeek"
  | "Groq (Llama)";

export type QualityTier = "frontier" | "balanced" | "budget";

export interface ModelPricing {
  id: string;
  name: string;
  provider: Provider;

  inputPrice: number;
  outputPrice: number;

  cachedInputPrice?: number;

  batchDiscount?: number;

  qualityTier: QualityTier;

  supportedTasks: string[];

  source: string;
  verifiedAt: string;
}

export const pricingVerifiedAt = "2026-12-15";

export const modelPricing: ModelPricing[] = [
  // OPENAI
  {
    id: "gpt-6.1-sol",
    name: "GPT-6.1 Sol",
    provider: "OpenAI",
    inputPrice: 1.0,
    outputPrice: 5.0,
    cachedInputPrice: 0.05,
    batchDiscount: 0.5,
    qualityTier: "frontier",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "Code Generation",
      "RAG / Q&A",
      "Agentic / Multi-step",
    ],
    source: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: pricingVerifiedAt,
  },

  {
    id: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    provider: "OpenAI",
    inputPrice: 0.5,
    outputPrice: 2.5,
    cachedInputPrice: 0.025,
    batchDiscount: 0.5,
    qualityTier: "balanced",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "Code Generation",
      "RAG / Q&A",
    ],
    source: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: pricingVerifiedAt,
  },

  // ANTHROPIC
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "Anthropic",
    inputPrice: 2.0,
    outputPrice: 10.0,
    cachedInputPrice: 0.1,
    batchDiscount: 0.5,
    qualityTier: "frontier",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "Code Generation",
      "RAG / Q&A",
      "Agentic / Multi-step",
    ],
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: pricingVerifiedAt,
  },

  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    provider: "Anthropic",
    inputPrice: 1.0,
    outputPrice: 5.0,
    cachedInputPrice: 0.1,
    batchDiscount: 0.5,
    qualityTier: "budget",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "RAG / Q&A",
    ],
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: pricingVerifiedAt,
  },

  // GOOGLE GEMINI
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    provider: "Google Gemini",
    inputPrice: 1.25,
    outputPrice: 10.0,
    cachedInputPrice: 0.125,
    batchDiscount: 0.5,
    qualityTier: "frontier",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "Code Generation",
      "RAG / Q&A",
      "Agentic / Multi-step",
    ],
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedAt: pricingVerifiedAt,
  },

  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google Gemini",
    inputPrice: 0.3,
    outputPrice: 2.5,
    cachedInputPrice: 0.03,
    batchDiscount: 0.5,
    qualityTier: "balanced",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "Code Generation",
      "RAG / Q&A",
    ],
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedAt: pricingVerifiedAt,
  },

  // MISTRAL
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "Mistral",
    inputPrice: 0.7,
    outputPrice: 2.1,
    cachedInputPrice: 0.07,
    qualityTier: "frontier",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "Code Generation",
      "RAG / Q&A",
      "Agentic / Multi-step",
    ],
    source: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: pricingVerifiedAt,
  },

  {
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "Mistral",
    inputPrice: 0.15,
    outputPrice: 0.6,
    cachedInputPrice: 0.015,
    qualityTier: "budget",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "RAG / Q&A",
    ],
    source: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: pricingVerifiedAt,
  },

  // DEEPSEEK
  {
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "DeepSeek",
    inputPrice: 0.15,
    outputPrice: 0.6,
    cachedInputPrice: 0.003,
    qualityTier: "budget",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "Code Generation",
      "RAG / Q&A",
      "Agentic / Multi-step",
    ],
    source: "https://api-docs.deepseek.com/quick_start/pricing",
    verifiedAt: pricingVerifiedAt,
  },

  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "DeepSeek",
    inputPrice: 0.66,
    outputPrice: 1.98,
    cachedInputPrice: 0.022,
    qualityTier: "frontier",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "Code Generation",
      "RAG / Q&A",
      "Agentic / Multi-step",
    ],
    source: "https://api-docs.deepseek.com/quick_start/pricing",
    verifiedAt: pricingVerifiedAt,
  },

  // HOSTED OPEN-WEIGHT MODEL: GROQ
  {
    id: "openai-gpt-oss-20b",
    name: "GPT OSS 20B (Groq)",
    provider: "Groq (Llama)",
    inputPrice: 0.17,
    outputPrice: 0.36,
    cachedInputPrice: 0.09,
    qualityTier: "budget",
    supportedTasks: [
      "Chat",
      "Classification / Extraction",
      "Summarisation",
      "RAG / Q&A",
    ],
    source: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    verifiedAt: pricingVerifiedAt,
  },
];