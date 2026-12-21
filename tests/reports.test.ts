import { describe, expect, it } from "vitest";
import { MemoryStore } from "../src/lib/intake/guards";
import { handleCreateReport, type ReportsDeps, type ReportsEnv } from "../src/lib/reports/handler";
import { buildReportEmail, escapeHtml } from "../src/lib/reports/email";
import { isValidReportId, newReportId } from "../src/lib/reports/id";
import { CreateReportSchema } from "../src/lib/reports/schemas";
import { PUBLIC_COLUMNS, getPublicReport } from "../src/lib/reports/storage";
import { analyseWorkload } from "../src/lib/engine/engine";

const NOW = Date.UTC(2026, 11, 19, 10, 0, 0);
const SERVICE_KEY = "service-role-secret-123";

const line = {
  id: "l1",
  modelId: "openai/gpt-6.3-astra",
  requestsPerMonth: 40000,
  inputTokens: 3000,
  outputTokens: 300,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.5,
  batchShare: 0.2,
};

const env: ReportsEnv = {
  storage: { url: "https://db.example.co", serviceRoleKey: SERVICE_KEY },
  resend: { apiKey: "re_key", apiUrl: "https://api.resend.test", from: "TokenPilot <hi@example.com>" },
  siteUrl: "https://tokenpilot.test",
  emailDailyCap: 50,
};

interface Call { url: string; body: unknown; headers: Record<string, string> }

function recorder(statusFor: (url: string) => number = () => 201) {
  const calls: Call[] = [];
  const fetchFn = (async (url: string, init: RequestInit = {}) => {
    calls.push({ url, body: init.body ? JSON.parse(String(init.body)) : undefined, headers: (init.headers ?? {}) as Record<string, string> });
    return new Response(JSON.stringify({}), { status: statusFor(url) });
  }) as unknown as typeof fetch;
  return { calls, fetchFn };
}

function deps(over: Partial<ReportsDeps> = {}): ReportsDeps & { calls: Call[] } {
  const r = recorder();
  return { store: new MemoryStore(() => NOW), fetchFn: r.fetchFn, env, nowMs: NOW, newId: () => "Ab12Cd34Ef", calls: r.calls, ...over } as ReportsDeps & { calls: Call[] };
}

describe("report ids and request schema", () => {
  it("generates valid, unique, unguessable ids", () => {
    const ids = new Set(Array.from({ length: 500 }, newReportId));
    expect(ids.size).toBe(500);
    for (const id of ids) expect(isValidReportId(id)).toBe(true);
    expect(isValidReportId("short")).toBe(false);
    expect(isValidReportId("../etc/passwd")).toBe(false);
  });

  it("rejects bad emails and unknown models before anything is stored", () => {
    expect(CreateReportSchema.safeParse({ workloads: [line], lead: { email: "not-an-email" } }).success).toBe(false);
    expect(CreateReportSchema.safeParse({ workloads: [{ ...line, modelId: "openai/gpt-9000" }] }).success).toBe(false);
    const ok = CreateReportSchema.safeParse({ workloads: [line], lead: { email: "  Ada@Example.COM " } });
    expect(ok.success && ok.data.lead?.email).toBe("ada@example.com");
  });
});

