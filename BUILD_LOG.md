# Build log

> Draft. Replace every `TODO` with your real numbers. The brief compares this file with git history, and honest entries score higher than padded ones.

## Day 1 — 2026-12-15
**Hours worked:** TODO
**Shipped today:** Initialised the Next.js project; built the responsive TokenPilot landing page; built the multi-workload analyzer form with local persistence.
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** Cost engine with levers, tests, CI, model quality tiers.

## Day 2 — TODO (YYYY-MM-DD)
**Hours worked:** TODO
**Shipped today:** Replaced the first engine (caching, batch and discount only) with one that applies five levers in a fixed order: downgrade, routing, batch, caching, committed discount. Each lever is priced on the spend left after the previous one, so savings cannot be double-counted. Refreshed the model catalog to current prices (19 models, 6 provider groups) and re-sourced them in PRICING_SOURCES.md. Added Zod schemas and the LLM-output parser used by the intake fallback. Wrote 21 tests. Added the CI workflow. Wrote MODEL_TIERS.md with benchmark sources. Fixed an import path bug (`pricing/models` vs the file `model.ts`) and lint errors in the analyzer.
**Learned:** TODO (for example: how provider cache-write surcharges change the caching math)
**Stuck on:** TODO
**Tomorrow:** Results page: headline numbers, per-line breakdown, top-3 comparison, lever chart; `/results` currently does not exist.

## Day 3 — TODO (YYYY-MM-DD)
**Hours worked:** TODO
**Shipped today:** Built the `/results` page: three headline numbers, a verdict card (high savings, committed-only, moderate, or an honest "already efficient"), a lever chart with a screen-reader table, per-workload cards with the top-3 model comparison, and an assumptions panel. Added a warning when savings exceed 70% of spend. Fixed a CSS bug: the global `* { margin: 0; padding: 0 }` reset was unlayered, so it overrode every Tailwind padding and margin utility; moved it into `@layer base`. Removed stale files (`costEngine.test.ts`, `pricing/`) that broke the type-check. Made unbenchmarked models (Mistral Large 4, Mistral Small 4, Muse Spark Open) tier 3 for quality-sensitive tasks, so recommendations rest on evidence.
**Learned:** TODO (for example: unlayered CSS beats Tailwind v4 layered utilities)
**Stuck on:** TODO
**Tomorrow:** Plain-English intake: prompt, API route with rate limit and spend cap, review-and-edit step, manual fallback.

## Day 4 — TODO (YYYY-MM-DD)
**Hours worked:** TODO
**Shipped today:** Plain-English intake end to end. The prompt generates its model list from the catalog. `POST /api/intake` validates input length, rate limits per IP (5 a minute, 30 a day), reserves worst-case cost against a daily budget clamped under $5 before every model call, calls the model with a 15-second timeout, validates the JSON with Zod, and returns typed failures. The analyzer fills the form from the result, marks every AI-estimated field with an "AI estimate" badge, clears a badge when the visitor edits the field, and offers Undo. If the AI is off, slow, rate limited or wrong, the manual form still works with a clear message. Counters use Upstash in production and fail closed without it. Wrote 19 new tests (45 total), PROMPTS.md and ARCHITECTURE.md. Browser-tested the AI-off fallback, the success path with a mocked reply, and the 413 oversize rejection.
**Learned:** TODO (for example: `export const runtime` is rejected when `cacheComponents` is enabled; only the production build caught it)
**Stuck on:** TODO
**Tomorrow:** Lead capture (Supabase), transactional email, shareable report URL with Open Graph image.

## Assumptions made (brief: "write it here and move on")
- Pricing date is 2026-12-15 and must be re-checked on submission day; Gemini 3.8 Flash doubles on 2027-01-01.
- Open-weight models are priced on Together AI instead of Groq, because Groq's Llama pricing was unclear.
- Routing assumes an easy-request share per task type (see `src/lib/engine/config.ts`); the cache hit rate is assumed to be 90%.
- A nightly job with a per-run volume is read as 30 runs a month (see PROMPTS.md); the value is marked as inferred for the visitor to review.
- The intake endpoint is switched off in production unless Upstash is configured, because an in-memory counter cannot enforce the daily cap across serverless instances.
