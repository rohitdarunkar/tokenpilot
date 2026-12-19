"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import { MAX_DESCRIPTION_CHARS } from "@/lib/intake/prompt";
import { toFormWorkload, type FormWorkload } from "@/lib/intake/toForm";
import type { IntakeResult } from "@/lib/schema";

type Props = {
  description: string;
  onDescriptionChange: (value: string) => void;
  onApply: (workloads: FormWorkload[]) => void;
};

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "error"; message: string };

const FALLBACK = "AI intake didn't work this time. You can still fill in the form above and continue.";

export default function IntakePanel({ description, onDescriptionChange, onApply }: Props) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const loading = status.kind === "loading";

  async function extract() {
    setStatus({ kind: "loading" });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
        signal: controller.signal,
      });
      const data = (await res.json()) as
        | { ok: true; lines: IntakeResult["lines"] }
        | { ok: false; message?: string };
      if (!data.ok) {
        setStatus({ kind: "error", message: data.message ?? FALLBACK });
        return;
      }
      onApply(data.lines.map(toFormWorkload));
      setStatus({ kind: "idle" });
    } catch {
      setStatus({ kind: "error", message: FALLBACK });
    } finally {
      clearTimeout(timer);
    }
  }

  return (
    <section aria-labelledby="intake-title" className="mt-10 rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm md:p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#635bff]">
          <Sparkles size={22} aria-hidden />
        </div>
        <div>
          <h2 id="intake-title" className="font-bold text-slate-900">
            Describe your workload with AI
          </h2>
          <p className="mt-1 text-xs text-slate-600">Prefer explaining instead of filling out forms? We&apos;ll fill the form for you to review.</p>
        </div>
      </div>

      <label htmlFor="workload-description" className="sr-only">
        Describe your LLM workload in your own words
      </label>
      <textarea
        id="workload-description"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        placeholder="Example: We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
        rows={5}
        maxLength={MAX_DESCRIPTION_CHARS}
        className="mt-6 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-600">
          {description.length}/{MAX_DESCRIPTION_CHARS.toLocaleString()} characters. Don&apos;t paste secrets or customer data.
        </p>
        <button
          type="button"
          onClick={extract}
          disabled={loading || description.trim().length === 0}
          className="flex items-center gap-2 rounded-xl bg-[#635bff] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5148e5] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Sparkles size={16} aria-hidden />}
          {loading ? "Reading your description…" : "Fill the form for me"}
        </button>
      </div>

      <div aria-live="polite">
        {status.kind === "error" && (
          <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm leading-6 text-amber-900">
            <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden />
            {status.message}
          </p>
        )}
      </div>
    </section>
  );
}
