# Model quality tiers

Tiers: **1** frontier, **2** strong, **3** capable for simple work, **4** not recommended.
Quality requirement → highest tier allowed: *must stay frontier* → 1, *good enough is fine* → 2, *cheapest that works* → 3.
Code: `src/lib/data/tiers.ts`. Snapshot date: 2026-12-15.

Tiers come from two layers: a class default (flagship / mid / small) per task type, then per-model overrides where evidence says the class default is wrong.

## Sources by task type

| Task | Evidence used | Link |
|---|---|---|
| Chat, summarisation, RAG/Q&A | Arena Text leaderboard (snapshot 2026-11-22). Gemini 4 Carbon leads at about 1,527; Claude Opus 5.5 and Fable 5.x sit about 1,504-1,519; Gemini 3.8 Flash about 1,494-1,522; DeepSeek V4 Pro about 1,456-1,474; DeepSeek V4 Flash about 1,419-1,448; an 8B-class model (Granite 4.1 8B) about 1,262-1,350. Ranges are across sub-leaderboards. | https://arena.ai/leaderboard/text |
| Code generation | SWE-bench Verified (bash-only agent) | https://swebench.com/verified, https://llm-stats.com/benchmarks/swe-bench-verified?tab=trends |
| Code generation (caveat) | OpenAI reports Verified is contaminated and recommends SWE-bench Pro | https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/ |
| Code generation (harder test) | SWE-bench Pro, via a secondary summary: Claude Opus 5.5 89.9% and Sonnet 5.5 81.3% are vendor-reported; Scale's board lists Llama 4 Maverick 17B at 5.2% and Codestral 2405 at 1.5%. | https://www.morphllm.com/swe-benchmark |
| Classification/extraction, agentic | Anthropic's model-selection guide: Haiku for classification, extraction and routing; Sonnet for code generation and agentic tool use; Opus for long-running agentic coding; Haiku also listed for subagent tasks. | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model |

## Overrides to the class default

| Model | Override | Why |
|---|---|---|
| DeepSeek V4 Pro | Tier 2 on every task (agentic 3) | Priced like a mid model, but Arena Text puts it roughly 50-70 Elo under #1. It scores very high on SWE-bench Verified (96.4% on a third-party board), but Verified is contaminated, so it stays tier 2 for code. |
| Mistral Large 4 | Chat, summarisation, RAG, code 3; classification 2; agentic 4 | **Judgment.** No benchmark found, so it is not treated as "strong" for quality-sensitive work until evidence exists. |
| Muse Spark Open 816B (Together) | Chat, summarisation, RAG, code 3; classification 2; agentic 4 | **Judgment.** The open-weight release is not directly benchmarked, so the same conservative treatment applies. |
| Mistral Small 4 | Chat, summarisation, RAG 3; code 3; agentic 4 | **Judgment.** No benchmark found, so it is not treated as "strong" until evidence exists. This keeps a "good enough" chat downgrade from landing on an unproven model. |
| Llama 3.3 70B Turbo | Chat/summarisation/RAG 3, code and agentic 4 | A 2024 model. Scale's SWE-bench Pro board lists older Llama entries in single digits. |
| Ministral 3 3B, Llama 3 8B Lite | Chat, summarisation, RAG, code, agentic 4; classification 3 | 8B-class models sit 150+ Elo below the frontier in Arena Text. Fine for cheap classification, not for chat. |
| Claude Sonnet 5.5 | Agentic 2 | Anthropic's guide lists agentic tool use for Sonnet. |
| Claude Haiku 5.5 | Agentic 3 | Anthropic's guide lists subagent tasks for Haiku. |

## Where I used judgment (be honest about these in the interview)
- Class defaults for **summarisation** and **RAG/Q&A** rest on Arena Text results plus judgment; I found no dedicated public benchmark for either.
- **Gemini 3.8 Flash** is within about 30 Elo of #1 on chat, so tier 2 is conservative; "must stay frontier" users could argue for tier 1.
- GPT-6.x placements follow the vendor's own ladder (Astra, Sol, Luna); I did not find independent per-task numbers for them.
- No agentic benchmark has been read yet. Arena publishes an Agent / Tool Use Index; read it before submitting. Until then agentic tiers are conservative on purpose.
- Tier boundaries can be wrong for your data, and the UI should say so: "test on your own prompts before switching".
