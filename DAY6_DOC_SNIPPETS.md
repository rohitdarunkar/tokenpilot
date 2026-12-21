# Day 6 notes: paste into your own files, then delete this file

## BUILD_LOG.md (add this entry; fill in the TODOs with your real numbers)

## Day 6 — TODO (YYYY-MM-DD)
**Hours worked:** TODO
**Shipped today:** Measured Lighthouse on the production build and fixed what it found: text contrast (muted greys, greens and indigo darkened to meet 4.5:1), a skipped heading level in the hero, and the chart library moved out of the initial bundle (the public report page went from 85 to 91-94 on Performance, with the chart data still available to screen readers as a table rendered on the server). Added an FAQ section to the landing page, driven from one source file that a test compares against LANDING_COPY.md. Wrote README with screenshots and five trade-offs, GTM, UNIT_ECONOMICS, METRICS, LANDING_COPY, and drafts of RETRO and CUSTOMER_CONVERSATIONS. Added `npm run check:submission`, a script that checks the brief's hard requirements.
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO (for example: final checks, demo video, submit)

## Before you submit (do these in order)

1. **Re-run Lighthouse on the live URL** in an Incognito window, mobile mode. Needed: Performance 85+, Accessibility 90+, Best Practices 90+. Send me the numbers if anything is below.
2. **Verify prices.** Open each official link in `PRICING_SOURCES.md` and fix anything marked VERIFY. Gemini 3.8 Flash changes price on 2027-01-01.
3. **Do the three real conversations** (see `docs/INTERVIEW_GUIDE.md`) and fill in `CUSTOMER_CONVERSATIONS.md`. Make one visible product change per conversation and commit it.
4. **Run the five intake test inputs** on the live site and record the results in `PROMPTS.md`.
5. **Write RETRO answers 3 and 5**, and rewrite 1, 2 and 4 in your own words.
6. **Record the demo video** (about 2 minutes, Loom or OBS): landing, describe a workload in plain English, review the AI-marked fields, results page, share link, open the shared page in a private window, paste the link in a chat to show the preview card. Paste the link into the README.
7. **Fill BUILD_LOG.md** with honest hours for all 6 days. A day off is fine: write "Hours worked: 0" and one line why.
8. **Run `npm run check:submission`** and fix every FAIL it prints.
9. Confirm the latest commit on GitHub shows a **green check** in the Actions tab, and the Vercel deployment is **Ready**.
10. Submit the Google Form with: repo URL, live URL, and (the form will ask) the required files are all at the repo root.
