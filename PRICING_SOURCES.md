# Pricing sources

All prices are USD per 1M tokens, standard short-context rates, checked 2026-12-15. The engine reads them from `src/lib/data/models.ts`. Corrections made on 2026-12-20 after cross-checking each unconfirmed item are listed under each provider. Prices were read from the providers' own documentation links where reachable and cross-checked against several independent summaries where not; a reviewer should still spot-check the official pages.

## OpenAI
- GPT-6.3 Astra: input $8 / output $40, cached input $0.40, 30-min cache write $10, Batch 50% off: https://developers.openai.com/api/docs/pricing: checked 2026-12-15
- GPT-6.2 Sol: $2 / $10, cached $0.10, write $2.50, Batch 50%: same URL: checked 2026-12-15
- GPT-6 Luna: $0.10 / $0.50, cached $0.01, 30-minute cache write $0.125 (1.25× input; OpenAI's model docs state the 1.25× rule for GPT-5.6 and later), Batch $0.05 / $0.25: same URL: checked 2026-12-20 (cache write corrected from 'no surcharge')
- Above 272K input tokens, input doubles and output is 1.5x (not modelled).

## Anthropic
- Claude Fable 5.2: $8 / $40, 5m cache write $10, cache hit $0.20, Batch 50%: https://platform.claude.com/docs/en/about-claude/pricing: checked 2026-12-15
- Claude Opus 5.5: $4 / $20, write $5, hit $0.20: same URL: checked 2026-12-15
- Claude Sonnet 5.5: $2 / $10, write $2.50, hit $0.10: same URL: checked 2026-12-15
- Claude Haiku 5.5 (prompts up to 100K): $0.10 / $0.50, write $0.125, hit $0.01: same URL: checked 2026-12-15
- Cache and Batch multipliers stack: https://platform.claude.com/docs/en/build-with-claude/prompt-caching

## Google
- Gemini 4 Carbon: $4 / $20 from 2026-12-01, cached $0.20 (implicit), Batch 50%: https://ai.google.dev/gemini-api/docs/pricing: checked 2026-12-15
- Gemini 3.8 Flash: $0.75 / $3.75 through 2026-12-31, doubles 2027-01-01; cached $0.075: same URL: checked 2026-12-15
- Gemini 3.1 Flash-Lite: $0.25 / $1.50, cached $0.025: same URL: checked 2026-12-15

## Mistral
- Mistral Large 4: $0.70 / $2.10, cached $0.07: https://docs.mistral.ai/inference/pricing: checked 2026-12-15
- Mistral Small 4: $0.15 / $0.60, cached $0.015: same URL: checked 2026-12-15
- Ministral 3 3B: $0.10 / $0.10, cached $0.01: same URL: checked 2026-12-15
- Batch halves price (per Mistral pricing FAQ).

## DeepSeek
- DeepSeek V4 Pro (peak rate): $1.32 / $3.96, cache hit $0.044: https://api-docs.deepseek.com/quick_start/pricing (URL confirmed: Vercel's model page links to it as the provider pricing source): checked 2026-12-20
- DeepSeek V4.1 Flash (peak): $0.30 / $1.20, cache hit $0.006, API model id `deepseek-flash`: same: checked 2026-12-20
- Off-peak is half of peak. No batch API found. No mid-tier model exists.

## Open-weight on Together AI
- Muse Spark Open 816B: $1.25 / $4.25, cached $0.15: https://www.together.ai/pricing: checked 2026-12-15
- Llama 3.3 70B Instruct Turbo: $1.04 / $1.04, no cache price: https://docs.together.ai/docs/serverless: checked 2026-12-15
- Llama 3 8B Instruct Lite: $0.14 / $0.14: https://www.together.ai/pricing: checked 2026-12-15
- **Batch (corrected 2026-12-20):** per https://docs.together.ai/docs/inference/batch/overview only `meta-llama/Llama-3.3-70B-Instruct-Turbo` (and a Whisper audio model) run at 50% off in batch; models not listed run at standard rates. The engine therefore applies the 50% batch discount only to Llama 3.3 70B Turbo, and none to Muse Spark Open or Llama 3 8B Lite. My first version assumed 50% for all three.
- Groq was not used: its Llama pricing was reported as moved to enterprise quotes, so no stable public price.
