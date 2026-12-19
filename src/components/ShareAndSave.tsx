"use client";

import { useState } from "react";
import { CheckCircle2, Copy, Link2, Loader2, Mail, Share2 } from "lucide-react";
import type { Report, WorkloadLine } from "@/lib/engine/types";

type Lines = Omit<WorkloadLine, "label">[];
type Intent = "save_report" | "call" | "price_alerts";

interface ApiOk { ok: true; id: string; url: string; email?: "sent" | "skipped_cap" | "failed" | "not_requested" }
interface ApiErr { ok: false; message?: string }

const SPEND_BANDS = [
  ["under_500", "Under $500"],
  ["500_2k", "$500 – $2,000"],
  ["2k_10k", "$2,000 – $10,000"],
  ["10k_50k", "$10,000 – $50,000"],
  ["over_50k", "Over $50,000"],
] as const;

const ROLES = [
  ["founder", "Founder"],
  ["engineer", "Engineer"],
  ["eng_lead", "Engineering lead"],
  ["finance", "Finance"],
  ["other", "Other"],
] as const;

async function post(body: unknown): Promise<ApiOk | ApiErr> {
  try {
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return (await res.json()) as ApiOk | ApiErr;
  } catch {
    return { ok: false, message: "We could not reach the server. Check your connection and try again." };
  }
}

export default function ShareAndSave({ lines, report }: { lines: Lines; report: Report }) {
  const wantsCallCard = report.verdict === "high_savings" || report.verdict === "committed_only";
  const alertsCard = report.verdict === "efficient";

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
      <ShareCard lines={lines} />
      <LeadCard lines={lines} wantsCallCard={wantsCallCard} alertsCard={alertsCard} />
    </div>
  );
}

function ShareCard({ lines }: { lines: Lines }) {
  const [state, setState] = useState<{ kind: "idle" | "loading" } | { kind: "done"; url: string } | { kind: "error"; message: string }>({ kind: "idle" });
  const [copied, setCopied] = useState(false);

  async function create() {
    setState({ kind: "loading" });
    const result = await post({ workloads: lines });
    setState(result.ok ? { kind: "done", url: result.url } : { kind: "error", message: result.message ?? "Something went wrong." });
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the link is still selectable in the field.
    }
  }

  return (
    <section aria-labelledby="share-title" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <h2 id="share-title" className="flex items-center gap-2 text-lg font-bold text-slate-950">
        <Link2 size={18} aria-hidden /> Share this report
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Get a public link with a preview card. It shows models, volumes and savings. Your email and company name are never shown.
      </p>

      {state.kind !== "done" ? (
        <button
          type="button"
          onClick={create}
          disabled={state.kind === "loading"}
          className="mt-5 flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {state.kind === "loading" ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Share2 size={16} aria-hidden />}
          Create share link
        </button>
      ) : (
        <div className="mt-5">
          <label htmlFor="share-url" className="sr-only">Public report link</label>
          <div className="flex gap-2">
            <input id="share-url" readOnly value={state.url} onFocus={(e) => e.currentTarget.select()} className="input-style" />
            <button type="button" onClick={() => copy(state.url)} className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50">
              <Copy size={16} aria-hidden /> {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-600" role="status">Anyone with this link can view the report.</p>
        </div>
      )}

      {state.kind === "error" && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{state.message}</p>}
    </section>
  );
}

