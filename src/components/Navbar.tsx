import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/85 backdrop-blur-xl">
      <nav className="container-width flex h-[76px] items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635bff] text-white">
            <Zap size={21} fill="white" />
          </div>

          <span className="text-xl font-bold tracking-tight text-slate-900">
            tokenpilot<span className="text-[#635bff]">.</span>
          </span>
        </Link>

        <div className="hidden items-center gap-9 text-sm font-medium text-slate-600 md:flex">
          <Link href="#features" className="transition hover:text-[#635bff]">
            Features
          </Link>

          <Link href="#how-it-works" className="transition hover:text-[#635bff]">
            How it works
          </Link>

          <Link href="#providers" className="transition hover:text-[#635bff]">
            Providers
          </Link>
        </div>

        <Link
          href="#analyzer"
          className="flex items-center gap-2 rounded-full bg-[#635bff] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-[#5148e5]"
        >
          Analyze costs
          <ArrowUpRight size={16} />
        </Link>
      </nav>
    </header>
  );
}