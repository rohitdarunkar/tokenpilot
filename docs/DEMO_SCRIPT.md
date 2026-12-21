# Demo video script (about 5 minutes)

Say it in your own words. The lines in quotes are a guide, not a text to read. Replace every **[YOUR ...]** with something that is really true for you.

## Before you record (10 minutes)
1. Use a fresh **Incognito window** at 100% to 110% zoom, 1080p, bookmarks bar hidden.
2. Clear saved form state: F12, Application tab, "Clear site data", so the analyzer starts at its default.
3. Open these tabs in order, so you can switch without searching: the live app, a **private** window ready for the shared link, your GitHub repo, your Supabase Table Editor (`reports` and `leads`), your email inbox.
4. **Never show** your Vercel environment variables page, Supabase API settings, or any key. If a screen could show a key, do not open it.
5. Have the example text ready to paste:
   *We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.*
6. Tools: Loom (easiest), or OBS and upload to YouTube as Unlisted. Paste the link into the README.

## The script

### 0:00 to 0:25: Who it is for and why
**Show:** the landing page.
**Say:** "This is TokenPilot, a free tool for the engineer who has just been asked to look at the company's AI bill. Most teams pick one model at launch and never revisit it. TokenPilot tells you what you spend, which cheaper models would still meet your quality bar, and which pricing levers you are missing. It is also a lead-generation tool for Meterline, which sells discounted LLM capacity."

### 0:25 to 0:50: Honest positioning
**Show:** scroll to the FAQ, open "What is the catch?" and "Is my data stored?".
**Say:** "I wrote the FAQ honestly. It says who is behind the tool, that the plain-English box sends text to Google's free Gemini tier, and that real bills can differ. Trust is the product here, so I tell people what the tool does not know."

### 0:50 to 1:50: Plain-English intake (the AI feature)
**Show:** click Analyze, paste the example text, click "Fill the form for me".
**Say:** "Token counts are the hardest thing to fill in, so the visitor can describe the workload in words. An LLM turns that into structured JSON. I validate that against a schema in code, and nothing is calculated yet."
**Show:** the amber "AI estimate" badges. Edit one value and show its badge disappear. Click Undo, then fill it again.
**Say:** "Every value the model guessed is marked, and the visitor reviews and edits before anything is calculated. For the nightly job I made a decision: a nightly job with a per-run volume runs 30 times a month, so 200k tickets becomes about six million requests. That is a literal reading, it is flagged as inferred, and the visitor can change it. **[Mention one real thing you learned while testing the prompt, from PROMPTS.md.]**"
**Say:** "If the AI is off, times out, hits a limit, or returns invalid data, the visitor gets a clear message and the manual form still works. I can show that: **[optional: show the fallback by clicking the button 6 times quickly to trigger the rate limit message]**."

### 1:50 to 3:00: The results and the cost engine
**Show:** click Continue to analysis. Point at the three headline numbers.
**Say:** "The cost engine has no AI in it. The same inputs always give the same answer, and a prompt can never change the math."
**Show:** the lever chart and the numbered list.
**Say:** "There are five levers, applied in a fixed order: downgrade, routing, batch, caching, then Meterline's flat 20% discount. Each lever is priced on the spend left by the previous one, so nothing is counted twice. Caching a model you have just replaced would be fake savings. I have a test that proves the lever savings add up exactly to the total."
**Show:** a workload card and its top-three table.
**Say:** "Each workload shows the current model, the recommendation, a one-sentence reason, and the top three options with price, quality tier and the trade-off. Quality tiers are in MODEL_TIERS.md, each with a benchmark or provider doc, and I mark where I used judgment. Models with no benchmark are treated conservatively. My first version recommended unbenchmarked models and showed a 99% saving, which nobody would believe, so I changed it."
**Show:** the amber warning on very large savings.
**Say:** "When savings are huge, the report says to test on your own prompts first."

