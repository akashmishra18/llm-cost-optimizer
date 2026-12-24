import { Router, type RequestHandler } from "express";
import { z } from "zod";
const amount = z.number().min(0).max(1e16);
export const summary = z
  .object({ current_cost: amount, optimized: amount })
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
          ? "resolution=ignore-duplicates,return=minimal"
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
  const [row] = await db("reports?select=id,current_cost,optimized", body.data);
  res.status(201).json(saved.parse(row));
});
async function read(id: unknown) {
  if (!z.string().uuid().safeParse(id).success) return null;
  const [row] = await db(
    `reports?select=id,current_cost,optimized&id=eq.${id}`,
  );
  return row ? saved.parse(row) : null;
}
reports.get("/:id", limit(180), async (req, res) => {
  const row = await read(req.params.id);
  if (!row) return res.status(404).json({ error: "Report not found." });
  res.json(row);
});
reports.post("/:id/email", limit(4), async (req, res) => {
  const email = z.string().trim().email().max(254).safeParse(req.body?.email);
  if (!email.success)
    return res.status(400).json({ error: "Enter a valid email." });
  const row = await read(req.params.id);
  if (!row) return res.status(404).json({ error: "Report not found." });
  const { RESEND_API_KEY, EMAIL_FROM, APP_URL } = env;
  if (!RESEND_API_KEY || !EMAIL_FROM || !APP_URL)
    return res
      .status(503)
      .json({ error: "Email is unavailable. Copy the link instead." });
  await db("leads", { report_id: row.id, email: email.data });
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
      text:
        "View your shared savings summary at " +
        new URL(`/?report=${row.id}`, APP_URL).href,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok || !(await response.json()).id)
    return res
      .status(502)
      .json({ error: "Email rejected. Copy the link instead." });
  res.json({ accepted: true });
});
