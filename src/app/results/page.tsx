import type { Metadata } from "next";
import Link from "next/link";
import { Zap } from "lucide-react";
import ResultsView from "@/components/ResultsView";

export const metadata: Metadata = {
  title: "Your LLM cost report | TokenPilot",
  description: "See what you spend on LLM APIs today and how much cheaper models, caching, batch and routing would save.",
};

export default function ResultsPage() {
  return (
    <>
      <header className="border-b border-slate-100 bg-white">
        <div className="container-width flex h-[72px] items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635bff] text-white">
              <Zap size={20} fill="white" aria-hidden />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              tokenpilot<span className="text-[#635bff]">.</span>
            </span>
          </Link>
        </div>
      </header>
      <ResultsView />
    </>
  );
}
