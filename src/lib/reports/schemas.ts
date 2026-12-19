import { z } from "zod";
import { WorkloadLineSchema } from "../schema";

export const SPEND_BANDS = ["under_500", "500_2k", "2k_10k", "10k_50k", "over_50k"] as const;
export const ROLES = ["founder", "engineer", "eng_lead", "finance", "other"] as const;

export const LeadSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  company: z.string().trim().max(120).optional(),
  role: z.enum(ROLES).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  intent: z.enum(["save_report", "call", "price_alerts"]).default("save_report"),
});

/** Client request. Note there are NO savings figures here: the server computes them itself. */
export const CreateReportSchema = z.object({
  workloads: z.array(WorkloadLineSchema.omit({ label: true })).min(1).max(10),
  lead: LeadSchema.optional(),
  /** Honeypot. Real people never see or fill this field. */
  website: z.string().max(200).optional(),
});

export type LeadInput = z.infer<typeof LeadSchema>;
export type CreateReportInput = z.infer<typeof CreateReportSchema>;
