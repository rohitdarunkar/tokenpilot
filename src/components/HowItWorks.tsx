import { ArrowRight, ClipboardList, Calculator, TrendingDown } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Describe your workload",
    description:
      "Enter your current models, request volumes, token usage, and workload requirements.",
  },
  {
    number: "02",
    icon: Calculator,
    title: "Analyze your spending",
    description:
      "Our optimization engine evaluates pricing, model alternatives, caching, batching, and routing.",
  },
  {
    number: "03",
    icon: TrendingDown,
    title: "Discover your savings",
    description:
      "Get a detailed optimization report with cost comparisons and potential savings.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section-padding bg-white">
      <div className="container-width">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#635bff]">
            Simple process
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 md:text-5xl">
            Three steps. Smarter AI spending.
          </h2>
        </div>

        <div className="mt-16 grid gap-12 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div key={step.number} className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-[#635bff]">
                  <Icon size={28} />
                </div>

                <p className="mt-7 text-xs font-bold tracking-widest text-indigo-500">
                  STEP {step.number}
                </p>

                <h3 className="mt-3 text-xl font-bold text-slate-900">
                  {step.title}
                </h3>

                <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-slate-500">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex justify-center">
          <ArrowRight className="text-indigo-300" size={24} />
        </div>
      </div>
    </section>
  );
}