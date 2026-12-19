"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowRight, ArrowLeft, AlertTriangle, Info, TrendingDown } from "lucide-react";
import LeverChart from "@/components/LeverChart";
import { analyzeWorkloads, type WorkloadInput } from "@/lib/costEngine";
import { getModel, MODELS, PROVIDER_LABELS } from "@/lib/data/models";
import type { LineResult, Report } from "@/lib/engine/types";
import { CACHE_HIT_RATE, COMMITTED_DISCOUNT, ROUTING_EASY_SHARE } from "@/lib/engine/config";
import {
  LEVER_ORDER,
  TIER_LABELS,
  formatPercent,
  formatUSD,
  isAggressiveSavings,
  leverChartData,
  verdictCopy,
} from "@/lib/report/format";

const INPUT_KEY = "tokenpilot-analysis-input";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

type State =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "error"; message: string }
  | { status: "ready"; report: Report; createdAt?: string };

function compute(raw: string | null | undefined): State {
  if (raw === undefined) return { status: "loading" };
  if (!raw) return { status: "empty" };
  try {
    const parsed = JSON.parse(raw) as { workloads?: WorkloadInput[]; createdAt?: string };
    if (!Array.isArray(parsed.workloads) || parsed.workloads.length === 0) return { status: "empty" };
    return { status: "ready", report: analyzeWorkloads(parsed.workloads), createdAt: parsed.createdAt };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Could not read your workload." };
  }
}

export default function ResultsView() {
  const raw = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(INPUT_KEY),
    () => undefined,
  );
  const state = useMemo(() => compute(raw), [raw]);

  if (state.status === "loading") {
    return <p className="container-width py-24 text-slate-600" role="status">Calculating your report…</p>;
  }
  if (state.status === "empty") {
    return (
      <Message title="No workload to analyse yet" actionLabel="Describe your workload" href="/analyzer">
        Fill in the analyzer first, then continue to your report.
      </Message>
    );
  }
  if (state.status === "error") {
    return (
      <Message title="We could not calculate that workload" actionLabel="Back to the analyzer" href="/analyzer">
        {state.message}
      </Message>
    );
  }
  return <ReportView report={state.report} />;
}

function Message({ title, children, actionLabel, href }: { title: string; children: React.ReactNode; actionLabel: string; href: string }) {
  return (
    <main className="container-width py-24">
      <h1 className="text-3xl font-bold text-slate-950">{title}</h1>
      <p className="mt-3 max-w-xl text-slate-600">{children}</p>
      <Link href={href} className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#635bff] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5148e5]">
        {actionLabel} <ArrowRight size={16} aria-hidden />
      </Link>
    </main>
  );
}

