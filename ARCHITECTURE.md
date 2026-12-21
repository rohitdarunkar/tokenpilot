# Architecture

## System diagram

```mermaid
flowchart LR
  V[Visitor browser] -->|plain-English text, max 2,000 chars| API[POST /api/intake]
  API --> G{Guards: length, per-IP rate limit, daily spend cap}
  G <-->|atomic counters| R[(Upstash Redis)]
  G -->|allowed| LLM[Gemini free tier, or Anthropic by config]
  LLM -->|JSON text| P[Zod validation]
  P -->|valid lines + inferredFields| V
  P -->|any failure| F[Typed failure: manual form]
  F --> V
  V -->|reviewed workload| LS[(localStorage)]
  LS --> E[Deterministic cost engine]
  E --> RES[Results page]
  RES -->|share link or email| API2[POST /api/reports]
  API2 --> G2{Honeypot, per-IP limits, email cap}
  G2 -->|validated inputs only| E2[Server recomputes the report]
  E2 --> DB[(Supabase: reports and leads)]
  E2 -.->|if email given| MAIL[Resend]
  DB --> PUB["/r/[id] public page + Open Graph image"]
  PUB -->|Analyse my workload| V
```

## Data flow: plain English to final report
1. The visitor types a description (at most 2,000 characters) or fills the form by hand. Form state persists in `localStorage`.
2. `POST /api/intake` checks length, applies per-IP limits, and reserves the worst-case cost of the call against a shared daily budget before calling the model.
3. The model returns JSON text. `parseIntakeResponse` strips code fences and validates it with Zod. The model id must be a catalog id and shares must lie between 0 and 1.
4. On success the form is filled, every estimated field is badged "AI estimate", and nothing is calculated. The visitor edits or undoes, then continues.
5. The engine (`src/lib/engine/engine.ts`) runs on the reviewed values. No LLM is involved. It applies five levers in order (downgrade, routing, batch, caching, committed discount), each on the spend left by the previous one, so savings cannot be counted twice.
6. The results page shows headline numbers, a verdict, a lever chart, a per-workload breakdown and the top three options per workload.
7. Sharing posts only validated engine inputs (no labels, no savings figures) to `POST /api/reports`. The server recomputes the report, stores a snapshot, optionally stores the lead in a separate table, and emails the link.
8. `/r/[id]` renders the snapshot and generates a 1200×630 Open Graph image from the same data.

## Why this stack
- **Next.js with TypeScript on Vercel.** One repository covers pages, API routes and the Open Graph image route, and server code keeps keys out of the client bundle. React suits the editable form and chart. A plain SPA would not give the shared report page server-rendered metadata for link previews, which the growth loop depends on.
- **A pure TypeScript engine with no I/O.** It is unit-testable (66 tests), reused on the server for shared reports, and cannot be corrupted by a prompt.
- **Zod everywhere data crosses a boundary:** form input, LLM output and the sharing request.
- **Upstash Redis over REST.** Atomic counters for rate limits and the spend cap, shared across serverless instances, with no connection pooling problems.
- **Supabase (Postgres) through its REST API with no client library.** Fewer dependencies, easy to test with an injected `fetch`. Row Level Security is on with no policies, so the public key can read nothing.
- **Resend** for the transactional email, with a daily cap.
- **Recharts**, lazy-loaded, with a server-rendered table for screen readers.

## How LLM cost and latency are bounded
- **One LLM call per intake and none anywhere else.** Cost, levers and recommendations are deterministic.
- **Free by default.** The intake runs on Gemini's free tier. A free-tier key on a project without billing cannot incur charges. The provider is pluggable, so a paid model is one environment variable away.
- **Hard output and time limits:** an output token allowance per provider, a 15-second server timeout and a 20-second client timeout.
- **Input cap:** 2,000 characters, enforced in the browser, in the handler, and by a raw body limit before JSON parsing.
- **Per-IP limits:** 5 calls a minute and 30 a day on the LLM endpoint. The report endpoint allows 10 reports an hour, 5 leads an hour and 40 reports a day.
- **Daily spend cap:** before each call, a worst-case cost (2 characters per token in, the full output allowance out, at deliberately paid-tier prices) is added to a shared daily counter. If it would pass the budget, the reservation is released and the call is refused. The budget defaults to $2 and is clamped to $4.50 in code, so a misconfigured variable cannot allow $5 a day.
- **What happens when the cap is hit:** the endpoint returns 503 `daily_cap`, the page shows "Today's free AI capacity is used up", and the manual form keeps working. The counter resets with the UTC day.
- **Fail closed:** no API key, no durable counter in production, or a counter error all disable the AI instead of opening the gate.
- **Email cap:** a daily limit on sends; beyond it the report and lead are still saved and the visitor gets the link on screen.
- **Known gap:** rate limiting keys on `x-forwarded-for`, which the platform sets on Vercel but could be spoofed elsewhere. The daily budget, not the per-IP limit, is the real safety net.

## Saving and sharing: privacy design
- Email, company, role and spend band go in a `leads` table. The public page selects only `id, created_at, price_date, report`, and a test pins that list.
- Labels the visitor types never leave the browser.
- Shared reports are immutable snapshots stamped with the price date, so a link never changes under people. Public pages are `noindex`.
- The server never trusts the client's figures; it recomputes everything.

## What I would change for 10,000 reports a day
- Cache computed reports by a hash of the workload and serve shared pages statically with revalidation.
- Move rate limiting to the edge (Vercel Firewall or Cloudflare) so abusive traffic never reaches a function.
- Replace the single global budget with per-IP and per-day budgets, and queue emails with retries and bounce handling.
- Generate each Open Graph image once and cache it on a CDN.
- Store prices and quality tiers in the database with versions, so a price change can re-run saved reports and email people whose savings changed.
- At that volume the LLM spend is the main cost, so I would measure intake success rate and consider a cheaper model or a guided form for the most common workload shapes.
