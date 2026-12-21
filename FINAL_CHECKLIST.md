# Final checklist (do not commit this file)

## 0. Set up the checker (it failed in your screenshot because this was missing)
```
npm pkg set scripts.check:submission="node scripts/check-submission.mjs"
```

## 1. Apply the final zip
Copy these into your repo, replacing existing files: `src/lib/data/models.ts`, `PRICING_SOURCES.md`, `ARCHITECTURE.md`. Copy `BUILD_LOG.draft.md` over `BUILD_LOG.md`, but first keep any real hours you already wrote.

## 2. Clean the repo
```
git rm AGENTS.md
del DAY5_DOC_SNIPPETS.md
del DAY6_DOC_SNIPPETS.md
```
Everything those snippet files contained is now in the final files.

## 3. Two one-line edits
- README, "Known limitations": replace the first bullet with: `Prices were checked on 2026-12-15, with corrections on 2026-12-20 listed in PRICING_SOURCES.md. Gemini 3.8 Flash doubles in price on 2027-01-01.`
- PROMPTS.md, "Where it runs": replace the first sentence with: `POST /api/intake (src/app/api/intake/route.ts) calls Google's Gemini API (default gemini-3.8-flash, free tier) or Anthropic (set INTAKE_PROVIDER=anthropic), with a 15-second timeout. The model returns JSON, which parseIntakeResponse validates with Zod.`

## 4. Prove the live site works (the part I cannot see)
Supabase and Resend must be configured in Vercel (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY), then redeploy. Then, on the live URL:
1. Run an analysis with the AI box. Expect two workloads with AI-estimate badges.
2. Click Create share link. Open the link in a private window: no email, company or label anywhere.
3. Paste the link into WhatsApp or Slack and check the preview card.
4. Submit the email form with your own Resend account address. Expect an email with a working link.
5. In Supabase Table Editor, check `reports` and `leads`. The lead has your email; the report has no contact details.
6. Write down what really happened. These notes go into PROMPTS.md and RETRO.

## 5. Lighthouse on the live URL
Incognito window, F12, Lighthouse, Mobile. Needed: Performance 85+, Accessibility 90+, Best Practices 90+.

## 6. The three things only you can do
- **Three real customer conversations** in CUSTOMER_CONVERSATIONS.md (see docs/INTERVIEW_GUIDE.md). Each must change something visible in the product.
- **RETRO.md answers 3 and 5**, and rewrite 1, 2 and 4 in your own words.
- **A 2-minute demo video**: landing, plain-English intake, review of AI-marked fields, results, share link, shared page in a private window, preview card. Put the link in the README.

## 7. Verify and submit
```
npm run lint && npm run typecheck && npm test
npm run check:submission
```
Fix every FAIL. Then push, and check: GitHub Actions green on the latest commit, Vercel deployment Ready.

**Commit days:** the brief needs commits on 5 distinct calendar days in the window. Your history is likely 4 so far (Dec 15, 18, 19, 20). Make a genuine commit on another day, for example the real changes from your customer conversations, and never backdate.

Submit the Google Form with: the repo URL https://github.com/rohitdarunkar/tokenpilot and the live URL https://tokenpilot-six.vercel.app/
