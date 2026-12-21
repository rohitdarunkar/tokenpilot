# Build log

> DRAFT built from the git history. Copy it over BUILD_LOG.md, then replace every TODO with your real hours and notes. Check each date against `git log --pretty=format:"%ad %s" --date=short`; the brief compares this file with git. If you did not work on a day, keep the entry with `Hours worked: 0` and one honest line.

## Day 1 — 2026-12-15
**Hours worked:** TODO
**Shipped today:** Created the Next.js project, the TokenPilot landing page, and the multi-workload analyzer form with local persistence.
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** Cost engine, tests and CI.

## Day 2 — 2026-12-16
**Hours worked:** TODO (0 if you did not work)
**Shipped today:** TODO (nothing was committed if the history shows no commit on this date)
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 3 — 2026-12-17
**Hours worked:** TODO
**Shipped today:** TODO. The cost engine work was committed at 2:09 AM on 12-18, so say honestly when you actually did it.
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 4 — 2026-12-18
**Hours worked:** TODO
**Shipped today:** Replaced the first engine with one that applies five levers in a fixed order (downgrade, routing, batch, caching, committed discount), each on the spend left by the previous one so nothing is counted twice. Refreshed the model catalog to 19 current models across six provider groups, with sources in PRICING_SOURCES.md and benchmark-backed tiers in MODEL_TIERS.md. Added Zod schemas, 21 tests and the CI workflow. Built the results page: headline numbers, verdict, lever chart, per-workload breakdown, top-three comparison and an honest low-savings state. Fixed a CSS bug where an unlayered global reset overrode every Tailwind padding and margin class.
**Learned:** TODO
**Stuck on:** TODO. (Typecheck and CI failed because an obsolete test file survived the refactor; removed it with `git rm`.)
**Tomorrow:** Plain-English intake.

## Day 5 — 2026-12-19
**Hours worked:** TODO
**Shipped today:** Plain-English intake end to end: a prompt generated from the model catalog, `POST /api/intake` with length limits, per-IP rate limits, a shared daily spend cap and Zod validation, a review step that badges AI-estimated fields with undo, and a manual fallback. Deployed to Vercel and set up Upstash. The live call failed with a 400 "credit balance too low"; I added server-side logging of the upstream status, found the cause, and made the provider pluggable with Gemini's free tier as the default. Started saving and sharing: Supabase schema with Row Level Security, `POST /api/reports`, honeypot, rate limits and an email cap.
**Learned:** TODO
**Stuck on:** The AI error message gave no cause until I logged the upstream status.
**Tomorrow:** Share and lead UI, public report page, Open Graph image.

## Day 6 — 2026-12-20
**Hours worked:** TODO
**Shipped today:** Share link and lead capture UI that changes with the verdict (call request over $1,000 a month, price-alert signup when already efficient). Public report page at `/r/[id]` with a generated Open Graph image, Twitter card tags and `noindex`. Lighthouse fixes (contrast, heading order, lazy-loaded chart). Landing FAQ driven from one source and checked by a test. README with screenshots, GTM, unit economics, metrics, landing copy, retro draft and a submission checker script. Corrected two prices after checking sources: GPT-6 Luna cache writes cost 1.25× input, and only Llama 3.3 70B gets Together's batch discount.
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO (real customer conversations, demo video, final checks, submit)

## Assumptions made
- Pricing date is 2026-12-15, with corrections on 2026-12-20. Gemini 3.8 Flash doubles in price on 2027-01-01.
- Open-weight models are priced on Together AI instead of Groq, because Groq's Llama pricing was unclear.
- Routing assumes an easy-request share per task type (see `src/lib/engine/config.ts`), and the cache hit rate is 90%.
- A nightly job with a per-run volume is read as 30 runs a month (see PROMPTS.md); the value is marked inferred for the visitor to review.
- The intake is switched off in production unless Upstash is configured, because an in-memory counter cannot enforce the daily cap across serverless instances.
- The Anthropic API needed prepaid credit and I had none, so I added a provider adapter and used Gemini's free tier.
- Public reports are `noindex` and are immutable snapshots; labels typed by the visitor never reach the server.
- Resend without a verified domain only delivers to the account owner, so the demo email goes to my own address.
