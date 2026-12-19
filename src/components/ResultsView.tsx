"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowRight } from "lucide-react";
import ReportView from "@/components/ReportView";
import ShareAndSave from "@/components/ShareAndSave";
import { toWorkloadLine, type WorkloadInput } from "@/lib/costEngine";
import { analyseWorkload } from "@/lib/engine/engine";
import type { Report, WorkloadLine } from "@/lib/engine/types";

const INPUT_KEY = "tokenpilot-analysis-input";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

type State =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "error"; message: string }
  | { status: "ready"; report: Report; lines: Omit<WorkloadLine, "label">[]; createdAt?: string };

function compute(raw: string | null | undefined): State {
  if (raw === undefined) return { status: "loading" };
  if (!raw) return { status: "empty" };
  try {
    const parsed = JSON.parse(raw) as { workloads?: WorkloadInput[]; createdAt?: string };
    if (!Array.isArray(parsed.workloads) || parsed.workloads.length === 0) return { status: "empty" };
    const labelled = parsed.workloads.map(toWorkloadLine);
    // Labels may contain a company name: shown here, never sent to the server or a public page.
    const lines = labelled.map((w) => {
      const rest: Omit<WorkloadLine, "label"> & { label?: string } = { ...w };
      delete rest.label;
      return rest;
    });
    return { status: "ready", report: analyseWorkload(labelled), lines, createdAt: parsed.createdAt };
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
  return (
    <ReportView report={state.report} mode="private">
      <ShareAndSave lines={state.lines} report={state.report} />
    </ReportView>
  );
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
