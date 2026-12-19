import { MODELS } from "../data/models";
import { analyseWorkload } from "../engine/engine";
import type { WorkloadLine } from "../engine/types";
import { checkWindow, type Store } from "../intake/guards";
import { buildReportEmail, sendEmail, type EmailOutcome } from "./email";
import { newReportId } from "./id";
import { CreateReportSchema } from "./schemas";
import { insertLead, insertReport, type StorageConfig } from "./storage";

export interface ReportsEnv {
  storage?: { url: string; serviceRoleKey: string };
  resend?: { apiKey: string; apiUrl: string; from: string };
  siteUrl: string;
  emailDailyCap: number;
}

export interface ReportsDeps {
  store: Store;
  fetchFn: typeof fetch;
  env: ReportsEnv;
  nowMs: number;
  newId?: () => string;
  logError?: (info: { stage: string; status?: number; message?: string }) => void;
}

export type CreateOutcome =
  | { status: 200 | 201; body: { ok: true; id: string; url: string; email?: EmailOutcome | "not_requested" } }
  | {
      status: number;
      body: { ok: false; reason: "bad_request" | "storage_not_configured" | "rate_limited" | "storage_error"; message: string };
      retryAfterSeconds?: number;
    };

function fail(status: number, reason: Extract<CreateOutcome["body"], { ok: false }>["reason"], message: string, retryAfterSeconds?: number): CreateOutcome {
  return { status, body: { ok: false, reason, message }, retryAfterSeconds };
}

const HOUR = 3600;
const DAY = 86_400;

export async function handleCreateReport(deps: ReportsDeps, ip: string, input: unknown): Promise<CreateOutcome> {
  const { env } = deps;

  const parsed = CreateReportSchema.safeParse(input);
  if (!parsed.success) {
    return fail(400, "bad_request", "That request did not look right. Check your email address and try again.");
  }
  const { workloads, lead, website } = parsed.data;

  // Honeypot: pretend success so bots learn nothing, store nothing.
  if (website && website.trim() !== "") {
    return { status: 200, body: { ok: true, id: "xxxxxxxxxx", url: env.siteUrl, email: "not_requested" } };
  }

  if (!env.storage) {
    return fail(503, "storage_not_configured", "Saving and sharing are not set up on this server yet. Your analysis above is still correct.");
  }

  try {
    const reportLimit = await checkWindow(deps.store, "report-hour", ip, deps.nowMs, 10, HOUR);
    const reportDay = reportLimit.ok ? await checkWindow(deps.store, "report-day", ip, deps.nowMs, 40, DAY) : reportLimit;
    const leadLimit = lead && reportDay.ok ? await checkWindow(deps.store, "lead-hour", ip, deps.nowMs, 5, HOUR) : reportDay;
    if (!leadLimit.ok) {
      return fail(429, "rate_limited", `Too many requests. Try again in ${Math.ceil(leadLimit.retryAfterSeconds / 60)} minutes.`, leadLimit.retryAfterSeconds);
    }
  } catch {
    return fail(503, "storage_error", "We could not save that right now. Please try again in a moment.");
  }

  // The server recomputes everything. Nothing the client says about savings is ever stored.
  const lines: WorkloadLine[] = workloads;
  const report = analyseWorkload(lines);
  const id = (deps.newId ?? newReportId)();
  const cfg: StorageConfig = { ...env.storage, fetchFn: deps.fetchFn };
  const priceDate = MODELS[0].checkedOn;

  try {
    await insertReport(cfg, { id, workloads, report, priceDate });
    if (lead) await insertLead(cfg, id, lead);
  } catch (error) {
    deps.logError?.({ stage: "storage", message: error instanceof Error ? error.message : "unknown" });
    return fail(502, "storage_error", "We could not save that right now. Please try again in a moment.");
  }

  const url = `${env.siteUrl}/r/${id}`;
  if (!lead) return { status: 201, body: { ok: true, id, url, email: "not_requested" } };

  let email: EmailOutcome = "failed";
  if (env.resend) {
    let underCap = true;
    try {
      const sentToday = await deps.store.incrBy(`emails:${Math.floor(deps.nowMs / 86_400_000)}`, 1, DAY * 2);
      underCap = sentToday <= env.emailDailyCap;
    } catch {
      underCap = false;
    }
    email = underCap
      ? await sendEmail({
          ...env.resend,
          to: lead.email,
          email: buildReportEmail({ url, report, intent: lead.intent }),
          fetchFn: deps.fetchFn,
          onError: (info) => deps.logError?.({ stage: "resend", ...info }),
        })
      : "skipped_cap";
  }
  return { status: 201, body: { ok: true, id, url, email } };
}
