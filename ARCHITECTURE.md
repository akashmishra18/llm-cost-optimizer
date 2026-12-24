# Architecture

React owns editable workloads and calculates estimates locally. A static catalog keeps pricing available offline after page load. Express accepts bounded JSON. POST /api/extract reserves a PostgreSQL slot atomically before Gemini and validates the result with Zod. The first row is editable after extraction. Missing numbers appear as zero for review.

Monthly baseline equals requests × (input tokens × input rate + output tokens × output rate) / 1,000,000. Split volume across two models. A full switch replaces partial routing. Within each share apply cache read savings to input, batch to remaining eligible cost, then the optional 20% commitment scenario. Each delta is counted once. Annual savings assume twelve identical months. The overlap assumes uniform traffic, compatible discounts and no extra cache writes or storage. Validate with actual contracts.

POST /api/reports accepts only two user-supplied cost totals. GET /api/reports/:id returns those numbers and the random UUID. Anyone with the URL has read access. There is no listing endpoint. POST /api/reports/:id/email stores the recipient separately before calling Resend. The server constructs the link from APP_URL. No company field is collected. Operators must set retention and delete associated leads before deleting reports.

Hourly limits per observed IP are 10 extractions, 30 saves, 180 reads and 4 email attempts per process. Behind a proxy clients may share a limit. Configure edge limits for multiple replicas. Only the AI daily counter is shared across instances.
