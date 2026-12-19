import type { Report, WorkloadLine } from "../engine/types";
import { isValidReportId } from "./id";
import type { LeadInput } from "./schemas";

export interface StorageConfig {
  url: string;
  serviceRoleKey: string;
  fetchFn: typeof fetch;
}

/** Everything a public visitor may ever see. Contact details are never part of this type. */
export interface PublicReport {
  id: string;
  createdAt: string;
  priceDate: string;
  report: Report;
}

/** The only columns selected for the public page. Tested so a contact field cannot slip in. */
export const PUBLIC_COLUMNS = "id,created_at,price_date,report";

function headers(cfg: StorageConfig, extra: Record<string, string> = {}) {
  return {
    apikey: cfg.serviceRoleKey,
    Authorization: `Bearer ${cfg.serviceRoleKey}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

async function ensureOk(res: Response, what: string) {
  if (!res.ok) throw new Error(`${what} failed with status ${res.status}`);
}

export async function insertReport(
  cfg: StorageConfig,
  row: { id: string; workloads: Omit<WorkloadLine, "label">[]; report: Report; priceDate: string },
): Promise<void> {
  const res = await cfg.fetchFn(`${cfg.url}/rest/v1/reports`, {
    method: "POST",
    headers: headers(cfg, { Prefer: "return=minimal" }),
    body: JSON.stringify({ id: row.id, workloads: row.workloads, report: row.report, price_date: row.priceDate }),
  });
  await ensureOk(res, "Saving the report");
}

export async function insertLead(cfg: StorageConfig, reportId: string, lead: LeadInput): Promise<void> {
  const res = await cfg.fetchFn(`${cfg.url}/rest/v1/leads`, {
    method: "POST",
    headers: headers(cfg, { Prefer: "return=minimal" }),
    body: JSON.stringify({
      report_id: reportId,
      email: lead.email,
      company: lead.company || null,
      role: lead.role ?? null,
      spend_band: lead.spendBand ?? null,
      intent: lead.intent,
    }),
  });
  await ensureOk(res, "Saving the lead");
}

export async function getPublicReport(cfg: StorageConfig, id: string): Promise<PublicReport | null> {
  if (!isValidReportId(id)) return null;
  const res = await cfg.fetchFn(`${cfg.url}/rest/v1/reports?id=eq.${id}&select=${PUBLIC_COLUMNS}&limit=1`, {
    headers: headers(cfg),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Loading the report failed with status ${res.status}`);
  const rows = (await res.json()) as { id: string; created_at: string; price_date: string; report: Report }[];
  const row = rows[0];
  return row ? { id: row.id, createdAt: row.created_at, priceDate: row.price_date, report: row.report } : null;
}
