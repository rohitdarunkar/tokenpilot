import { z } from "zod";
import { MODELS } from "./data/models";

const modelIds = MODELS.map((m) => m.id) as [string, ...string[]];

export const TaskTypeSchema = z.enum([
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
]);

export const QualitySchema = z.enum(["frontier", "good_enough", "cheapest"]);

export const WorkloadLineSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().max(120).optional(),
  modelId: z.enum(modelIds),
  requestsPerMonth: z.number().int().min(1).max(10_000_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(0).max(500_000),
  task: TaskTypeSchema,
  quality: QualitySchema,
  cachedPrefixShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
});

export const WorkloadSchema = z.array(WorkloadLineSchema).min(1).max(10);

/** Fields the LLM may fill in; each can be flagged as inferred so the UI can mark it. */
export const IntakeResultSchema = z.object({
  lines: z
    .array(
      WorkloadLineSchema.extend({
        inferredFields: z.array(z.string().max(40)).max(12),
      }),
    )
    .min(1)
    .max(10),
});

export type IntakeResult = z.infer<typeof IntakeResultSchema>;
