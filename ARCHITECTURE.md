# Architecture

React owns editable workloads and calculates estimates locally. A static catalog keeps pricing available offline after page load. Express accepts bounded JSON. POST /api/extract reserves a PostgreSQL slot atomically before Gemini and validates the result with Zod. The full array is editable after extraction. Missing numbers appear as zero for review.

Monthly baseline equals requests × (input tokens × input rate + output tokens × output rate) / 1,000,000. Split volume across two models. A full switch replaces partial routing. Within each share apply cache read savings to input, batch to remaining eligible cost, then the optional 20% commitment scenario. Each delta is counted once. Annual savings assume twelve identical months. The overlap assumes uniform traffic, compatible discounts and one paid write per ten requests rounded up per share and no storage fees. Validate with actual contracts.


```mermaid
flowchart LR
 Browser -->|description| Express
 Express -->|reserve| Supabase
 Express --> Gemini
 Gemini --> Zod --> Review
 Browser -->|manual| Review
 Review --> Calculator --> Results
 Catalog --> Calculator
 Results -->|public fields| Express
 Express -->|reports and private leads| Supabase
 Express --> Resend
 Crawler --> Express
```

React keeps editable lines and charts in sync. Vite builds a static client. TypeScript shares task definitions with Express. PostgreSQL gives atomic quotas and row security. Resend accepts plain text. Automatic mode selects the lowest qualifying list price. Manual routing defaults to zero until the user identifies easy traffic.

## Cost protection

At most 4000 UTF-8 bytes per description, 2048 generated tokens, 20 seconds, no retries. At [Neon rates](PRICING_SOURCES.md), allowing 10000 input tokens including schema gives (10000 × 3 + 2048 × 15) / 1M = $0.06072. Reserve $0.10 per attempt. PostgreSQL admits at most 50 per UTC day ($5 reserved), including failures. Exhaustion returns 429. This depends on current rates, bounded tokenization and a dedicated key. Validate billing before enabling. Database outages disable extraction.

Hourly per-process IP limits cover 10 extractions, 30 saves, 180 reads, 120 previews, 60 images and 4 emails. Verify proxy behavior before launch. Public UUID links disclose submitted estimates, catalog models and volumes. Contact fields are stored separately. Anyone with a link can read it.

## At 10,000 reports a day

Move limits to shared edge storage, retain atomic daily reservations, pool database connections, cache card images and queue email with idempotency keys. Monitor peak traffic, p95 latency and delivery failures. Keep manual analysis available after AI quota exhaustion.
