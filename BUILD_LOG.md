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

## Assumptions made (brief: "write it here and move on")
- Pricing date is 2026-12-15 and must be re-checked on submission day; Gemini 3.8 Flash doubles on 2027-01-01.
- Open-weight models are priced on Together AI instead of Groq, because Groq's Llama pricing was unclear.
- Routing assumes an easy-request share per task type (see `src/lib/engine/config.ts`); the cache hit rate is assumed to be 90%.
