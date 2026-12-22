import { parseIntakeResponse } from "./parse";
import { MAX_OUTPUT_TOKENS, buildRequest, extractError, extractText, type Provider } from "./providers";
import {
  checkRateLimit,
  estimateWorstCaseCostUsd,
  reserveSpend,
  type Store,
} from "./guards";
import { MAX_DESCRIPTION_CHARS, buildSystemPrompt, buildUserMessage } from "./prompt";
import type { IntakeResult } from "../schema";

export interface IntakeEnv {
  provider: Provider;
  apiKey?: string;
  model: string;
  dailyBudgetUsd: number;
  inputPricePerM: number;
  outputPricePerM: number;
  production: boolean;
  durableStore: boolean;
  timeoutMs: number;
  fallbackModels?: string[];
}

export interface IntakeDeps {
  store: Store;
  fetchFn: typeof fetch;
  env: IntakeEnv;
  nowMs: number;
  /** Server-side diagnostics only. Never receives the API key or the visitor's text. */
  logError?: (info: { stage: string; status?: number; type?: string; message?: string }) => void;
}

export type FailureReason =
  | "bad_request"
  | "too_long"
  | "ai_disabled"
  | "rate_limited"
  | "daily_cap"
  | "timeout"
  | "upstream_error"
  | "empty"
  | "not_json"
  | "invalid_schema";

export type IntakeOutcome =
  | { status: 200; body: { ok: true; lines: IntakeResult["lines"] } }
  | { status: number; body: { ok: false; reason: FailureReason; message: string }; retryAfterSeconds?: number };

const MANUAL = "You can still fill in the form below.";

function fail(status: number, reason: FailureReason, message: string, retryAfterSeconds?: number): IntakeOutcome {
  return { status, body: { ok: false, reason, message }, retryAfterSeconds };
}

export async function handleIntake(deps: IntakeDeps, ip: string, input: unknown): Promise<IntakeOutcome> {
  const { env } = deps;

  if (typeof input !== "string") return fail(400, "bad_request", "Describe your workload in a few sentences.");
  const description = input.trim();
  if (!description) return fail(400, "bad_request", "Describe your workload in a few sentences.");
  if (description.length > MAX_DESCRIPTION_CHARS) {
    return fail(413, "too_long", `Keep the description under ${MAX_DESCRIPTION_CHARS} characters. ${MANUAL}`);
  }

  // Fail closed: without a durable counter the daily cap cannot be enforced across serverless instances.
  if (!env.apiKey || (env.production && !env.durableStore)) {
    return fail(503, "ai_disabled", `AI intake is switched off right now. ${MANUAL}`);
  }

  try {
    const rate = await checkRateLimit(deps.store, ip, deps.nowMs);
    if (!rate.ok) {
      return fail(429, "rate_limited", `Too many requests. Try again in ${rate.retryAfterSeconds} seconds. ${MANUAL}`, rate.retryAfterSeconds);
    }

    const system = buildSystemPrompt();
    const cost = estimateWorstCaseCostUsd({
      promptChars: system.length + description.length,
      maxOutputTokens: MAX_OUTPUT_TOKENS[env.provider],
      inputPricePerM: env.inputPricePerM,
      outputPricePerM: env.outputPricePerM,
    });
    const spend = await reserveSpend(deps.store, cost, env.dailyBudgetUsd, deps.nowMs);
    if (!spend.ok) {
      return fail(503, "daily_cap", `Today's free AI capacity is used up. ${MANUAL}`);
    }

    return await callModel(deps, system, description);
  } catch {
    // Any store failure must not open the gate: treat it as unavailable.
    return fail(503, "ai_disabled", `AI intake is unavailable right now. ${MANUAL}`);
  }
}

const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const TOTAL_BUDGET_MS = 25_000;

type Attempt =
  | { kind: "text"; text: string }
  | { kind: "retry"; outcome: IntakeOutcome }
  | { kind: "stop"; outcome: IntakeOutcome };

async function attemptModel(deps: IntakeDeps, model: string, system: string, description: string, timeoutMs: number): Promise<Attempt> {
  const { env } = deps;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const request = buildRequest(
      { provider: env.provider, apiKey: env.apiKey ?? "", model },
      system,
      buildUserMessage(description),
    );
    const res = await deps.fetchFn(request.url, {
      method: "POST",
      signal: controller.signal,
      headers: request.headers,
      body: request.body,
    });
    if (!res.ok) {
      let detail: { type?: string; message?: string } = {};
      try {
        detail = extractError(env.provider, await res.json());
      } catch {
        // Body was not JSON; the status code alone is still useful.
      }
      deps.logError?.({ stage: `${env.provider}_response`, status: res.status, model, ...detail } as Parameters<NonNullable<IntakeDeps["logError"]>>[0]);
      const outcome = fail(502, "upstream_error", `The AI service returned an error. ${MANUAL}`);
      return RETRYABLE.has(res.status) ? { kind: "retry", outcome } : { kind: "stop", outcome };
    }
    return { kind: "text", text: extractText(env.provider, await res.json()) };
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    deps.logError?.({ stage: aborted ? "timeout" : "network", message: error instanceof Error ? error.name : "unknown" });
    const outcome = aborted
      ? fail(504, "timeout", `The AI took too long to answer. ${MANUAL}`)
      : fail(502, "upstream_error", `We could not reach the AI service. ${MANUAL}`);
    return { kind: "retry", outcome };
  } finally {
    clearTimeout(timer);
  }
}

async function callModel(deps: IntakeDeps, system: string, description: string): Promise<IntakeOutcome> {
  const { env } = deps;
  const models = [env.model, ...(env.fallbackModels ?? []).filter((m) => m && m !== env.model)];
  const started = Date.now();

  let text = "";
  let last: IntakeOutcome = fail(502, "upstream_error", `The AI service returned an error. ${MANUAL}`);
  let got = false;
  for (const model of models) {
    const remaining = TOTAL_BUDGET_MS - (Date.now() - started);
    if (remaining <= 0) break;
    const result = await attemptModel(deps, model, system, description, Math.min(env.timeoutMs, remaining));
    if (result.kind === "text") {
      text = result.text;
      got = true;
      break;
    }
    last = result.outcome;
    if (result.kind === "stop") return last;
  }
  if (!got) return last;

  const parsed = parseIntakeResponse(text);
  if (parsed.ok) return { status: 200, body: { ok: true, lines: parsed.data.lines } };

  const message =
    parsed.reason === "invalid_schema"
      ? `We could not find a usable workload in that description. ${MANUAL}`
      : `The AI returned something we could not read. ${MANUAL}`;
  return fail(422, parsed.reason, message);
}
