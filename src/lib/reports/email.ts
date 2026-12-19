import type { Report } from "../engine/types";
import { formatUSD } from "../report/format";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface ReportEmail {
  subject: string;
  html: string;
  text: string;
}

/** Plain, honest email: the link is the point. Nothing in it comes from user-typed text except what is escaped. */
export function buildReportEmail(args: { url: string; report: Report; intent: string }): ReportEmail {
  const { url, report, intent } = args;
  const headline =
    report.verdict === "efficient"
      ? "Your LLM setup looks efficient"
      : `You could save about ${formatUSD(report.savingsAnnual)} a year on LLM costs`;
  const followUp =
    intent === "call"
      ? "Meterline will follow up about capturing these savings."
      : intent === "price_alerts"
        ? "We will email you when prices change in a way that matters for your stack."
        : "";

  const safeUrl = escapeHtml(url);
  const html = `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;color:#0f172a">
<h1 style="font-size:20px">${escapeHtml(headline)}</h1>
<p>Current spend: <strong>${formatUSD(report.currentMonthly)}/month</strong>. Optimised: <strong>${formatUSD(report.optimisedMonthly)}/month</strong>.</p>
<p><a href="${safeUrl}" style="display:inline-block;background:#635bff;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Open your report</a></p>
${followUp ? `<p>${escapeHtml(followUp)}</p>` : ""}
<p style="color:#475569;font-size:13px">Estimates use published list prices. Test any cheaper model on your own prompts before switching. If you did not request this email, ignore it.</p>
</div>`;
  const text = `${headline}\n\nCurrent spend: ${formatUSD(report.currentMonthly)}/month. Optimised: ${formatUSD(report.optimisedMonthly)}/month.\n\nOpen your report: ${url}\n${followUp ? `\n${followUp}\n` : ""}\nEstimates use published list prices. Test any cheaper model on your own prompts before switching. If you did not request this email, ignore it.`;
  return { subject: headline, html, text };
}

export type EmailOutcome = "sent" | "skipped_cap" | "failed";

export async function sendEmail(args: {
  apiKey: string;
  apiUrl: string;
  from: string;
  to: string;
  email: ReportEmail;
  fetchFn: typeof fetch;
  onError?: (info: { status?: number; message?: string }) => void;
}): Promise<EmailOutcome> {
  try {
    const res = await args.fetchFn(`${args.apiUrl}/emails`, {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${args.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: args.from, to: [args.to], subject: args.email.subject, html: args.email.html, text: args.email.text }),
    });
    if (!res.ok) {
      let message: string | undefined;
      try {
        message = ((await res.json()) as { message?: string }).message?.slice(0, 200);
      } catch {
        // Body was not JSON.
      }
      args.onError?.({ status: res.status, message });
      return "failed";
    }
    return "sent";
  } catch (error) {
    args.onError?.({ message: error instanceof Error ? error.name : "unknown" });
    return "failed";
  }
}
