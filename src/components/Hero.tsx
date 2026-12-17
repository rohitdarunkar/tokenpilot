import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero-glow relative overflow-hidden pb-20 pt-24 md:pt-32">
      <div className="container-width relative z-10 text-center">
        <div className="mx-auto mb-8 flex w-fit items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-xs font-semibold text-indigo-600 shadow-sm">
          <Sparkles size={14} />
          Intelligent LLM cost optimization
          <ArrowRight size={13} />
        </div>

        <h1 className="mx-auto max-w-4xl text-5xl font-bold leading-[1.12] tracking-tight text-slate-950 md:text-7xl">
          Your AI shouldn&apos;t cost
          <br />
          <span className="gradient-text">more than it needs to.</span>
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-slate-500 md:text-lg">
          Analyze your LLM spending, discover smarter model alternatives,
          and uncover opportunities to reduce your AI infrastructure costs.
          All in one place.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/analyzer"
            className="flex items-center gap-3 rounded-full bg-[#635bff] px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-indigo-200 transition hover:-translate-y-1 hover:bg-[#5148e5]"
          >
            Analyze your AI costs
            <ArrowRight size={17} />
          </Link>

          <Link
            href="#how-it-works"
            className="rounded-full border border-slate-200 bg-white px-7 py-4 text-sm font-semibold text-slate-700 transition hover:border-indigo-300"
          >
            See how it works
          </Link>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs font-medium text-slate-500">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-500" />
            Free to use
          </span>

          <span className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-500" />
            No login required
          </span>

          <span className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-500" />
            Instant analysis
          </span>
        </div>

        <div className="mx-auto mt-20 max-w-5xl rounded-2xl border border-indigo-100 bg-white/70 p-3 shadow-[0_30px_100px_-30px_rgba(99,91,255,0.25)] md:p-5">
          <div className="rounded-xl border border-slate-100 bg-white p-5 md:p-8">
            <div className="mb-8 flex items-center justify-between">
              <div className="text-left">
                <p className="text-sm font-bold text-slate-900">
                  AI Spending Overview
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Illustrative dashboard preview
                </p>
              </div>

              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600">
                Optimization preview
              </span>
            </div>

            <div className="grid gap-4 text-left sm:grid-cols-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <p className="text-xs text-slate-500">Current monthly spend</p>
                <h3 className="mt-3 text-2xl font-bold text-slate-900">
                  $4,850
                </h3>
                <p className="mt-2 text-xs text-slate-400">
                  Current API expenditure
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <p className="text-xs text-slate-500">Optimized monthly spend</p>
                <h3 className="mt-3 text-2xl font-bold text-slate-900">
                  $2,910
                </h3>
                <p className="mt-2 text-xs text-emerald-600">
                  Illustrative estimate
                </p>
              </div>

              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-5">
                <p className="text-xs text-indigo-600">Potential monthly savings</p>
                <h3 className="mt-3 text-2xl font-bold text-indigo-700">
                  $1,940
                </h3>
                <p className="mt-2 text-xs text-indigo-500">
                  40% potential reduction
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-100 p-5">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-800">
                  Optimization opportunities
                </p>
                <span className="text-xs text-slate-400">
                  Illustrative data
                </span>
              </div>

              {[
                { name: "Model optimization", value: 75 },
                { name: "Prompt caching", value: 55 },
                { name: "Batch processing", value: 35 },
                { name: "Intelligent routing", value: 65 },
              ].map((item) => (
                <div key={item.name} className="mb-5 last:mb-0">
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="font-medium text-slate-600">
                      {item.name}
                    </span>
                    <span className="text-slate-400">Potential impact</span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#635bff] to-[#9b72ff]"
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}