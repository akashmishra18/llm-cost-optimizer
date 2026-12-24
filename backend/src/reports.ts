import sharp from "sharp";
import { readFileSync } from "node:fs";
import { Router, type RequestHandler } from "express";
import { z } from "zod";
const catalog = JSON.parse(
  readFileSync(
    new URL("../../frontend/src/prices.json", import.meta.url),
    "utf8",
  ),
) as { model: string }[];
const name = z
  .string()
  .refine((m) => m === "Custom" || catalog.some((p) => p.model === m));
const lines = z
  .array(
    z.strictObject({
      model: name,
      target: name,
      requests: z.number().int().positive().max(1e10),
      input: z.number().int().min(0).max(100000),
      output: z.number().int().min(0).max(100000),
      savings: z.number().min(-1e16).max(1e16),
      percent: z.number().min(0).max(100),
    }),
  )
  .max(20)
  .default([]);
function shareUrl(id: string) {
  return new URL(
    `/api/reports/${id}/share`,
    env.PUBLIC_API_URL || "http://localhost:3001",
  ).href;
}
const amount = z.number().min(0).max(1e16);
export const summary = z
  .object({ current_cost: amount, optimized: amount, lines })
  .strict();
const saved = summary.extend({ id: z.string().uuid() });
const env = process.env;
export async function db(path: string, body?: object) {
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env.SUPABASE_URL || !key) throw Error("Storage unavailable");
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer:
        path === "leads"
          ? "resolution=merge-duplicates,return=minimal"
          : "return=representation",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw Error("Storage unavailable");
  return path === "leads" ? null : r.json();
}
export function limit(max: number): RequestHandler {
  const hits = new Map<string, number>();
  const timer = setInterval(() => hits.clear(), 3600000);
  timer.unref();
  return (req, res, next) => {
    const ip = req.ip || "unknown",
      n = hits.get(ip) || 0;
    if (n >= max || hits.size >= 20000)
      return res.status(429).json({ error: "Hourly limit reached." });
    hits.set(ip, n + 1);
    next();
  };
}
export const reports = Router();
reports.post("/", limit(30), async (req, res) => {
  const body = summary.safeParse(req.body);
  if (!body.success)
    return res.status(400).json({ error: "Invalid cost summary." });
  const [row] = await db(
    "reports?select=id,current_cost,optimized,lines",
    body.data,
  );
  res.status(201).json(saved.parse(row));
});
async function read(id: unknown) {
  if (!z.string().uuid().safeParse(id).success) return null;
  const [row] = await db(
    `reports?select=id,current_cost,optimized,lines&id=eq.${id}`,
  );
  return row ? saved.parse(row) : null;
}
reports.get("/:id", limit(180), async (req, res) => {
  const row = await read(req.params.id);
  if (!row) return res.status(404).json({ error: "Report not found." });
  res.json(row);
});
reports.post("/:id/email", limit(4), async (req, res) => {
  const lead = z
    .strictObject({
      email: z.string().trim().email().max(254),
      company: z.string().trim().max(120).optional(),
      role: z.string().trim().max(80).optional(),
      band: z.enum(["", "<$1k", "$1k–10k", "$10k+"]).optional(),
      interest: z.enum(["report", "call", "alerts"]).optional(),
    })
    .safeParse(req.body);
  const email = z.string().safeParse(lead.success ? lead.data.email : null);
  if (!email.success || !lead.success)
    return res.status(400).json({ error: "Enter a valid email." });
  const row = await read(req.params.id);
  if (!row) return res.status(404).json({ error: "Report not found." });
  const { RESEND_API_KEY, EMAIL_FROM, APP_URL } = env;
  if (!RESEND_API_KEY || !EMAIL_FROM || !APP_URL)
    return res
      .status(503)
      .json({ error: "Email is unavailable. Copy the link instead." });
  await db("leads", { report_id: row.id, ...lead.data });
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: EMAIL_FROM,
      to: [email.data],
      subject: "Your LLM cost report",
      text: `View your shared savings summary at ${shareUrl(row.id)}`,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok || !(await response.json()).id)
    return res
      .status(502)
      .json({ error: "Email rejected. Copy the link instead." });
  res.json({ accepted: true });
});
reports.get("/:id/share", limit(120), async (req, res) => {
  const row = await read(req.params.id);
  if (!row) return res.sendStatus(404);
  const image = `${shareUrl(row.id)}.png`;
  const url = new URL(
    `/?report=${row.id}`,
    env.APP_URL || "http://localhost:5173",
  ).href;
  const title =
    "Monthly savings estimate $" +
    (row.current_cost - row.optimized).toFixed(2);
  res
    .set("Content-Security-Policy", "default-src 'none'")
    .type("html")
    .send(
      `<!doctype html><html lang="en"><head><title>${title}</title><meta property="og:title" content="${title}"><meta property="og:type" content="website"><meta property="og:url" content="${shareUrl(row.id)}"><meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:image" content="${image}"><meta http-equiv="refresh" content="0;url=${url}"></head><body><a href="${url}">View report</a></body></html>`,
    );
});
reports.get("/:id/share.png", limit(60), async (req, res) => {
  const row = await read(req.params.id);
  if (!row) return res.sendStatus(404);
  const number = (row.current_cost - row.optimized).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#173c29"/><g font-family="sans-serif" fill="white"><text x="76" y="110" font-size="38">LLM Cost Optimizer</text><text x="76" y="290" font-size="45">Estimated monthly savings</text><text x="76" y="425" font-size="${Math.min(105, Math.floor(1450 / number.length))}" fill="#bbef8b">${number}</text></g></svg>`;
  res.type("png").send(await sharp(Buffer.from(svg)).png().toBuffer());
});
