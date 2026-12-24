# Tests

Run npm run lint, npm run typecheck, npm test and npm run build from root. Vitest covers baseline arithmetic, model comparisons, cache reads, batching, routing, full substitution, custom rates, commitment, Gemini null and negative values, health, report privacy, storage, quota exhaustion and email validation/link generation.

With Chrome installed, both dev servers running and GEMINI_API_KEY blank, run `npx playwright test e2e`. This covers desktop and mobile manual fallback, routing, rendering, sharing, email and public navigation. Report and email responses are mocked. API tests mock outbound fetch. Live provider calls, SQL execution, inbox receipt and hosted CI require separate verification.
