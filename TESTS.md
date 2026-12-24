# Tests

Run npm run lint, npm run typecheck, npm test and npm run build from root. Vitest covers baseline arithmetic, model comparisons, cache reads, batching, routing, full substitution, custom rates, commitment, Gemini null and negative values, health, report privacy, storage, quota exhaustion and email validation/link generation.

With Chrome installed, both dev servers running and GEMINI_API_KEY blank, run `npx playwright test e2e`. This covers desktop and mobile manual fallback, routing, rendering, sharing, email and public navigation. Report and email responses are mocked. API tests mock outbound fetch. Live provider calls, SQL execution, inbox receipt and hosted CI require separate verification.

## Test inventory

Run npm test for the following cases.

### frontend/src/calculator.test.ts

- calculates baseline
- compares models
- calculates cache
- calculates batch
- calculates routing
- combines discounts sequentially
- does not discount custom models
- attributes a full downgrade once
- respects frontier quality for agentic work
- automatically selects a qualified cheaper model

### backend/src/server.test.ts

- reports healthy
- rejects private fields on reports
- saves and reads only numeric summaries and UUIDs
- stops before Gemini when budget is exhausted
- rejects bad recipients
- builds links using configured origin
- serves a numeric card and PNG without private fields
- rejects arbitrary names in shared workloads

### backend/src/extraction.test.ts

- accepts null unknowns
- rejects negative token values
- validates two independent lines with inferred values

### e2e/journey.spec.ts

Run npx playwright test e2e.

- Calculator 390 covers mobile overflow, manual fallback, reload, calculation, simulated email and sharing.
- Calculator 820 checks the same workflow at tablet width.
- Calculator 1280 checks the same workflow on desktop.
- Gemini review, editing and dark mode uses simulated extraction to check two editable workloads, review before calculation, the annual chart and theme persistence.
- Manual add, remove and validation checks the provider and model cards and blocks calculation when monthly requests are zero.
- Illustrative dashboard and reduced motion checks the example period control, disabled animations and local photos.
- Expand and dismiss steps (390 and 1280) covers all three cards, centered positioning, keyboard access, focus return, backdrop clicks, reduced motion and the calculator link.
