import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Zap } from "lucide-react";
import ReportView from "@/components/ReportView";
import { formatUSD } from "@/lib/report/format";
import { loadPublicReport } from "@/lib/reports/server";
import { getSiteUrl } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const data = await loadPublicReport(id);
  if (!data) return { title: "Report not found | TokenPilot", robots: { index: false } };

  const { report } = data;
  const efficient = report.verdict === "efficient";
  const title = efficient ? "This LLM stack is already efficient | TokenPilot" : `Save ${formatUSD(report.savingsAnnual)}/year on LLM costs | TokenPilot`;
  const description = efficient
    ? `Current spend ${formatUSD(report.currentMonthly)}/month. Few savings left to find.`
    : `${formatUSD(report.currentMonthly)}/month today, ${formatUSD(report.optimisedMonthly)}/month optimised. See which models, caching and batch levers get there.`;
  const url = `${getSiteUrl()}/r/${id}`;
  return {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "TokenPilot" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function PublicReportPage({ params }: Props) {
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
          <Link href="/analyzer" className="rounded-xl bg-[#635bff] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5148e5]">
            Analyse mine
          </Link>
        </div>
      </header>
      <Suspense fallback={<p className="container-width py-24 text-slate-600" role="status">Loading report…</p>}>
        <Report params={params} />
      </Suspense>
    </>
  );
}

async function Report({ params }: Props) {
  const { id } = await params;
  const data = await loadPublicReport(id);
  if (!data) notFound();
  return <ReportView report={data.report} mode="public" priceDate={data.priceDate} />;
}