### 3:00 to 3:25: Honesty when there is nothing to save
**Show:** go back, enter a tiny workload on the smallest model for classification, continue.
**Say:** "When a setup is already efficient, the page says so and offers a price-drop alert instead of inventing savings. Above $1,000 a month it surfaces Meterline prominently, which is the lead-generation side."

### 3:25 to 4:10: Share and capture
**Show:** click Create share link. Open the link in the private window. Point at the Analyse my workload button.
**Say:** "Every report gets an unguessable public link. The public page shows models, volumes and savings, never an email or company name, and never the labels the visitor typed. It shows the numbers as they were, with the price date, so a screenshot always matches the page."
**Show:** paste the link into a chat or a card validator to show the preview card with the savings figure.
**Say:** "The link has a generated preview image with the savings figure and Twitter card tags. That is the growth loop: someone shares a number, and everyone who sees it is one click from analysing their own stack."
**Show:** fill the email form with your own address and submit. Show the email arriving, then Supabase: the lead in `leads`, the report in `reports` with no contact data.
**Say:** "The server recomputes every figure itself, so the browser cannot fake a savings number. The email goes in a separate table from the public report."

### 4:10 to 4:40: Cost safety and engineering
**Show:** the GitHub repo: the green check, Actions tab, the README, ARCHITECTURE.md diagram.
**Say:** "Cost safety was a hard requirement: nobody should be able to cost me more than $5 a day. The intake uses a free Gemini key, there are per-IP rate limits, a maximum input length, and a daily spend cap that is clamped under $5 in code. Before every call I reserve a worst-case cost against a shared counter, and if it would pass the cap the call is refused. In production, if the shared counter is missing, the AI switches itself off rather than skipping the cap. There are 67 automated tests, and CI runs lint, type-check and tests on every push."

### 4:40 to 5:05: The business side
**Say:** "Who is it for? A founding or senior backend engineer at a seed to Series A company whose AI bill has just passed a few thousand dollars a month. In the GTM plan I get the first 100 users from a data-led Show HN post, three teardown posts that each end in a shareable report, and answers in communities, plus one channel only Meterline has: prefilling a report from a prospect's real usage in its gateway. The unit economics: a customer routing $8,000 a month is worth about $21,000 in gross profit over two years, which allows about $7,000 to acquire them. I talked to three people who pay for LLM APIs. **[YOUR most surprising quote and the exact change you made because of it. Use real words.]**"

### 5:05 to 5:25: What I would do next, and what is limited
**Say:** "Limits I know about: prices were checked on a specific date and change often; quality tiers are judgment calls backed by benchmarks; Resend only delivers to my own address until a domain is verified; and the free AI tier has unpublished limits, which is why the manual form is always there. Next I would add the usage-CSV import, so reports are exact instead of estimated."

## Likely interview questions (prepare one-sentence answers)
- **Why is the order downgrade, routing, batch, caching, committed?** Each lever changes the model or traffic that later levers are priced on. Applying them in sequence on the remaining spend prevents double-counting.
- **Why no AI in the math?** Trust and repeatability. An engineer who manages an LLM budget must be able to audit every number.
- **How do you stop someone running up the bill?** Free-tier key, per-IP limits, a 2,000-character input cap, a worst-case cost reservation against a shared daily counter clamped under $5, and a fail-closed default.
- **What is the weakest part?** Quality tiers. They rest on public benchmarks plus judgment, and I say so in the report and in MODEL_TIERS.md.
- **What did the customer conversations change?** **[Your real answer.]**
- **Why Together instead of Groq?** Groq's Llama pricing was unclear when I built it; Together's was public and its batch docs let me check which models get a discount.
- **What did you get wrong and fix?** I assumed a 50% batch discount on three Together models, and only one has it; and my first tiers recommended unbenchmarked models. Both are corrected and documented.
- **How did you use AI tools?** Claude for scaffolding, the engine, tests, docs and debugging; I ran and read everything, verified prices and tiers against sources, and wrote the conversations, hours and self-rating myself.
