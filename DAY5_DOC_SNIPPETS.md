# Day 5 notes: paste these into your own files, then delete this file

## BUILD_LOG.md (add this entry; fill in the TODOs with your real numbers)

## Day 5 — TODO (YYYY-MM-DD)
**Hours worked:** TODO
**Shipped today:** Lead capture, report storage, transactional email and shareable reports. `POST /api/reports` validates the request, recomputes savings on the server (the client never supplies a figure), stores the report and, if an email was given, the lead in a separate table, then sends the report link through Resend. Public pages live at `/r/[id]` with an unguessable 10-character id, a dynamic Open Graph image showing the savings figure, Twitter card tags and `noindex`. Contact details are never selected for the public page; a test pins the selected columns. Protection: honeypot field, per-IP limits (10 reports an hour, 5 leads an hour, 40 reports a day), a daily email cap, a 20 KB body limit and Zod validation. The lead card changes with the verdict: a call request above $1,000 a month in savings, "tell me when prices drop" for an efficient setup, a plain save otherwise. Added `supabase/schema.sql` with Row Level Security on and no policies. 13 new tests (64 total). Browser-tested the full flow against local fakes of Supabase and Resend.
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** Lighthouse and accessibility pass, README with screenshots and video, the entrepreneurial files, final polish.

Assumptions to append: public reports are `noindex` so shared links are not crawled; the stored report is a snapshot, so a shared link never changes when prices change; labels the visitor typed are never sent to the server; Resend without a verified domain only delivers to the account owner, so the live demo email goes to your own address.

## ARCHITECTURE.md (replace the "planned" parts of the diagram and add this section)

### Saving and sharing (built on Day 5)
1. The results page posts only validated engine inputs (no labels) to `POST /api/reports`.
2. The server checks the honeypot and per-IP limits, recomputes the full report with the same engine, and writes a snapshot row to `reports` through Supabase's REST API with the service-role key.
3. If the visitor gave an email, a row goes into `leads`, in a different table from the one the public page reads, and a Resend email carries the link.
4. `/r/[id]` loads only `id, created_at, price_date, report`. Row Level Security is on with no policies, so the public anon key can read nothing.
5. `/r/[id]/opengraph-image` renders a 1200×630 card from the same snapshot, so the preview always matches the page.
Failure behaviour: no storage configured gives a clear message and the analysis still works; an email failure still saves the report; the daily email cap skips sending but keeps the lead.

## README.md, Decisions section (one of the five trade-offs)
Public reports are immutable snapshots: a shared link shows the numbers as they were, stamped with the price date, instead of recalculating when prices change. Trade-off: links go stale, but a screenshot in a tweet always matches the page behind it.
