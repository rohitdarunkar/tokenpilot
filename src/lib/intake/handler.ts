import { parseIntakeResponse } from "./parse";
import {
  checkRateLimit,
  estimateWorstCaseCostUsd,
  reserveSpend,
  type Store,
} from "./guards";
import { MAX_DESCRIPTION_CHARS, MAX_OUTPUT_TOKENS, buildSystemPrompt, buildUserMessage } from "./prompt";
import type { IntakeResult } from "../schema";

export interface IntakeEnv {
  apiKey?: string;
  model: string;
  dailyBudgetUsd: number;
  inputPricePerM: number;
  outputPricePerM: number;
  production: boolean;
  durableStore: boolean;
  timeoutMs: number;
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
      maxOutputTokens: MAX_OUTPUT_TOKENS,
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

async function callModel(deps: IntakeDeps, system: string, description: string): Promise<IntakeOutcome> {
  const { env } = deps;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.timeoutMs);

  let text: string;
  try {
    const res = await deps.fetchFn("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": env.apiKey ?? "",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: env.model,
        max_tokens: MAX_OUTPUT_TOKENS,
        system,
        messages: [{ role: "user", content: buildUserMessage(description) }],
      }),
    });
    if (!res.ok) {
      let type: string | undefined;
      let message: string | undefined;
      try {
        const body = (await res.json()) as { error?: { type?: string; message?: string } };
        type = body.error?.type;
        message = body.error?.message?.slice(0, 200);
      } catch {
        // Body was not JSON; the status code alone is still useful.
      }
      deps.logError?.({ stage: "anthropic_response", status: res.status, type, message });
      return fail(502, "upstream_error", `The AI service returned an error. ${MANUAL}`);
    }
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    text = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    deps.logError?.({ stage: aborted ? "anthropic_timeout" : "anthropic_network", message: error instanceof Error ? error.name : "unknown" });
    return aborted
      ? fail(504, "timeout", `The AI took too long to answer. ${MANUAL}`)
      : fail(502, "upstream_error", `We could not reach the AI service. ${MANUAL}`);
  } finally {
    clearTimeout(timer);
  }

  const parsed = parseIntakeResponse(text);
  if (parsed.ok) return { status: 200, body: { ok: true, lines: parsed.data.lines } };

  const message =
    parsed.reason === "invalid_schema"
      ? `We could not find a usable workload in that description. ${MANUAL}`
      : `The AI returned something we could not read. ${MANUAL}`;
  return fail(422, parsed.reason, message);
}