describe("creating reports", () => {
  it("creates a public report without any contact details when no lead is given", async () => {
    const d = deps();
    const out = await handleCreateReport(d, "1.1.1.1", { workloads: [line] });
    expect(out).toMatchObject({ status: 201, body: { ok: true, id: "Ab12Cd34Ef", url: "https://tokenpilot.test/r/Ab12Cd34Ef", email: "not_requested" } });
    expect(d.calls.map((c) => c.url)).toEqual(["https://db.example.co/rest/v1/reports"]);
  });

  it("computes savings on the server and ignores anything the client claims", async () => {
    const d = deps();
    await handleCreateReport(d, "1.1.1.1", { workloads: [line], report: { savingsAnnual: 999999999 }, savingsMonthly: 1 });
    const stored = d.calls[0].body as { report: { savingsAnnual: number } };
    expect(stored.report.savingsAnnual).toBeCloseTo(analyseWorkload([line as never]).savingsAnnual, 6);
  });

  it("stores the lead separately, then emails a link to the report", async () => {
    const d = deps();
    const out = await handleCreateReport(d, "1.1.1.1", {
      workloads: [line],
      lead: { email: "ada@example.com", company: "Acme", role: "founder", spendBand: "2k_10k", intent: "call" },
    });
    expect(out.body).toMatchObject({ ok: true, email: "sent" });
    expect(d.calls.map((c) => c.url)).toEqual([
      "https://db.example.co/rest/v1/reports",
      "https://db.example.co/rest/v1/leads",
      "https://api.resend.test/emails",
    ]);
    const reportRow = JSON.stringify(d.calls[0].body);
    expect(reportRow).not.toContain("ada@example.com");
    expect(reportRow).not.toContain("Acme");
    expect(d.calls[1].body).toMatchObject({ report_id: "Ab12Cd34Ef", email: "ada@example.com", company: "Acme", intent: "call" });
    expect(JSON.stringify(d.calls[2].body)).toContain("https://tokenpilot.test/r/Ab12Cd34Ef");
  });

  it("still saves the report when the email provider fails, and says so", async () => {
    const r = recorder((url) => (url.includes("resend") ? 403 : 201));
    const out = await handleCreateReport(deps({ fetchFn: r.fetchFn }), "1.1.1.1", { workloads: [line], lead: { email: "ada@example.com" } });
    expect(out.body).toMatchObject({ ok: true, email: "failed" });
  });

  it("stops sending email once the daily cap is reached, but keeps saving leads", async () => {
    const d = deps({ env: { ...env, emailDailyCap: 1 } });
    const a = await handleCreateReport(d, "1.1.1.1", { workloads: [line], lead: { email: "a@example.com" } });
    const b = await handleCreateReport(d, "2.2.2.2", { workloads: [line], lead: { email: "b@example.com" } });
    expect(a.body).toMatchObject({ email: "sent" });
    expect(b.body).toMatchObject({ ok: true, email: "skipped_cap" });
  });

  it("rate limits per IP and reports a retry time", async () => {
    const d = deps();
    let last;
    for (let i = 0; i < 11; i++) last = await handleCreateReport(d, "9.9.9.9", { workloads: [line] });
    expect(last).toMatchObject({ status: 429, body: { reason: "rate_limited" } });
    expect(last && "retryAfterSeconds" in last ? last.retryAfterSeconds : 0).toBeGreaterThan(0);
  });

  it("silently drops honeypot submissions without storing anything", async () => {
    const d = deps();
    const out = await handleCreateReport(d, "1.1.1.1", { workloads: [line], lead: { email: "bot@example.com" }, website: "http://spam.example" });
    expect(out.status).toBe(200);
    expect(d.calls).toHaveLength(0);
  });

  it("degrades gracefully when storage is not configured or fails", async () => {
    const none = await handleCreateReport(deps({ env: { ...env, storage: undefined } }), "1.1.1.1", { workloads: [line] });
    expect(none).toMatchObject({ status: 503, body: { reason: "storage_not_configured" } });
    const r = recorder(() => 500);
    const bad = await handleCreateReport(deps({ fetchFn: r.fetchFn }), "1.1.1.1", { workloads: [line] });
    expect(bad).toMatchObject({ status: 502, body: { reason: "storage_error" } });
  });
});

describe("public report and email safety", () => {
  it("reads only public columns and never the contact table", async () => {
    const r = recorder();
    const fetchFn = (async (url: string, init: RequestInit) => {
      await (r.fetchFn as typeof fetch)(url, init);
      return new Response(JSON.stringify([{ id: "Ab12Cd34Ef", created_at: "2026-12-19", price_date: "2026-12-15", report: { currentMonthly: 1 } }]));
    }) as unknown as typeof fetch;
    const out = await getPublicReport({ url: "https://db.example.co", serviceRoleKey: SERVICE_KEY, fetchFn }, "Ab12Cd34Ef");
    expect(out?.id).toBe("Ab12Cd34Ef");
    expect(r.calls[0].url).toContain(`select=${PUBLIC_COLUMNS}`);
    expect(r.calls[0].url).not.toMatch(/leads|email|company/);
    expect(PUBLIC_COLUMNS).not.toMatch(/email|company|role|spend/);
    expect(await getPublicReport({ url: "x", serviceRoleKey: SERVICE_KEY, fetchFn }, "bad/id")).toBeNull();
  });

  it("sends new-style secret keys only as apikey and legacy JWT keys in both headers", async () => {
    const seen: Record<string, string>[] = [];
    const fetchFn = (async (_u: string, init: RequestInit) => {
      seen.push(init.headers as Record<string, string>);
      return new Response("[]");
    }) as unknown as typeof fetch;
    await getPublicReport({ url: "https://db.example.co", serviceRoleKey: "sb_secret_abc123", fetchFn }, "Ab12Cd34Ef");
    await getPublicReport({ url: "https://db.example.co", serviceRoleKey: "eyJhbGciOi.payload.sig", fetchFn }, "Ab12Cd34Ef");
    expect(seen[0].apikey).toBe("sb_secret_abc123");
    expect(seen[0].Authorization).toBeUndefined();
    expect(seen[1].Authorization).toBe("Bearer eyJhbGciOi.payload.sig");
  });

  it("never sends the service key to the browser or into the email", async () => {
    const d = deps();
    const out = await handleCreateReport(d, "1.1.1.1", { workloads: [line], lead: { email: "ada@example.com" } });
    expect(JSON.stringify(out)).not.toContain(SERVICE_KEY);
    expect(JSON.stringify(d.calls[2].body)).not.toContain(SERVICE_KEY);
  });

  it("escapes HTML and builds an honest email for an efficient setup", () => {
    expect(escapeHtml(`<script>alert("x")</script>`)).not.toContain("<script>");
    const report = analyseWorkload([{ ...line, modelId: "openai/gpt-6-luna", task: "classification_extraction", quality: "cheapest", requestsPerMonth: 20000 } as never]);
    const email = buildReportEmail({ url: 'https://t.test/r/Ab12Cd34Ef"><b>', report, intent: "price_alerts" });
    expect(email.subject).toMatch(/efficient/i);
    expect(email.html).not.toContain('"><b>');
    expect(email.text).toMatch(/prices change/);
  });
});
