import {
  BrainCircuit,
  ChartNoAxesCombined,
  GitBranch,
  Gauge,
  Database,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "Smart model recommendations",
    description:
      "Discover alternative models that match your workload's quality requirements without unnecessary spending.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Detailed cost analysis",
    description:
      "Understand your current spending with transparent breakdowns and projected monthly and annual savings.",
  },
  {
    icon: GitBranch,
    title: "Intelligent model routing",
    description:
      "Explore how different workloads can be routed to appropriate models based on complexity.",
  },
  {
    icon: Gauge,
    title: "Prompt caching optimization",
    description:
      "Identify repeated context and estimate opportunities to reduce input token costs.",
  },
  {
    icon: Database,
    title: "Batch processing insights",
    description:
      "Discover opportunities to use batch pricing for workloads that don't require immediate responses.",
  },
  {
    icon: Sparkles,
    title: "AI-powered workload intake",
    description:
      "Describe your application in plain English and let AI organize the information for analysis.",
  },
];

export default function Features() {
  return (
    <section id="features" className="section-padding bg-slate-50/70">
      <div className="container-width">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#4f46e5]">
            What you get
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 md:text-5xl">
            Everything you need to
            <span className="gradient-text"> spend smarter.</span>
          </h2>

          <p className="mt-5 leading-7 text-slate-500">
            A complete toolkit to understand, analyze, and optimize your
            organization&apos;s AI infrastructure expenditure.
          </p>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-200/80 bg-white p-8 transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#635bff] transition group-hover:bg-[#635bff] group-hover:text-white">
                  <Icon size={23} />
                </div>

                <h3 className="mt-7 text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}