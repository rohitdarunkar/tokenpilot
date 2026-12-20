# Retro

> **Draft built from what actually happened in this project. Rewrite every answer in your own words, and correct anything that does not match your memory. Questions 3 and 5 are yours to fill in; nothing in them is pre-written, because they must come from your own testing and judgment.**

## 1. The hardest bug I hit, and how I found it

On the live site, clicking "Fill the form for me" showed "The AI service returned an error", and I could not tell why. I suspected my environment variables first: the Upstash counters, then the API key, then a stale deployment. The earlier message "AI intake is switched off" had been the safe default without Upstash, so I set that up and redeployed, but the error stayed. The browser console only showed a status code, and the server code hid the real reason behind one friendly message.

The fix was to stop guessing and make the failure visible. I added server-side logging of the upstream status and error type, with a test proving the log never contains the API key or the visitor's text, and pushed it. Reading the Vercel logs, I found a 400 from the provider saying the credit balance was too low. The key, the code and the deployment were all fine; my Anthropic account simply had no funds.

I did not have money to add, so I added a small provider adapter and switched the default to Google's free Gemini tier. The lesson I took away was that a friendly user-facing error needs a precise internal one next to it. The first version of my handler was safe but blind, and most of the time lost was spent guessing at causes that one log line would have ruled out in minutes.

## 2. A decision I reversed during the week, and what changed my mind

I first built the AI intake on a paid Anthropic model, with Claude Haiku as the default, and planned to add credit to the account. When the call failed on the credit balance, I reversed that and made the provider pluggable, with a free Gemini key as the default and Anthropic kept as an option behind an environment variable.

What changed my mind was practical: I could not pay, and a free tier was enough for an intake that runs once per visitor and returns a small JSON object. The change also turned out to be a better design. The provider differences now live in one small file with its own tests, the spend cap still assumes paid prices so it would hold if billing were ever switched on, and the product no longer depends on one vendor's account.

I made a second, smaller reversal on quality tiers. At first every mid-tier model counted as "strong" for chat. When I looked at the first results page, a support bot was shown saving 99%, which I did not believe, and neither would an engineer who manages a budget. I changed the rule so that models without benchmark evidence are treated as tier 3 for quality-sensitive work. Some savings are now hidden, but every recommendation can point at a source.

## 3. How my intake prompt evolved

TODO: this answer must be yours. Run the five inputs listed in `PROMPTS.md` against the live endpoint. Find one input that broke an early version of the prompt (for example, one that returned prose, a made-up model name, or a number that was clearly wrong). Show the input, show what went wrong, show the change you made to the prompt or the validation, and show the result afterwards. Keep it between 150 and 400 words. One decision you will certainly be asked about is the "nightly job means 30 runs a month" rule; say which reading you kept and why.

## 4. How I used AI coding tools

I used Claude in a chat interface for most of the project, with the hiring team's permission: scaffolding, the cost engine, tests, the intake and sharing code, the documentation drafts, and debugging from screenshots and logs. I ran every command myself, committed in small pieces, and read the results.

I did not trust it with anything a reviewer would treat as evidence. Prices came from secondary summary pages, so several are marked VERIFY and I must check them against the official pricing pages. Quality tiers are judgment calls, and the file says where. The three customer conversations, the build log hours and my self-rating have to be mine, and the assistant said so rather than writing them.

One time it was wrong and I caught it: after applying the Day 2 zip, `npm run typecheck` failed on a test file I had never touched. The assistant had assumed the zip would remove an obsolete test file, but a zip can only add files, so the old file kept importing functions that no longer existed. I noticed from the red errors in my terminal, reported them, and the fix was to delete the file with `git rm`. It also caught itself at least once: a production build rejected a setting that lint and all the tests had accepted, which is why I rely on the build and on CI rather than on the assistant's word.

## 5. Self-rating (1 to 10)

TODO: these must be your own honest numbers, each with one sentence of reasoning.
- Discipline: TODO/10, because TODO
- Code quality: TODO/10, because TODO
- Design sense: TODO/10, because TODO
- Problem-solving: TODO/10, because TODO
- Product thinking: TODO/10, because TODO

Tip: the brief says honest entries score higher than padded ones. If you missed a day, say so.
