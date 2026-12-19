"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Cpu,
  ArrowRight,
  Layers3,
  CheckCircle2,
  Undo2,
} from "lucide-react";
import IntakePanel from "@/components/IntakePanel";
import { MODELS, PROVIDER_LABELS, PROVIDER_ORDER } from "@/lib/data/models";
import type { FormWorkload as Workload } from "@/lib/intake/toForm";


const providers = PROVIDER_ORDER.map((p) => PROVIDER_LABELS[p]);

const taskTypes = [
  "Chat",
  "Classification / Extraction",
  "Summarisation",
  "Code Generation",
  "RAG / Q&A",
  "Agentic / Multi-step",
];

const qualityOptions = [
  "Must stay frontier",
  "Good enough is fine",
  "Cheapest that works",
];

const STORAGE_KEY = "tokenpilot-workloads";

function createWorkload(): Workload {
  return {
    id: crypto.randomUUID(),
    provider: "OpenAI",
    model: "",
    requests: 100000,
    inputTokens: 1000,
    outputTokens: 500,
    taskType: "Chat",
    quality: "Good enough is fine",
    repeatedPrefix: 30,
    batchEligible: 20,
  };
}

export default function WorkloadAnalyzer() {
  const router = useRouter();
  const [workloads, setWorkloads] = useState<Workload[]>([
    {
      id: "initial-workload",
      provider: "OpenAI",
      model: "",
      requests: 100000,
      inputTokens: 1000,
      outputTokens: 500,
      taskType: "Chat",
      quality: "Good enough is fine",
      repeatedPrefix: 30,
      batchEligible: 20,
    },
  ]);

  const [description, setDescription] = useState("");
  const [saved, setSaved] = useState(false);
  const [banner, setBanner] = useState<{ count: number; previous: Workload[] } | null>(null);

  // Restoring saved form state after hydration is a legitimate effect-time setState;
  // reading localStorage during render would cause a server/client hydration mismatch.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      try {
        const parsed = JSON.parse(stored);

        if (Array.isArray(parsed.workloads)) {
          setWorkloads(
            parsed.workloads.map((w: Workload) =>
              MODELS.some((m) => m.id === w.model) ? w : { ...w, model: "" }
            )
          );
        }

        if (typeof parsed.description === "string") {
          setDescription(parsed.description);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    const data = {
      workloads,
      description,
    };

    // Debounced save: avoids writing on every keystroke and keeps setState out of the effect body.
    const save = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSaved(true);
    }, 300);
    const hide = setTimeout(() => setSaved(false), 2100);

    return () => {
      clearTimeout(save);
      clearTimeout(hide);
    };
  }, [workloads, description]);

  function updateWorkload(
    id: string,
    field: keyof Workload,
    value: string | number
  ) {
    setWorkloads((current) =>
      current.map((workload) => {
        if (workload.id !== id) return workload;
        const inferred = workload.inferred?.filter((f) => f !== field);
        // Changing provider invalidates the chosen model, which belongs to the old provider.
        return field === "provider"
          ? { ...workload, provider: String(value), model: "", inferred }
          : { ...workload, [field]: value, inferred };
      })
    );
  }

  function applyIntake(extracted: Workload[]) {
    setBanner({ count: extracted.length, previous: workloads });
    setWorkloads(extracted);
  }

  function undoIntake() {
    if (banner) setWorkloads(banner.previous);
    setBanner(null);
  }

  function addWorkload() {
    setWorkloads((current) => [...current, createWorkload()]);
  }

  function removeWorkload(id: string) {
    setWorkloads((current) =>
      current.filter((workload) => workload.id !== id)
    );
  }

  function handleAnalyze() {
    const invalidWorkload = workloads.find(
      (workload) =>
        !workload.model.trim() ||
        !Number.isFinite(workload.requests) ||
        workload.requests <= 0 ||
        !Number.isFinite(workload.inputTokens) ||
        workload.inputTokens < 0 ||
        !Number.isFinite(workload.outputTokens) ||
        workload.outputTokens < 0 ||
        !Number.isFinite(workload.repeatedPrefix) ||
        workload.repeatedPrefix < 0 ||
        workload.repeatedPrefix > 100 ||
        !Number.isFinite(workload.batchEligible) ||
        workload.batchEligible < 0 ||
        workload.batchEligible > 100
    );

    if (invalidWorkload) {
      alert(
        "Please enter a model name, positive monthly requests, valid token counts, and percentages between 0 and 100."
      );
      return;
    }

    localStorage.setItem(
      "tokenpilot-analysis-input",
      JSON.stringify({
        workloads,
        description,
        createdAt: new Date().toISOString(),
      })
    );

    router.push("/results");
  }

  return (
    <main className="min-h-screen bg-[#f8f9fc] pb-20">
      <div className="container-width pt-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#635bff]">
              <Cpu size={15} />
              Workload Analyzer
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 md:text-5xl">
              Understand your AI usage.
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 md:text-base">
              Tell us how your applications use language models. We&apos;ll help
              identify opportunities to optimize your AI infrastructure costs.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
            <CheckCircle2 size={15} />
            {saved ? "Changes saved locally" : "Local autosave enabled"}
          </div>
        </div>

        {banner && (
          <div role="status" className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p>
              <strong>AI filled in {banner.count} workload{banner.count > 1 ? "s" : ""}.</strong> Fields marked
              &ldquo;AI estimate&rdquo; were inferred, not stated by you. Check and edit them before continuing; nothing is calculated until you do.
            </p>
            <button type="button" onClick={undoIntake} className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-semibold text-amber-900 underline-offset-2 hover:underline">
              <Undo2 size={14} aria-hidden /> Undo
            </button>
          </div>
        )}

        <div className="mt-12 space-y-6">
          {workloads.map((workload, index) => (
            <section
              key={workload.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
            >
              <div className="mb-8 flex items-center justify-between border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#635bff]">
                    <Layers3 size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Workload {String(index + 1).padStart(2, "0")}{workload.label ? ` · ${workload.label}` : ""}
                    </h2>

                    <p className="mt-1 text-xs text-slate-400">
                      Configure your model usage
                    </p>
                  </div>
                </div>

                {workloads.length > 1 && (
                  <button
                    onClick={() => removeWorkload(workload.id)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                    type="button"
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <Field label="AI Provider" inferred={workload.inferred?.includes("provider")}>
                  <select
                    value={workload.provider}
                    onChange={(e) =>
                      updateWorkload(workload.id, "provider", e.target.value)
                    }
                    className="input-style"
                  >
                    {providers.map((provider) => (
                      <option key={provider} value={provider}>
                        {provider}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Model name" inferred={workload.inferred?.includes("model")}>
                <select
    value={workload.model}
    onChange={(e) =>
      updateWorkload(workload.id, "model", e.target.value)
    }
    className="input-style"
  >
    <option value="">Select a model</option>

    {MODELS
      .filter((model) => PROVIDER_LABELS[model.provider] === workload.provider)
      .map((model) => (
        <option key={model.id} value={model.id}>
          {model.name}
        </option>
      ))}
  </select>
</Field>

                <Field label="Requests per month" inferred={workload.inferred?.includes("requests")}>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={workload.requests}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "requests",
                        e.target.value === "" ? 0 : Number(e.target.value)
                      )
                    }
                    className="input-style"
                  />
                </Field>

                <Field label="Average input tokens per request" inferred={workload.inferred?.includes("inputTokens")}>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={workload.inputTokens}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "inputTokens",
                        e.target.value === "" ? 0 : Number(e.target.value)
                      )
                    }
                    className="input-style"
                  />
                </Field>

                <Field label="Average output tokens per request" inferred={workload.inferred?.includes("outputTokens")}>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={workload.outputTokens}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "outputTokens",
                        e.target.value === "" ? 0 : Number(e.target.value)
                      )
                    }
                    className="input-style"
                  />
                </Field>

                <Field label="Task type" inferred={workload.inferred?.includes("taskType")}>
                  <select
                    value={workload.taskType}
                    onChange={(e) =>
                      updateWorkload(workload.id, "taskType", e.target.value)
                    }
                    className="input-style"
                  >
                    {taskTypes.map((task) => (
                      <option key={task}>{task}</option>
                    ))}
                  </select>
                </Field>

                <Field label="Quality requirement" inferred={workload.inferred?.includes("quality")}>
                  <select
                    value={workload.quality}
                    onChange={(e) =>
                      updateWorkload(workload.id, "quality", e.target.value)
                    }
                    className="input-style"
                  >
                    {qualityOptions.map((quality) => (
                      <option key={quality}>{quality}</option>
                    ))}
                  </select>
                </Field>

                <Field label="Repeated input prefix (%)" inferred={workload.inferred?.includes("repeatedPrefix")}>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={workload.repeatedPrefix}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "repeatedPrefix",
                        e.target.value === "" ? 0 : Number(e.target.value)
                      )
                    }
                    className="input-style"
                  />
                </Field>

                <Field label="Requests eligible for 24-hour batch (%)" inferred={workload.inferred?.includes("batchEligible")}>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={workload.batchEligible}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "batchEligible",
                        e.target.value === "" ? 0 : Number(e.target.value)
                      )
                    }
                    className="input-style"
                  />
                </Field>
              </div>
            </section>
          ))}
        </div>

        <button
          onClick={addWorkload}
          type="button"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 py-5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
        >
          <Plus size={18} />
          Add another workload
        </button>

        <IntakePanel
          description={description}
          onDescriptionChange={setDescription}
          onApply={applyIntake}
        />

        <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 md:flex-row">
          <div>
            <p className="font-bold text-slate-900">
              Ready to optimize your AI spending?
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Review your workload information before continuing.
            </p>
          </div>

          <button
            onClick={handleAnalyze}
            type="button"
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#635bff] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-[#5148e5] md:w-auto"
          >
            Continue to analysis
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  inferred,
  children,
}: {
  label: string;
  inferred?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
        {label}
        {inferred && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
            AI estimate
          </span>
        )}
      </span>

      <div className={inferred ? "rounded-xl ring-2 ring-amber-300" : undefined}>{children}</div>
    </label>
  );
}
