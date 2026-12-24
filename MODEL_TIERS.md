# Task quality tiers

Each digit is an engineering judgment for a trial, with provider references below. 3 means frontier candidate, 2 general use, 1 simple work. Columns follow the six task types in the form. These are screening assumptions without measured equivalence. Full workload trials should compare task accuracy, safety and latency against current production examples.

Model | Chat | Classification | Summary | Code | RAG | Agent
---|---|---|---|---|---|---
[gpt-6.3-astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra) | 3 | 3 | 3 | 3 | 3 | 3
[gpt-6.1-terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) | 2 | 2 | 2 | 2 | 2 | 2
[gpt-6-luna](https://developers.openai.com/api/docs/models/gpt-6-luna) | 1 | 2 | 1 | 1 | 1 | 1
[Claude Opus 4.6](https://platform.claude.com/docs/en/about-claude/pricing) | 3 | 3 | 3 | 3 | 3 | 3
[Claude Sonnet 4.6](https://platform.claude.com/docs/en/about-claude/pricing) | 2 | 2 | 2 | 2 | 2 | 2
[Claude Haiku 4.5](https://platform.claude.com/docs/en/about-claude/pricing) | 1 | 2 | 1 | 1 | 1 | 1
[gemini-4-carbon](https://ai.google.dev/gemini-api/docs/models/gemini-4-carbon) | 3 | 3 | 3 | 3 | 3 | 3
[gemini-4-neon](https://ai.google.dev/gemini-api/docs/models/gemini-4-neon) | 2 | 2 | 2 | 2 | 2 | 2
[gemini-4-hydrogen](https://ai.google.dev/gemini-api/docs/models/gemini-4-hydrogen) | 1 | 2 | 1 | 1 | 1 | 1
[Mistral Large 4](https://docs.mistral.ai/models) | 2 | 3 | 2 | 2 | 2 | 2
[Mistral 5 Flash](https://docs.mistral.ai/models) | 2 | 2 | 2 | 2 | 2 | 2
[Ministral 3 (3B)](https://docs.mistral.ai/models) | 1 | 2 | 1 | 1 | 1 | 1
[deepseek-v4-pro](https://api-docs.deepseek.com/quick_start/pricing) | 2 | 3 | 2 | 2 | 2 | 2
[deepseek-flash](https://api-docs.deepseek.com/quick_start/pricing) | 1 | 2 | 1 | 1 | 1 | 1
[Llama 4 Maverick](https://www.llama.com/models/) | 2 | 3 | 2 | 2 | 2 | 2
[Llama 3.3 70B](https://www.llama.com/models/) | 2 | 2 | 2 | 2 | 2 | 2
[Llama 4 Scout](https://www.llama.com/models/) | 1 | 2 | 1 | 1 | 1 | 1
[Claude Fable 5.2](https://platform.claude.com/docs/en/about-claude/pricing) | 3 | 3 | 3 | 3 | 3 | 3
[Claude Opus 5.6](https://platform.claude.com/docs/en/about-claude/pricing) | 3 | 3 | 3 | 3 | 3 | 3
[Claude Sonnet 5.6](https://platform.claude.com/docs/en/about-claude/pricing) | 2 | 2 | 2 | 2 | 2 | 2
[Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing) | 1 | 2 | 1 | 1 | 1 | 1
[Mistral 5 Nano](https://docs.mistral.ai/models) | 1 | 2 | 1 | 1 | 1 | 1

Frontier candidates are large general reasoning models. For hosted Llama, Mistral and DeepSeek I allow the largest included family to handle constrained classification at tier 3 but require direct workload evidence for complex frontier tasks. Mid models are general baselines. Small models get a higher classification rating because a fixed output vocabulary limits error modes. RAG still requires source fidelity and agents must recover from tool failures. Provider descriptions establish positioning, not cross-vendor parity. Check the exact versions with a held-out set before migrating.
