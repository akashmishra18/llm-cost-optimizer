# Pricing sources

Standard text, USD per million tokens, up to 100k input. DeepSeek peak, Google Cloud hosted Llama. Batch uses half input/output when marked. [Mistral batch](https://docs.mistral.ai/inference/batch-processing) checked 2026-12-24. Cache writes use 30 minutes for OpenAI and five minutes for Claude. For other models the estimate uses ordinary input on misses. Unsupported discounts are excluded.

## OpenAI

- gpt-6.3-astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
  - Prompt caching: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
  - Batch: 50%
- gpt-6.1-terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
  - Prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
  - Batch: 50%
- gpt-6-luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
  - Batch: 50%

## Anthropic

- Claude Opus 4.6: input $5 / output $25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Prompt caching: write $6.25 / read $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Batch: 50%
- Claude Sonnet 4.6: input $3 / output $15 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Prompt caching: write $3.75 / read $0.3 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Batch: 50%
- Claude Haiku 4.5: input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Prompt caching: write $1.25 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Batch: 50%
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Prompt caching: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Batch: 50%
- Claude Opus 5.6: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Batch: 50%
- Claude Sonnet 5.6: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Batch: 50%
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
  - Batch: 50%

## Google Gemini

- gemini-4-carbon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-24
  - Prompt caching: write $4 / read $0.2 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-24
  - Batch: 50%
- gemini-4-neon: input $3 / output $15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-24
  - Prompt caching: write $3 / read $0.15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-24
  - Batch: 50%
- gemini-4-hydrogen: input $1.5 / output $7.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-24
  - Prompt caching: write $1.5 / read $0.075 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-24
  - Batch: 50%

## Mistral

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
  - Prompt caching: write $0.7 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
  - Batch: 50%
- Mistral 5 Flash: input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
  - Prompt caching: write $0.21 / read $0.025 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
  - Batch: 50%
- Ministral 3 (3B): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
  - Prompt caching: write $0.1 / read unavailable per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
  - Batch: 50%
- Mistral 5 Nano: input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
  - Prompt caching: write $0.105 / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
  - Batch: 50%

## DeepSeek

- deepseek-v4-pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-24
  - Prompt caching: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-24
  - Batch: excluded
- deepseek-flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-24
  - Prompt caching: write $0.3 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-24
  - Batch: excluded

## Hosted open-weight

- Llama 4 Maverick: input $0.35 / output $1.15 per 1M tokens — https://cloud.google.com/model-garden/partner-models/pricing — checked 2026-12-24
  - Prompt caching: write $0.35 / read unavailable per 1M tokens — https://cloud.google.com/model-garden/partner-models/pricing — checked 2026-12-24
  - Batch: 50%
- Llama 3.3 70B: input $0.72 / output $0.72 per 1M tokens — https://cloud.google.com/model-garden/partner-models/pricing — checked 2026-12-24
  - Prompt caching: write $0.72 / read unavailable per 1M tokens — https://cloud.google.com/model-garden/partner-models/pricing — checked 2026-12-24
  - Batch: 50%
- Llama 4 Scout: input $0.25 / output $0.7 per 1M tokens — https://cloud.google.com/model-garden/partner-models/pricing — checked 2026-12-24
  - Prompt caching: write $0.25 / read unavailable per 1M tokens — https://cloud.google.com/model-garden/partner-models/pricing — checked 2026-12-24
  - Batch: 50%

DeepSeek lists only Pro and Flash. Off-peak prices and retired aliases are excluded. Verify model availability, minimum prefix length and discount compatibility before switching.
