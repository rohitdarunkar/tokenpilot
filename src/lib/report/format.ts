import type { LeverKey, QualityTier, Report, Verdict } from "../engine/types";

export function formatUSD(value: number): string {
  const rounded = Math.abs(value) < 0.005 ? 0 : value;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Math.abs(rounded) >= 100 ? 0 : 2,
    minimumFractionDigits: Math.abs(rounded) >= 100 ? 0 : 2,
  }).format(rounded);
}

export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

export const TIER_LABELS: Record<QualityTier, string> = {
  1: "Frontier",
  2: "Strong",
  3: "Capable (simple work)",
  4: "Not recommended",
};

/** Levers in the exact order the engine applies them, with the reason for that order. */
export const LEVER_ORDER: { key: LeverKey; label: string; why: string; color: string }[] = [
  {
    key: "downgrade",
    label: "Model downgrade",
    why: "First, because it changes which model every later lever is priced on. Caching a model you are about to leave would be fake savings.",
    color: "#635bff",
  },
  {
    key: "routing",
    label: "Routing",
    why: "Second: sends an assumed share of easy requests to the cheapest capable model, so batch and caching are priced on the final traffic mix.",
    color: "#8b7bff",
  },
  {
    key: "batch",
    label: "Batch pricing",
    why: "Third: discounts the share of requests that can wait up to 24 hours, on the models that now serve them.",
    color: "#438cff",
  },
  {
    key: "caching",
    label: "Prompt caching",
    why: "Fourth: discounts the repeated prefix on what is left, using each provider's real cache prices and whether cache and batch stack.",
    color: "#14b8a6",
  },
  {
    key: "committed",
    label: "Committed capacity",
    why: "Last: a flat 20% off the remaining list-price spend. It is applied to what is left, never to spend already saved.",
    color: "#f59e0b",
  },
];

export interface LeverDatum {
  key: LeverKey;
  label: string;
  value: number;
  color: string;
}

export function leverChartData(report: Report): LeverDatum[] {
  return LEVER_ORDER.map(({ key, label, color }) => ({
    key,
    label,
    color,
    value: Math.max(0, report.byLever[key]),
  }));
}

export interface VerdictCopy {
  tone: "high" | "committed" | "moderate" | "efficient";
  headline: string;
  body: string;
}

export function verdictCopy(report: Report): VerdictCopy {
  const monthly = formatUSD(report.savingsMonthly);
  const levers = formatUSD(report.leverSavingsMonthly);
  const verdict: Verdict = report.verdict;

  switch (verdict) {
    case "high_savings":
      return {
        tone: "high",
        headline: `You could save about ${monthly} a month`,
        body: `${levers} of that comes from changes you can make yourself. At this volume, Meterline's committed capacity and routing gateway can capture the rest with less engineering work.`,
      };
    case "committed_only":
      return {
        tone: "committed",
        headline: "Your setup is already well tuned",
        body: `Model, batch and caching changes would save only ${levers} a month. Most of the ${monthly} comes from a committed-capacity discount, which is Meterline's offer, so weigh it as a commercial decision.`,
      };
    case "moderate":
      return {
        tone: "moderate",
        headline: `Worth doing: about ${monthly} a month`,
        body: `${levers} comes from changes you can make yourself. The remainder is the optional 20% committed-capacity discount.`,
      };
    case "efficient":
    default:
      return {
        tone: "efficient",
        headline: "You are already running efficiently",
        body: `We found ${monthly} a month at most, and we will not invent more. Prices change often, so the useful thing to do is get told when a cheaper option appears for your stack.`,
      };
  }
}

/** Savings this large usually mean the quality requirement, not price, is the real question. */
export const AGGRESSIVE_SAVINGS_SHARE = 0.7;

export function isAggressiveSavings(report: Report): boolean {
  return report.currentMonthly > 0 && report.savingsMonthly / report.currentMonthly > AGGRESSIVE_SAVINGS_SHARE;
}