function LeadCard({ lines, wantsCallCard, alertsCard }: { lines: Lines; wantsCallCard: boolean; alertsCard: boolean }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [wantsCall, setWantsCall] = useState(wantsCallCard);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<{ kind: "idle" | "loading" } | { kind: "done"; result: ApiOk } | { kind: "error"; message: string }>({ kind: "idle" });

  const title = alertsCard ? "Tell me when prices drop for my stack" : wantsCallCard ? "Capture more of this with Meterline" : "Email me this report";
  const blurb = alertsCard
    ? "You are already running efficiently, so there is little to fix today. Get one email when a price change matters for your models."
    : wantsCallCard
      ? "At this volume, Meterline's committed capacity and routing gateway can capture more than the levers above. Get your report by email and, if you want, a call."
      : "Get a link to this report by email so you can come back to it or forward it.";
  const intent: Intent = alertsCard ? "price_alerts" : wantsCallCard && wantsCall ? "call" : "save_report";
  const button = alertsCard ? "Alert me" : wantsCallCard && wantsCall ? "Email me the report and request a call" : "Email me the report";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ kind: "loading" });
    const result = await post({
      workloads: lines,
      website: honeypot,
      lead: {
        email,
        company: company || undefined,
        role: role || undefined,
        spendBand: spendBand || undefined,
        intent,
      },
    });
    setStatus(result.ok ? { kind: "done", result } : { kind: "error", message: result.message ?? "Something went wrong." });
  }

  if (status.kind === "done") {
    const { result } = status;
    return (
      <section aria-labelledby="lead-title" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 md:p-8">
        <h2 id="lead-title" className="flex items-center gap-2 text-lg font-bold text-slate-950">
          <CheckCircle2 size={18} aria-hidden /> {result.email === "sent" ? "Check your inbox" : "Your report is saved"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-700" role="status">
          {result.email === "sent"
            ? `We emailed a link to ${email}.`
            : "We saved your report but could not send the email right now. Use the link below instead."}
        </p>
        <a href={result.url} className="mt-3 inline-block break-all text-sm font-semibold text-indigo-700 underline">{result.url}</a>
      </section>
    );
  }

  const busy = status.kind === "loading";
  return (
    <section aria-labelledby="lead-title" className={`rounded-2xl border p-6 shadow-sm md:p-8 ${wantsCallCard ? "border-indigo-300 bg-indigo-50" : "border-slate-200 bg-white"}`}>
      <h2 id="lead-title" className="flex items-center gap-2 text-lg font-bold text-slate-950">
        <Mail size={18} aria-hidden /> {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-700">{blurb}</p>

      <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
        <div>
          <label htmlFor="lead-email" className="mb-1.5 block text-xs font-semibold text-slate-700">Work email</label>
          <input id="lead-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-style" placeholder="you@company.com" />
        </div>

        {!alertsCard && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-company" className="mb-1.5 block text-xs font-semibold text-slate-700">Company (optional)</label>
              <input id="lead-company" autoComplete="organization" maxLength={120} value={company} onChange={(e) => setCompany(e.target.value)} className="input-style" />
            </div>
            <div>
              <label htmlFor="lead-role" className="mb-1.5 block text-xs font-semibold text-slate-700">Role (optional)</label>
              <select id="lead-role" value={role} onChange={(e) => setRole(e.target.value)} className="input-style">
                <option value="">Select</option>
                {ROLES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="lead-spend" className="mb-1.5 block text-xs font-semibold text-slate-700">Monthly LLM spend (optional)</label>
              <select id="lead-spend" value={spendBand} onChange={(e) => setSpendBand(e.target.value)} className="input-style">
                <option value="">Select</option>
                {SPEND_BANDS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
          </div>
        )}

        {wantsCallCard && (
          <label className="flex items-start gap-2 text-sm text-slate-800">
            <input type="checkbox" checked={wantsCall} onChange={(e) => setWantsCall(e.target.checked)} className="mt-1" />
            I would like a call about capturing these savings.
          </label>
        )}

        {/* Honeypot: invisible to people, tempting to bots. */}
        <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
          <label>Leave this empty<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></label>
        </div>

        <button type="submit" disabled={busy || email.trim() === ""} className="flex items-center gap-2 rounded-xl bg-[#635bff] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5148e5] disabled:cursor-not-allowed disabled:opacity-60">
          {busy && <Loader2 size={16} className="animate-spin" aria-hidden />} {button}
        </button>
        <p className="text-xs leading-5 text-slate-600">We use your email only for this report{alertsCard ? " and price alerts" : wantsCall && wantsCallCard ? " and the call you asked for" : ""}. No account is created.</p>

        {status.kind === "error" && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{status.message}</p>}
      </form>
    </section>
  );
}
