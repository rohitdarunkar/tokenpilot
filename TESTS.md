# Tests

Run everything: `npm test` (Vitest). CI also runs `npm run lint` and `npm run typecheck`.
Total: **67 automated tests** in 10 files.

## `tests/engine.test.ts`: cost engine (11 tests)
| Test | What it proves |
|---|---|
| computes current monthly cost from published per-token prices | Baseline arithmetic: 40k requests × (2,000 in × $8 + 500 out × $40) per 1M = $1,440 |
| downgrades only to models that meet the quality requirement | "Must stay frontier" never lands on a mid or small model |
| never recommends a small model for agentic work unless the user accepts "cheapest" | Quality gate for the hardest task type |
| batch savings are zero at 0% and positive when traffic can wait | Batch lever responds to the batch share |
| prices caching on the RECOMMENDED model, not the one being replaced | No caching savings credited on a model you are leaving |
| does not double-count: lever savings sum exactly to total savings | The five lever savings add up to total savings |
| combined savings are less than the sum of each lever applied alone | Levers interact; stacking them is not additive |
| every stage is non-increasing in spend | No lever ever increases cost |
| applies the committed discount as exactly 20% of remaining spend | Meterline discount is applied last, on what is left |
| reports an already-efficient setup honestly instead of inventing savings | Verdict is "efficient" for a tiny, already-cheap workload |
| flags high savings above $1,000/month | Triggers the Meterline call-to-action verdict |

## `tests/intake.test.ts`: LLM output validation (4 tests)
Accepts valid JSON (including inside markdown fences); rejects non-JSON text; rejects hallucinated model ids and out-of-range shares; rejects empty output and empty line arrays. Each failure type maps to the manual-form fallback.

## `tests/tiers-and-adapter.test.ts`: form adapter, catalog and tiers (6 tests)
Form strings and 0-100 percentages map to engine values; unknown models, bad percentages and unknown task types throw readable errors; form-to-report works end to end; every provider has a flagship and a smallest model; per-model tier overrides beat class defaults; tiny models are blocked from chat but allowed for cheap classification.

## `tests/report-format.test.ts`: results page logic (5 tests)
Dollar formatting (no negative zero); chart levers appear in the engine's order and sum to total savings; an efficient workload gets the honest "we will not invent more" copy; high-savings reports mention Meterline; savings above 70% of spend trigger the "test before switching" warning.

## `tests/intake-guards.test.ts`: abuse protection (7 tests)
Per-minute quota then block with a retry hint; each IP counted separately and reset next minute; per-day ceiling; spend reservations never pass the budget and refused ones are released; any configured budget is clamped under $5/day; worst-case cost estimate arithmetic; the Upstash store sends INCRBY and EXPIRE and returns the counter.

## `tests/intake-handler.test.ts`: intake endpoint logic (12 tests)
Rejects empty, non-string and over-long input before any model call; AI turns off cleanly with no key or no durable store in production; per-IP rate limit with Retry-After; model calls stop once the daily budget is spent; good answer returns validated lines; prose reply falls back with a clear message; hallucinated model id or empty list is rejected; upstream 500 and timeout map to a fallback; store failure fails closed; prompt lists every catalog id and wraps visitor text as data; AI output maps to form fields with inferred values marked.

## `tests/intake-providers.test.ts`: LLM provider adapters (5 tests)
Gemini request puts the key in a header, never the URL, and asks for JSON; text and error extraction for both providers (thought parts ignored); full intake flow against a mocked Gemini reply; a 429 free-quota error falls back cleanly and logs the cause without leaking the key; a blocked or empty answer is a failure, not a crash.

## `tests/reports.test.ts`: saving, sharing and lead capture (14 tests)
Report ids are valid, unique and unguessable, and path-like ids are rejected; bad emails and unknown models fail validation, and emails are normalised; a report can be created with no contact details; the server recomputes savings and ignores any figure the client sends; a lead is stored in its own table, never inside the report row, and the email contains the report link; a failing email provider still saves the report and says so; the daily email cap skips sending but keeps saving the lead; per-IP rate limiting returns a retry time; honeypot submissions store nothing; missing or failing storage degrades gracefully; the public query selects only public columns; the service key never reaches the browser or the email, and is sent in the right header for legacy and new-style Supabase keys; email HTML escapes user text and an efficient setup gets honest wording.

## `tests/landing-copy.test.ts`: landing copy cannot drift (2 tests)
Every FAQ question and answer shown on the site appears word for word in LANDING_COPY.md (including "Is my data stored?" and "How accurate is this?"); the headline stays within 10 words, the subheadline within 25, and the social proof is labelled as mocked.

## `tests/prompts-doc.test.ts`: docs cannot drift (1 test)
PROMPTS.md must contain the exact system prompt used in code.

## Run one file
`npx vitest run tests/engine.test.ts`
