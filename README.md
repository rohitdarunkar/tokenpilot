# TokenPilot: free LLM cost optimizer

TokenPilot is a free web app that shows engineers and founders what they spend on LLM APIs, which cheaper models would meet their quality bar, and which pricing levers (caching, batch, routing, committed capacity) they are missing. It is for the founding engineer or tech lead who has just been asked to "look at the AI bill", and it is a lead-generation asset for Meterline (a fictional company that sells discounted committed LLM capacity).

**Live app:** https://tokenpilot-six.vercel.app/
**Demo video:** TODO: add your Loom or YouTube link here

## Screenshots
| | |
|---|---|
| ![Landing page](docs/screenshots/01-landing.png) | ![Plain-English intake with AI estimates marked](docs/screenshots/02-analyzer-ai-intake.png) |
| ![Results with headline numbers](docs/screenshots/03-results.png) | ![Lever chart and per-workload breakdown](docs/screenshots/04-levers-and-breakdown.png) |
| ![Public shared report](docs/screenshots/05-shared-report.png) | ![Open Graph preview card](docs/screenshots/06-open-graph-card.png) |

## What it does
1. Describe your workload in plain English (an LLM fills the form, marks every guessed value, and you review it) or fill the form by hand.
2. Get headline numbers, a lever chart, a per-workload breakdown and the top three model options, all from deterministic code.
3. Share a public link with a preview card, or get the report by email. High-savings users are offered a call; efficient setups are told so honestly and offered a price-drop alert.

## Quick start
```bash
npm install
cp .env.example .env.local      # then fill in GEMINI_API_KEY (free) at minimum
npm run dev                     # http://localhost:3000
npm run lint && npm run typecheck && npm test
```
The app works with no environment variables at all: the AI box falls back to the manual form, and saving and sharing show a clear "not set up" message.

### Environment variables
| Variable | Needed for | Notes |
|---|---|---|
| `GEMINI_API_KEY` | AI intake (free) | From Google AI Studio. Do not enable billing. |
| `ANTHROPIC_API_KEY`, `INTAKE_PROVIDER` | AI intake (paid alternative) | Set `INTAKE_PROVIDER=anthropic` to use it. |
| `INTAKE_MODEL`, `INTAKE_DAILY_BUDGET_USD`, `INTAKE_*_PRICE_PER_M` | Tuning | Budget is clamped under $5 in code. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limits and spend cap | Required in production, or AI intake stays off. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Saving and sharing | Run `supabase/schema.sql` first. Server-only. |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_DAILY_CAP` | Email | Without a verified domain Resend only delivers to your own address. |
| `SITE_URL` | Links and preview cards | Defaults to the Vercel production URL. |

### Deploy
Import the repository into Vercel (Next.js is detected), add the variables above, deploy. Environment variable changes need a redeploy.

## Quality checks
- **66 automated tests** (see `TESTS.md`), run in GitHub Actions with lint and type-check on every push.
- **Lighthouse (mobile, production build, measured locally):** landing 99 / 100 / 100, analyzer 99 / 100 / 100, shared report 91 to 94 / 100 / 100 (Performance / Accessibility / Best Practices). Re-run on the deployed URL before submitting.
- Prices trace to official pages in `PRICING_SOURCES.md`; quality tiers cite benchmarks in `MODEL_TIERS.md`, with the judgment calls marked.

## Decisions
1. **AI only where it helps.** The LLM turns text into form fields; every cost, lever and recommendation is deterministic code. Trade-off: no "creative" recommendations, but the same inputs always give the same answer and a prompt can never corrupt the math.
2. **Levers are applied in sequence on the spend that remains** (downgrade, routing, batch, caching, committed discount), not added up independently. Trade-off: savings per lever depend on order, but nothing is counted twice, and a test proves it.
3. **Unbenchmarked models are not treated as "strong".** Mistral Large 4, Mistral Small 4 and the open-weight Muse Spark sit at tier 3 for quality-sensitive work until evidence exists. Trade-off: some real savings are hidden; a first version that recommended them produced a 99% saving that nobody would believe.
4. **Provider-pluggable intake with a free default and a fail-closed spend cap.** Gemini's free tier is the default because the paid API needed prepaid credit. Production refuses to run the AI without shared counters, so the daily cap can never be bypassed. Trade-off: the AI box is off until Upstash is set up, and free-tier data may be used by Google, which the UI and FAQ say plainly.
5. **Shared reports are immutable snapshots, recomputed by the server.** A link shows the numbers as they were, stamped with the price date, and nothing the browser claims about savings is trusted. Trade-off: links go stale when prices change, but a screenshot in a tweet always matches the page behind it.

## Known limitations
- Prices were checked on 2026-12-15 and some items are marked VERIFY in `PRICING_SOURCES.md`. Gemini 3.8 Flash doubles in price on 2027-01-01.
- Resend only delivers to the account owner until a domain is verified.
- Free-tier AI quotas are unpublished; when they run out the manual form takes over.
- Quality tiers are judgment calls backed by public benchmarks. The report says to test on your own prompts.

## Project docs
`ARCHITECTURE.md` · `PROMPTS.md` · `BUILD_LOG.md` · `RETRO.md` · `GTM.md` · `UNIT_ECONOMICS.md` · `METRICS.md` · `LANDING_COPY.md` · `CUSTOMER_CONVERSATIONS.md`
