import { db, reports, limit } from "./reports.js";
import express from "express";
import cors from "cors";
import { z } from "zod";
import "dotenv/config";
import { extractWorkload } from "./extraction.js";
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  process.env.APP_URL ||= `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  process.env.PUBLIC_API_URL ||= process.env.APP_URL;
}
export const app = express();
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store",
  });
  next();
});
app.use(cors({ origin: process.env.APP_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "24kb" }));
app.use("/api/reports", reports);
app.get("/api/health", (_, res) =>
  res.json({ status: "ok", service: "llm-cost-optimizer" }),
);
app.post("/api/extract", limit(10), async (req, res) => {
  const parsed = z
    .object({
      description: z
        .string()
        .trim()
        .min(1)
        .max(4000)
        .refine((t) => Buffer.byteLength(t) <= 4000),
    })
    .safeParse(req.body);
  if (!parsed.success)
    return res
      .status(400)
      .json({ error: "Provide a description of up to 4000 characters." });
  const key = process.env.GEMINI_API_KEY;
  if (!key)
    return res
      .status(503)
      .json({ error: "AI extraction is not configured. Use manual input." });
  const cap = z.coerce
    .number()
    .int()
    .min(0)
    .max(50)
    .parse(process.env.AI_DAILY_LIMIT ?? 50);
  if ((await db("rpc/reserve_ai", { cap })) !== true)
    return res.status(429).json({ error: "Daily AI limit reached." });
  try {
    return res.json({
      workloads: await extractWorkload(parsed.data.description, key),
    });
  } catch {
    return res
      .status(502)
      .json({ error: "AI extraction failed. Use manual input." });
  }
});
const workload = z.object({
  provider: z.string().trim().min(1).max(200),
  model: z.string().trim().min(1).max(200),
  monthlyRequests: z.number().int().positive().max(1e10),
  inputTokens: z.number().int().nonnegative().max(100000),
  outputTokens: z.number().int().nonnegative().max(100000),
});
app.post("/api/workloads/validate", (req, res) => {
  const parsed = workload.safeParse(req.body);
  if (!parsed.success)
    return res
      .status(400)
      .json({ error: "Invalid workload", issues: parsed.error.issues });
  return res.json({ valid: true, workload: parsed.data });
});
const errors: express.ErrorRequestHandler = (err, _req, res, _next) => {
  const bad = [400, 413].includes(err.status);
  res.status(bad ? err.status : 503).json({
    error: bad
      ? "Invalid or oversized input."
      : "Service unavailable. Check backend configuration or try again.",
  });
};
app.use(errors);
if (process.env.NODE_ENV !== "test" && !process.env.VERCEL)
  app.listen(Number(process.env.PORT) || 3001, () =>
    console.log("API listening on 3001"),
  );