function ReportView({ report }: { report: Report }) {
  const copy = verdictCopy(report);
  const chart = leverChartData(report);
  const pricedOn = MODELS[0].checkedOn;

  return (
    <main className="min-h-screen bg-[#f8f9fc] pb-24">
      <div className="container-width pt-12">
        <Link href="/analyzer" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600">
          <ArrowLeft size={16} aria-hidden /> Edit workload
        </Link>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-950 md:text-5xl">Your LLM cost report</h1>

        <section aria-label="Headline numbers" className="mt-10 grid gap-5 md:grid-cols-3">
          <Stat label="Current monthly spend" value={formatUSD(report.currentMonthly)} />
          <Stat label="Optimised monthly spend" value={formatUSD(report.optimisedMonthly)} />
          <Stat label="Annual savings" value={formatUSD(report.savingsAnnual)} highlight={report.savingsMonthly >= 50} />
        </section>

        <section
          aria-labelledby="verdict-title"
          className={`mt-6 rounded-2xl border p-6 md:p-8 ${
            copy.tone === "efficient" ? "border-emerald-200 bg-emerald-50" : copy.tone === "high" ? "border-indigo-300 bg-indigo-50" : "border-slate-200 bg-white"
          }`}
        >
          <h2 id="verdict-title" className="flex items-center gap-2 text-xl font-bold text-slate-950">
            <TrendingDown size={20} aria-hidden /> {copy.headline}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-700 md:text-base">{copy.body}</p>
        </section>

        {isAggressiveSavings(report) && (
          <p role="note" className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            <AlertTriangle size={16} className="mt-1 shrink-0" aria-hidden />
            <span>
              These savings are very large, which usually means the price gap between models is big, not that the switch is free. Run your own prompts through the cheaper model and check quality before moving any traffic.
            </span>
          </p>
        )}

        <section aria-labelledby="levers-title" className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <h2 id="levers-title" className="text-xl font-bold text-slate-950">Where the savings come from</h2>
          <p className="mt-1 text-sm text-slate-600">Monthly savings by lever, applied in this order so nothing is counted twice.</p>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <LeverChart data={chart} />
            <ol className="space-y-4">
              {LEVER_ORDER.map((lever, i) => (
                <li key={lever.key} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: lever.color }} aria-hidden>
                    {i + 1}
                  </span>
                  <p className="text-sm leading-6 text-slate-700">
                    <strong className="text-slate-950">{lever.label}: {formatUSD(report.byLever[lever.key])}/mo.</strong> {lever.why}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="lines-title" className="mt-10">
          <h2 id="lines-title" className="text-xl font-bold text-slate-950">Breakdown by workload</h2>
          <div className="mt-5 space-y-6">
            {report.lines.map((line, i) => (
              <LineCard key={line.lineId} line={line} index={i} />
            ))}
          </div>
        </section>

        <section aria-labelledby="assumptions-title" className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
          <h2 id="assumptions-title" className="flex items-center gap-2 text-lg font-bold text-slate-950">
            <Info size={18} aria-hidden /> Assumptions behind these numbers
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
            <li>Prices are published list prices checked on {pricedOn}. They change often; see the sources list in the repository.</li>
            <li>Committed capacity is modelled as a flat {formatPercent(COMMITTED_DISCOUNT)} off the spend that remains after the other levers.</li>
            <li>Caching assumes {formatPercent(CACHE_HIT_RATE)} of the repeated prefix hits the cache, and includes each provider&apos;s cache-write surcharge where one exists.</li>
            <li>
              Routing assumes this share of requests is easy enough for the cheapest capable model:{" "}
              {Object.entries(ROUTING_EASY_SHARE).map(([task, share]) => `${task.replace(/_/g, " ")} ${formatPercent(share)}`).join(", ")}. It is never applied when you require a frontier model.
            </li>
            <li>Quality tiers are judgment calls backed by public benchmarks. Always test a cheaper model on your own prompts before switching.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border p-6 shadow-sm ${highlight ? "border-indigo-300 bg-white ring-4 ring-indigo-50" : "border-slate-200 bg-white"}`}>
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className={`mt-2 text-4xl font-bold tracking-tight md:text-5xl ${highlight ? "text-[#635bff]" : "text-slate-950"}`}>{value}</p>
    </div>
  );
}

function LineCard({ line, index }: { line: LineResult; index: number }) {
  const current = getModel(line.currentModelId);
  const recommended = getModel(line.recommendedModelId);
  const changed = current.id !== recommended.id;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-950">Workload {String(index + 1).padStart(2, "0")}{line.label ? ` · ${line.label}` : ""}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-700">
            <span>{current.name} <span className="text-slate-500">({formatUSD(line.currentMonthly)}/mo)</span></span>
            <ArrowRight size={14} aria-hidden />
            <span className="font-semibold text-slate-950">
              {changed ? recommended.name : "Keep current model"}{" "}
              <span className="font-normal text-slate-500">({formatUSD(line.optimisedMonthly)}/mo)</span>
            </span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Saves</p>
          <p className="text-2xl font-bold text-emerald-700">{formatUSD(line.savingsMonthly)}/mo</p>
        </div>
      </header>

      <p className="mt-4 text-sm leading-6 text-slate-700">{line.reason}</p>

      {line.routing && (
        <p className="mt-2 text-xs leading-5 text-slate-600">
          Routing assumes {formatPercent(line.routing.easyShare)} of requests are easy enough for {getModel(line.routing.routerModelId).name}.
        </p>
      )}

      {line.warnings.map((w) => (
        <p key={w} className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden /> {w}
        </p>
      ))}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <caption className="mb-2 text-left text-sm font-semibold text-slate-950">Top 3 model options at list price</caption>
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-600">
              <th scope="col" className="py-2 pr-4 font-semibold">Model</th>
              <th scope="col" className="py-2 pr-4 font-semibold">Cost / month</th>
              <th scope="col" className="py-2 pr-4 font-semibold">Quality tier</th>
              <th scope="col" className="py-2 font-semibold">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {line.options.map((option) => {
              const model = getModel(option.modelId);
              return (
                <tr key={option.modelId} className="border-b border-slate-100 align-top">
                  <th scope="row" className="py-3 pr-4 font-semibold text-slate-950">
                    {model.name}
                    <span className="block text-xs font-normal text-slate-500">{PROVIDER_LABELS[model.provider]}</span>
                  </th>
                  <td className="py-3 pr-4 text-slate-800">{formatUSD(option.monthlyAtList)}</td>
                  <td className="py-3 pr-4 text-slate-800">{TIER_LABELS[option.qualityTier]}</td>
                  <td className="py-3 text-slate-700">{option.tradeoff}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}
