# Pricing sources

Checked 2026-12-24. USD per million text tokens, standard short context, DeepSeek peak and Google Cloud hosted Meta. Dashes mean excluded from estimates. Batch uses half price where enabled. Check availability and cache write fees before switching.

Model | Input | Output | Cache read | Batch
---|---:|---:|---:|---
[gpt-6.3-astra](https://developers.openai.com/api/docs/pricing) | 8 | 40 | 0.4 | 50%
[gpt-6.1-terra](https://developers.openai.com/api/docs/pricing) | 1 | 5 | 0.05 | 50%
[gpt-6-luna](https://developers.openai.com/api/docs/pricing) | 0.1 | 0.5 | 0.01 | 50%
[Claude Opus 4.6](https://platform.claude.com/docs/en/about-claude/pricing) | 5 | 25 | 0.5 | 50%
[Claude Sonnet 4.6](https://platform.claude.com/docs/en/about-claude/pricing) | 3 | 15 | 0.3 | 50%
[Claude Haiku 4.5](https://platform.claude.com/docs/en/about-claude/pricing) | 1 | 5 | 0.1 | 50%
[gemini-4-carbon](https://ai.google.dev/gemini-api/docs/pricing) | 4 | 20 | 0.2 | 50%
[gemini-4-neon](https://ai.google.dev/gemini-api/docs/pricing) | 3 | 15 | 0.15 | 50%
[gemini-4-hydrogen](https://ai.google.dev/gemini-api/docs/pricing) | 1.5 | 7.5 | 0.075 | 50%
[Mistral Large 4](https://docs.mistral.ai/inference/pricing) | 0.7 | 2.1 | 0.07 | -
[Mistral 5 Flash](https://docs.mistral.ai/inference/pricing) | 0.21 | 0.6 | 0.025 | -
[Ministral 3 (3B)](https://docs.mistral.ai/inference/pricing) | 0.1 | 0.1 | - | -
[deepseek-v4-pro](https://api-docs.deepseek.com/quick_start/pricing) | 1.32 | 3.96 | 0.044 | -
[deepseek-flash](https://api-docs.deepseek.com/quick_start/pricing) | 0.3 | 1.2 | 0.006 | -
[Llama 4 Maverick](https://cloud.google.com/model-garden/partner-models/pricing) | 0.35 | 1.15 | - | 50%
[Llama 3.3 70B](https://cloud.google.com/model-garden/partner-models/pricing) | 0.72 | 0.72 | - | 50%
[Llama 4 Scout](https://cloud.google.com/model-garden/partner-models/pricing) | 0.25 | 0.7 | - | 50%

Update frontend/src/prices.json and this table together after checking the provider pages.
