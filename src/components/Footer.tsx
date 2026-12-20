 import Link from "next/link";
import { Zap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-slate-50">
      <div className="container-width flex flex-col items-center justify-between gap-6 py-10 md:flex-row">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#635bff] text-white">
            <Zap size={18} fill="white" />
          </div>

          <span className="font-bold text-slate-900">tokenpilot.</span>
        </Link>

        <p className="text-center text-xs text-slate-500">
          © 2026 TokenPilot. Built to make AI spending smarter.
        </p>

        <div className="flex gap-6 text-xs font-medium text-slate-500">
          <Link href="#features" className="hover:text-indigo-600">
            Features
          </Link>

          <Link href="#how-it-works" className="hover:text-indigo-600">
            How it works
          </Link>

          <Link href="#faq" className="hover:text-indigo-600">
            FAQ
          </Link>
        </div>
      </div>
    </footer>
  );
}