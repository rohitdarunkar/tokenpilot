import { MODELS, PROVIDER_LABELS, getModel } from "../data/models";
import { meetsRequirement, qualityTier } from "../data/tiers";
import {
  CACHE_HIT_RATE,
  COMMITTED_DISCOUNT,
  EFFICIENT_LEVER_SHARE,
  HIGH_SAVINGS_MONTHLY,
  LOW_SAVINGS_MONTHLY,
  MIN_DOWNGRADE_SAVING,
  ROUTING_EASY_SHARE,
} from "./config";
import type {
  LeverSavings,
  LineResult,
  ModelOption,
  ModelPricing,
  Report,
  Verdict,
  WorkloadLine,
} from "./types";

const M = 1_000_000;

interface Lane {
  model: ModelPricing;
  /** Share of this line's requests served by the model (lanes sum to 1). */
  share: number;
}

interface StageFlags {
  batch: boolean;
  cache: boolean;
}

/** Effective price per 1M cached-prefix tokens given hit rate and write surcharge. */
function cachedPrefixRate(model: ModelPricing): number {
  if (model.cacheReadPer1M === null) return model.inputPer1M;
  const missRate = model.inputPer1M * model.cacheWriteMultiplier;
  const blended = CACHE_HIT_RATE * model.cacheReadPer1M + (1 - CACHE_HIT_RATE) * missRate;
  // Caching is never worse than not caching: you simply would not enable it.
  return Math.min(blended, model.inputPer1M);
}

/** Cost in USD of ONE request on a model under the given flags. */
export function requestCost(
  model: ModelPricing,
  line: Pick<WorkloadLine, "inputTokens" | "outputTokens" | "cachedPrefixShare" | "batchShare">,
  flags: StageFlags,
): number {
  const prefix = flags.cache ? line.cachedPrefixShare : 0;
  const prefixTokens = line.inputTokens * prefix;
  const freshTokens = line.inputTokens - prefixTokens;

  const live =
    (freshTokens * model.inputPer1M +
      prefixTokens * (flags.cache ? cachedPrefixRate(model) : model.inputPer1M) +
      line.outputTokens * model.outputPer1M) /
    M;

  if (!flags.batch || model.batchDiscount === 0) return live;

  const keep = 1 - model.batchDiscount;
  let prefixRate = model.inputPer1M * keep;
  if (flags.cache) {
    const cached = cachedPrefixRate(model);
    prefixRate = model.cacheStacksWithBatch ? cached * keep : Math.min(cached, prefixRate);
  }
  const batched =
    (freshTokens * model.inputPer1M * keep +
      prefixTokens * prefixRate +
      line.outputTokens * model.outputPer1M * keep) /
    M;

  return line.batchShare * batched + (1 - line.batchShare) * live;
}

function monthlyCost(lanes: Lane[], line: WorkloadLine, flags: StageFlags): number {
  return lanes.reduce(
    (sum, lane) => sum + lane.share * line.requestsPerMonth * requestCost(lane.model, line, flags),
    0,
  );
}

const NO_LEVERS: StageFlags = { batch: false, cache: false };

/** Cheapest model (by list price for this line) that meets the requirement. */
function eligibleByCost(line: WorkloadLine): { model: ModelPricing; monthly: number }[] {
  return MODELS.filter((m) => meetsRequirement(m, line.task, line.quality))
    .map((model) => ({ model, monthly: monthlyCost([{ model, share: 1 }], line, NO_LEVERS) }))
    .sort((a, b) => a.monthly - b.monthly);
}

function tradeoff(current: ModelPricing, option: ModelPricing, line: WorkloadLine): string {
  const delta = qualityTier(option, line.task) - qualityTier(current, line.task);
  const move =
    option.provider === current.provider ? "same provider" : `requires moving to ${PROVIDER_LABELS[option.provider]}`;
  if (option.id === current.id) return "Your current model";
  if (delta <= 0) return `Same or higher quality tier; ${move}`;
  return `${delta} tier${delta > 1 ? "s" : ""} below your current model; test on your own data first; ${move}`;
}

function analyseLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  const warnings: string[] = [];
  const currentMonthly = monthlyCost([{ model: current, share: 1 }], line, NO_LEVERS);

  if (!meetsRequirement(current, line.task, line.quality)) {
    warnings.push("Your current model sits below the quality bar you selected for this task.");
  }

  // Lever 1: downgrade
  const ranked = eligibleByCost(line);
  const best = ranked[0];
  const recommended =
    best && best.monthly < currentMonthly * (1 - MIN_DOWNGRADE_SAVING) ? best.model : current;
  const recLanes: Lane[] = [{ model: recommended, share: 1 }];
  const afterDowngrade = monthlyCost(recLanes, line, NO_LEVERS);

  // Lever 2: routing (easy traffic to the cheapest capable model)
  let routing: LineResult["routing"] = null;
  let lanes = recLanes;
  if (line.quality !== "frontier") {
    const router = MODELS.filter((m) => meetsRequirement(m, line.task, "cheapest"))
      .map((model) => ({ model, monthly: monthlyCost([{ model, share: 1 }], line, NO_LEVERS) }))
      .sort((a, b) => a.monthly - b.monthly)[0];
    if (router && router.monthly < afterDowngrade * 0.9 && router.model.id !== recommended.id) {
      const easy = ROUTING_EASY_SHARE[line.task];
      routing = { routerModelId: router.model.id, easyShare: easy };
      lanes = [
        { model: router.model, share: easy },
        { model: recommended, share: 1 - easy },
      ];
    }
  }
  const afterRouting = monthlyCost(lanes, line, NO_LEVERS);

  // Lever 3: batch, applied to the post-routing lanes
  const afterBatch = monthlyCost(lanes, line, { batch: true, cache: false });
  // Lever 4: caching, on the post-routing lanes with batch already applied
  const afterCache = monthlyCost(lanes, line, { batch: true, cache: true });
  // Lever 5: Meterline committed capacity, flat discount on what is left
  const afterCommitted = afterCache * (1 - COMMITTED_DISCOUNT);

  const stages = [currentMonthly, afterDowngrade, afterRouting, afterBatch, afterCache, afterCommitted];
  const levers: LeverSavings = {
    downgrade: stages[0] - stages[1],
    routing: stages[1] - stages[2],
    batch: stages[2] - stages[3],
    caching: stages[3] - stages[4],
    committed: stages[4] - stages[5],
  };

  const options: ModelOption[] = ranked.slice(0, 3).map(({ model, monthly }) => ({
    modelId: model.id,
    monthlyAtList: monthly,
    qualityTier: qualityTier(model, line.task),
    tradeoff: tradeoff(current, model, line),
  }));

  return {
    lineId: line.id,
    label: line.label,
    currentModelId: current.id,
    recommendedModelId: recommended.id,
    routing,
    currentMonthly,
    optimisedMonthly: afterCommitted,
    savingsMonthly: currentMonthly - afterCommitted,
    levers,
    stages,
    options,
    reason: buildReason(current, recommended, routing, levers, line),
    warnings,
  };
}

function buildReason(
  current: ModelPricing,
  rec: ModelPricing,
  routing: LineResult["routing"],
  levers: LeverSavings,
  line: WorkloadLine,
): string {
  const parts: string[] = [];
  if (rec.id !== current.id) parts.push(`move from ${current.name} to ${rec.name}`);
  if (routing) {
    parts.push(`route ${Math.round(routing.easyShare * 100)}% of easy requests to ${getModel(routing.routerModelId).name}`);
  }
  if (levers.batch > 0.5) parts.push(`batch the ${Math.round(line.batchShare * 100)}% that can wait`);
  if (levers.caching > 0.5) parts.push("cache the repeated prompt prefix");
  if (parts.length === 0) return "Already efficient for this task; no lever saves meaningful money.";
  return `${parts[0].charAt(0).toUpperCase()}${parts[0].slice(1)}${parts.length > 1 ? `, ${parts.slice(1).join(", ")}` : ""}.`;
}

export function analyseWorkload(lines: WorkloadLine[]): Report {
  const results = lines.map(analyseLine);
  const sum = (pick: (r: LineResult) => number) => results.reduce((s, r) => s + pick(r), 0);

  const byLever: LeverSavings = {
    downgrade: sum((r) => r.levers.downgrade),
    routing: sum((r) => r.levers.routing),
    batch: sum((r) => r.levers.batch),
    caching: sum((r) => r.levers.caching),
    committed: sum((r) => r.levers.committed),
  };
  const currentMonthly = sum((r) => r.currentMonthly);
  const optimisedMonthly = sum((r) => r.optimisedMonthly);
  const savingsMonthly = currentMonthly - optimisedMonthly;
  const leverSavingsMonthly = savingsMonthly - byLever.committed;

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    savingsMonthly,
    savingsAnnual: savingsMonthly * 12,
    leverSavingsMonthly,
    byLever,
    verdict: classify(currentMonthly, savingsMonthly, leverSavingsMonthly),
  };
}

function classify(current: number, total: number, leverOnly: number): Verdict {
  if (total >= HIGH_SAVINGS_MONTHLY) {
    return leverOnly >= LOW_SAVINGS_MONTHLY * 5 ? "high_savings" : "committed_only";
  }
  if (total < LOW_SAVINGS_MONTHLY) return "efficient";
  if (current > 0 && leverOnly / current < EFFICIENT_LEVER_SHARE) return "efficient";
  return "moderate";
}
