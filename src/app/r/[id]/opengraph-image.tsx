import { ImageResponse } from "next/og";
import { getModel } from "@/lib/data/models";
import { formatUSD } from "@/lib/report/format";
import { loadPublicReport } from "@/lib/reports/server";

export const alt = "TokenPilot LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await loadPublicReport(id);
  const report = data?.report;

  const efficient = report?.verdict === "efficient";
  const big = !report ? "LLM cost report" : efficient ? "Already efficient" : `${formatUSD(report.savingsAnnual)}/yr`;
  const sub = !report
    ? "See what your LLM stack could save."
    : efficient
      ? `${formatUSD(report.currentMonthly)}/month, little left to save`
      : `${formatUSD(report.currentMonthly)}/mo now → ${formatUSD(report.optimisedMonthly)}/mo optimised`;
  const first = report?.lines[0];
  const move =
    first && first.currentModelId !== first.recommendedModelId
      ? `${getModel(first.currentModelId).name} → ${getModel(first.recommendedModelId).name}`
      : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #f5f3ff 0%, #e0e7ff 55%, #dbeafe 100%)",
          color: "#0f172a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "#635bff", marginRight: 16, display: "flex" }} />
          tokenpilot
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: "#475569", marginBottom: 8, display: "flex" }}>
            {efficient ? "This LLM stack is" : "This LLM stack could save"}
          </div>
          <div style={{ fontSize: 150, fontWeight: 800, color: "#4f46e5", lineHeight: 1.05, display: "flex" }}>{big}</div>
          <div style={{ fontSize: 40, marginTop: 16, display: "flex" }}>{sub}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#334155" }}>
          <div style={{ display: "flex" }}>{move}</div>
          <div style={{ display: "flex" }}>What would yours save?</div>
        </div>
      </div>
    ),
    size,
  );
}
