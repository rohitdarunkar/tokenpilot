# Architecture

> Draft covering what is built through Day 4. Items marked **planned** are scheduled for Day 5 and must be updated before submission.

## System diagram

```mermaid
flowchart LR
  V[Visitor browser] -->|plain-English text| API[POST /api/intake]
  API --> G{Guards}
  G -->|length, per-IP rate limit, daily budget| R[(Upstash Redis counters)]
  G -->|allowed| LLM[Claude Haiku via Messages API]
  LLM -->|JSON text| P[Zod validation]
  P -->|valid lines + inferredFields| V
  P -->|any failure| F[Typed failure -> manual form]
  F --> V
  V -->|reviewed workload| LS[(localStorage)]
  LS --> E[Deterministic cost engine in the browser]
  E --> RES[Results page]
  RES -.->|planned: email + save| DB[(Supabase)]
  DB -.->|planned: public report URL + OG image| SHARE[Shared report]
```

## Data flow: plain English to report
1. The visitor types a description (at most 2,000 characters) or fills the form by hand. Form state persists in `localStorage`.
2. `POST /api/intake` checks length, applies the per-IP rate limit, and reserves the worst-case cost of the call against a daily budget. Only then does it call the model.
3. The model returns JSON text. `parseIntakeResponse` strips code fences and validates it with Zod. The model id must be one of the catalog ids, and shares must be between 0 and 1.
4. On success the form is filled, every estimated field is badged "AI estimate", and nothing is calculated. The visitor edits or undoes, then continues.
5. The cost engine (`src/lib/engine/engine.ts`) runs in the browser on the reviewed values. No LLM is involved. It applies five levers in order (downgrade, routing, batch, caching, committed discount), each on the spend left by the previous one, so savings cannot be double-counted.
6. The results page renders headline numbers, a verdict, a lever chart and per-workload comparisons.

## Why this stack
- **Next.js with TypeScript on Vercel:** one repository for the pages, the API route and, later, the Open Graph image route; server code keeps the API key out of the client bundle. React suits the editable, stateful form and chart. I would not use a plain SPA, because the shared report page needs server-rendered metadata for link previews.
- **Pure TypeScript engine with no I/O:** easy to unit test (45 tests), reusable on the server for shared reports, and impossible for a prompt to corrupt.
- **Zod:** one schema validates form input, LLM output and, later, stored reports.
- **Upstash Redis (REST):** cheap atomic counters for rate limits and the spend cap across serverless instances, with no connection pooling problems.
- **Supabase (planned):** Postgres for leads and saved reports with row-level security.
- **Recharts:** accessible-enough charting with a screen-reader table alongside it.

## How LLM cost and latency are bounded
- **One LLM call per intake, and none anywhere else.** Cost, levers and recommendations are deterministic.
- **Small model, hard output cap:** `claude-haiku-5-5`, `max_tokens` 1,500, 15-second server timeout, 20-second client timeout.
- **Input cap:** 2,000 characters, enforced on the client, in the handler, and by a raw body limit before JSON parsing.
- **Per-IP limits:** 5 calls a minute and 30 a day.
- **Daily spend cap:** before each call, worst-case cost (2 characters per token in, the full output allowance out, at deliberately high prices) is added to a shared daily counter. If it would pass the budget, the reservation is released and the call is refused. The budget defaults to $2 and is clamped to $4.50 in code, so even a misconfigured environment variable cannot allow $5 a day.
- **What happens at the cap:** the endpoint returns 503 `daily_cap` and the UI shows "Today's free AI capacity is used up" with the manual form still working. The counter resets with the UTC day.
- **Fail closed:** no API key, no durable store in production, or a store error all disable AI intake instead of opening the gate.
- **Known gap:** rate limiting keys on `x-forwarded-for`. Behind Vercel this is set by the platform; elsewhere it can be spoofed, which is why the daily budget, not the per-IP limit, is the real safety net.

## What I would change for 10,000 reports a day
- Move the engine call to the server for saved reports, cache computed reports by a hash of the workload, and serve shared pages statically with revalidation.
- Put the rate limit at the edge (Vercel Firewall or Cloudflare) so abusive traffic never reaches a function.
- Replace the single global budget with per-IP and per-day budgets, and add a queue for email sending with retries.
- Generate Open Graph images once per report and cache them on a CDN instead of rendering per request.
- Store pricing and tiers in the database with versions, so a price change can re-run saved reports and trigger alerts.
- At that volume the LLM spend, not hosting, is the main cost, so I would measure intake success rate and consider a cheaper model or a constrained form wizard for the most common workload shapes.
