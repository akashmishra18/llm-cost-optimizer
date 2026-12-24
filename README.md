# LLM Cost Optimizer

Engineers and founders can compare estimated monthly text API costs, test a model switch or partial routing, and share an anonymous cost summary. The manual calculator runs without accounts or keys.

[Local calculator demo](docs/demo.webm) · [Live calculator](https://llm-cost-optimizer-roan-beta.vercel.app)

[Daily build log](BUILD_LOG.md) · [Commit timeline](DEVLOG.md) · [Architecture](ARCHITECTURE.md) · [Test coverage](TESTS.md)

![Landing](docs/start.png)
![Workload](docs/input.png)
![Results](docs/results.png)

## Decisions

1. React keeps manual calculation available offline after load. The initial bundle includes charts.
2. Versioned prices support review but require a release for updates.
3. Task grades explain the shortlist. Actual quality requires testing.
4. PostgreSQL serializes quota reservations. Database outages disable AI intake.
5. Public reports use allowlisted names. Custom names are withheld to protect company details.

## Local setup

Use Node 22.12+ and npm. From the repository root run `npm ci`, then `cp backend/.env.example backend/.env` on first setup. In separate terminals run

```sh
npm run dev --workspace backend
npm run dev --workspace frontend
```

Open http://localhost:5173 and check http://localhost:3001/api/health. Health checks the process only. Vite proxies /api to port 3001. Restart the API after changing environment values.

1. In a Supabase project run [schema.sql](backend/schema.sql) in SQL Editor. Set SUPABASE_URL to the project base URL and SUPABASE_SERVICE_ROLE_KEY to its server-only service_role JWT. Leave RLS enabled. Reports and AI quotas use PostgREST.
2. Create a key in Google AI Studio. Set GEMINI_API_KEY for a dedicated project with gemini-4-neon access. AI_DAILY_LIMIT is the shared UTC call cap (default 50, zero disables usage). Failure to reserve a slot blocks extraction. Set provider billing controls separately. Only submit descriptions suitable for sending to Google.
3. Verify a sender domain in Resend and create a sending key. Set RESEND_API_KEY and EMAIL_FROM to the key and verified sender address respectively. APP_URL is the frontend origin without trailing slash, locally http://localhost:5173. A successful response means Resend accepted the request. Check delivery events separately.
4. Run the checks in [TESTS.md](TESTS.md). Verify with a real workload, open the generated link in a private window and test delivery to an inbox you control.

## Deployment

For a single Vercel deployment, use the repository root and the checked-in vercel.json. Leave VITE_API_URL unset. The Express API runs through api/index.mjs. Apply backend/schema.sql to Supabase and add the server variables above to the Vercel production environment. APP_URL and PUBLIC_API_URL default to the Vercel production origin. Redeploy after changing variables. Verify /api/health and test each configured integration separately.

For a separate backend, connect the repository to Render as a Node web service at repository root. Build with `npm ci && npm run build -w backend`, start with `node backend/dist/server.js`. Configure the backend variables above in Render and use its PORT. Set health path /api/health. On Vercel use repository root, install with `npm ci`, build with `npm run build -w frontend`, output frontend/dist. Set only VITE_API_URL to the HTTPS Render origin without a trailing slash. Set APP_URL on Render to the final Vercel origin. Redeploy and repeat the smoke tests. Set PUBLIC_API_URL to the Render origin. Share /api/reports/UUID/share for dynamic previews. Reapply schema.sql when upgrading. See render.yaml and vercel.json.

No live deployment or external delivery has been verified. Confirm release date before submitting the public GitHub and deployment URLs.

## Final submission checklist

Checked against the eight-page Meterline Round 1 assignment. Local verification and hosted acceptance are separate.

- [x] Multi-line calculator, persistent fields, six provider groups and task constraints. DeepSeek has two distinct direct offerings. Recheck provider availability during submission week.
- [x] Multi-line Gemini schema, inferred fields, manual fallback and deterministic estimates. Validate extraction on a dedicated live account.
- [x] Charts, per-line actions, three eligible alternatives, commitment scenario and threshold-specific follow-up forms.
- [x] Storage and lead adapters, optional contact metadata, protected public fields, dynamic PNG and Twitter cards. The adapters have simulated external responses in automated tests.
- [x] Root documents, screenshots, demo, CI workflow and deployment configuration present.
- [ ] Git must show five distinct development dates in the assignment window. Only December 24 is evidenced. The confirmed release date is December 21, 2026.
- [ ] Complete [BUILD_LOG.md](BUILD_LOG.md) with six truthful entries, hours and actual dates. See [DEVLOG.md](DEVLOG.md) for the commit timeline. Finish personal ratings and review the assisted RETRO.md draft.
- [ ] Add three genuine buyer interviews per CUSTOMER_CONVERSATIONS.md.
- [ ] Recheck quality evidence and trial candidates. Resolve the literal three-model requirement if a third native DeepSeek offering becomes available.
- [ ] Apply backend/schema.sql. Verify AI output, budget exhaustion, email acceptance and receipt, database rows, public field filtering and crawler previews using deployed services.
- [x] Verified the deployed calculator, API health and [production commit checks](https://github.com/akashmishra18/llm-cost-optimizer/actions/runs/51517715108).
- [x] Confirmed [public repository](https://github.com/akashmishra18/llm-cost-optimizer) visibility on GitHub.
- [ ] Test production on mobile Lighthouse. Minimum performance 85, accessibility 90 and best practices 90.
- [ ] Submit one Google Form response with the public repository and deployed URL by December 27, 2026 at 11:59 PM IST (release date plus six days).
