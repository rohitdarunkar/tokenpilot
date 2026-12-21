# Retro

## 1. The hardest bug I hit, and how I found it

On the live site, clicking "Fill the form for me" showed "The AI service returned an error", and I could not tell why. I suspected my environment variables first: the Upstash counters, then the API key, then a stale deployment. The earlier message "AI intake is switched off" had been the safe default without Upstash, so I set that up and redeployed, but the error stayed. The browser console only showed a status code, and the server code hid the real reason behind one friendly message.

The fix was to stop guessing and make the failure visible. I added server-side logging of the upstream status and error type, with a test proving the log never contains the API key or the visitor's text, and pushed it. Reading the Vercel logs, I found a 400 from the provider saying the credit balance was too low. The key, the code and the deployment were all fine; my Anthropic account simply had no funds.

I did not have money to add, so I added a small provider adapter and switched the default to Google's free Gemini tier. The lesson I took away was that a friendly user-facing error needs a precise internal one next to it. The first version of my handler was safe but blind, and most of the time lost was spent guessing at causes that one log line would have ruled out in minutes.

## 2. A decision I reversed during the week, and what changed my mind

I first built the AI intake on a paid Anthropic model, with Claude Haiku as the default, and planned to add credit to the account. When the call failed on the credit balance, I reversed that and made the provider pluggable, with a free Gemini key as the default and Anthropic kept as an option behind an environment variable.

What changed my mind was practical: I could not pay, and a free tier was enough for an intake that runs once per visitor and returns a small JSON object. The change also turned out to be a better design. The provider differences now live in one small file with its own tests, the spend cap still assumes paid prices so it would hold if billing were ever switched on, and the product no longer depends on one vendor's account.

I made a second, smaller reversal on quality tiers. At first every mid-tier model counted as "strong" for chat. When I looked at the first results page, a support bot was shown saving 99%, which I did not believe, and neither would an engineer who manages a budget. I changed the rule so that models without benchmark evidence are treated as tier 3 for quality-sensitive work. Some savings are now hidden, but every recommendation can point at a source.



## 3. How my intake prompt evolved

One input that made me think more carefully about the prompt was: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

The tricky part was understanding the volume of the nightly job. Does 200k mean tickets processed every night, or 200k tickets in total per month? Treating these as the same thing would produce very different cost estimates.

I decided to interpret a nightly job with a per-run volume as running 30 times per month. That means 200k tickets per night becomes approximately 6 million requests per month. I also made sure inferred values are included in `inferredFields`, so the application can mark them as AI estimates instead of presenting them as confirmed information.

I refined the prompt to explicitly explain how daily and nightly workloads should be interpreted, how older model names should map to the current model catalogue, and which token counts should be estimated when the user doesn't provide them.

Another important change was making the model return structured JSON instead of a natural-language explanation. I added Zod validation so that an unknown model ID, invalid number or incorrect response structure cannot silently enter the cost engine.

I kept the nightly interpretation because underestimating recurring workloads could make the savings report misleading. The user still gets the opportunity to review and correct inferred values before calculating costs.
## 4. How I used AI coding tools

I used Claude in a chat interface for the project: scaffolding, the cost engine, tests, the intake and sharing code, the documentation drafts, and debugging from screenshots and logs. I ran every command myself, committed in small pieces, and read the results.

I did not trust it with anything a reviewer would treat as evidence. Prices came from secondary summary pages, so several are marked VERIFY and I must check them against the official pricing pages. Quality tiers are judgment calls, and the file says where. The three customer conversations, the build log hours and my self-rating have to be mine, and the assistant said so rather than writing them.

One time it was wrong and I caught it: after applying the Day 2 zip, `npm run typecheck` failed on a test file I had never touched. The assistant had assumed the zip would remove an obsolete test file, but a zip can only add files, so the old file kept importing functions that no longer existed. I noticed from the red errors in my terminal, reported them, and the fix was to delete the file with `git rm`. It also caught itself at least once: a production build rejected a setting that lint and all the tests had accepted, which is why I rely on the build and on CI rather than on the assistant's word.



## 5. Self-rating (1 to 10)

- **Discipline: 7/10** — I maintained the project across the six-day development period and kept working through deployment and integration issues, although my documentation and final submission checks took longer than expected.

- **Code quality: 8/10** — I used TypeScript, separated the cost engine from the AI intake, added schema validation and automated tests, and used GitHub Actions to catch issues before submission. There are still improvements I would make with more time.

- **Design sense: 8/10** — I focused on making the application understandable to someone who might not know much about LLM pricing. I paid particular attention to the results page, savings breakdown and the fallback experience.

- **Problem-solving: 8/10** — I had to investigate several problems during development, particularly the Anthropic credit error, the AI provider configuration and the obsolete test file that caused type-checking failures. I worked through these instead of simply removing the failing functionality.

- **Product thinking: 8/10** — I considered the application beyond its cost calculator. I included shareable reports, email capture, different calls to action depending on potential savings and a clear explanation of where the recommendations come from.

Tip: the brief says honest entries score higher than padded ones. If you missed a day, say so.
