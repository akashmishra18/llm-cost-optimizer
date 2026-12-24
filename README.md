# LLM Cost Optimizer

Compare estimated monthly text API costs, test a model switch or partial routing, and share an anonymous cost summary. The manual calculator runs without accounts or keys.

## Local setup

Use Node 22.12+ and npm. From the repository root run `npm ci`, then `cp backend/.env.example backend/.env` on first setup. In separate terminals run

```sh
npm run dev --workspace backend
npm run dev --workspace frontend
```

Open http://localhost:5173 and check http://localhost:3001/api/health. Health checks the process only. Vite proxies /api to port 3001. Restart the API after changing environment values.

1. In a Supabase project run [schema.sql](backend/schema.sql) in SQL Editor. Set SUPABASE_URL to the project base URL and SUPABASE_SERVICE_ROLE_KEY to its server-only service_role JWT. Leave RLS enabled. Reports and AI quotas use PostgREST.
2. Create a key in Google AI Studio. Set GEMINI_API_KEY and set GEMINI_MODEL to a generateContent model enabled for your account with structured JSON support. AI_DAILY_LIMIT is the shared UTC call cap (default 50, zero disables usage). Failure to reserve a slot blocks extraction. Set provider billing controls separately. Only submit descriptions suitable for sending to Google.
3. Verify a sender domain in Resend and create a sending key. Set RESEND_API_KEY and EMAIL_FROM to the key and verified sender address respectively. APP_URL is the frontend origin without trailing slash, locally http://localhost:5173. A successful response means Resend accepted the request. Check delivery events separately.
4. Run the checks in [TESTS.md](TESTS.md). Verify with a real workload, open the generated link in a private window and test delivery to an inbox you control.

## Deployment

Connect the repository to Render as a Node web service at repository root. Build with `npm ci && npm run build -w backend`, start with `node backend/dist/server.js`. Configure the backend variables above in Render and use its PORT. Set health path /api/health. On Vercel use repository root, install with `npm ci`, build with `npm run build -w frontend`, output frontend/dist. Set only VITE_API_URL to the HTTPS Render origin without a trailing slash. Set APP_URL on Render to the final Vercel origin. Redeploy and repeat the smoke tests. Public links use /?report=UUID and generic Open Graph metadata.

No live deployment or external delivery has been verified. The original PDF was unavailable. Confirm its submission format, deadlines and required evidence before handoff.
