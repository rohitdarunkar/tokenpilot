import Link from "next/link";
import { ArrowLeft, Zap } from "lucide-react";
import WorkloadAnalyzer from "@/components/WorkloadAnalyzer";

export default function AnalyzerPage() {
  return (
    <>
      <header className="border-b border-slate-100 bg-white">
        <div className="container-width flex h-[72px] items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635bff] text-white">
              <Zap size={20} fill="white" />
            </div>

            <span className="text-xl font-bold tracking-tight text-slate-900">
              tokenpilot<span className="text-[#635bff]">.</span>
            </span>
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>
        </div>
      </header>

      <WorkloadAnalyzer />
    </>
  );
}