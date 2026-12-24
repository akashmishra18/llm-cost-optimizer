import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "./server.js";
describe("health API", () => {
  it("reports healthy", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});
import { afterEach, vi } from "vitest";
const id = "eb4a2a1c-da70-411a-98fd-090be947d651";
const row = { id, lines: [], current_cost: 100, optimized: 40 };
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
function mock() {
  vi.stubEnv("SUPABASE_URL", "https://example.invalid");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test");
  const call = vi.fn();
  vi.stubGlobal("fetch", call);
  return call;
}
it("rejects private fields on reports", async () => {
  await request(app)
    .post("/api/reports")
    .send({ current_cost: 5, optimized: 3, email: "a@example.org" })
    .expect(400);
});
it("saves and reads only numeric summaries and UUIDs", async () => {
  mock().mockImplementation(() => Promise.resolve(Response.json([row])));
  await request(app)
    .post("/api/reports")
    .send({ current_cost: 100, optimized: 40 })
    .expect(201, row);
  await request(app).get(`/api/reports/${id}`).expect(200, row);
});
it("stops before Gemini when budget is exhausted", async () => {
  vi.stubEnv("GEMINI_API_KEY", "test");
  const call = mock().mockResolvedValue(Response.json(false));
  await request(app)
    .post("/api/extract")
    .send({ description: "some usage" })
    .expect(429);
  expect(call).toHaveBeenCalledTimes(1);
});
it("rejects bad recipients", async () => {
  await request(app)
    .post(`/api/reports/${id}/email`)
    .send({ email: "bad" })
    .expect(400);
});
it("builds links using configured origin", async () => {
  vi.stubEnv("PUBLIC_API_URL", "https://api.example.org");
  vi.stubEnv("APP_URL", "https://app.example.org");
  vi.stubEnv("RESEND_API_KEY", "test");
  vi.stubEnv("EMAIL_FROM", "a@example.org");
  const call = mock()
    .mockResolvedValueOnce(Response.json([row]))
    .mockResolvedValueOnce(new Response(null))
    .mockResolvedValueOnce(Response.json({ id: "delivery" }));
  await request(app)
    .post(`/api/reports/${id}/email`)
    .send({ email: "recipient@example.org" })
    .expect(200);
  expect(call.mock.calls[2][1].body).toContain(
    `https://api.example.org/api/reports/${id}/share`,
  );
});
it("serves a numeric card and PNG without private fields", async () => {
  mock().mockImplementation(() => Promise.resolve(Response.json([row])));
  const result = await request(app).get(`/api/reports/${id}/share`).expect(200);
  expect(result.text).toContain("twitter:image");
  expect(result.text).toContain("$60.00");
  const png = await request(app)
    .get(`/api/reports/${id}/share.png`)
    .expect(200);
  expect(png.body.subarray(1, 4).toString()).toBe("PNG");
});
it("rejects arbitrary names in shared workloads", async () => {
  await request(app)
    .post("/api/reports")
    .send({
      current_cost: 1,
      optimized: 0,
      lines: [
        {
          model: "Private Company",
          target: "Custom",
          requests: 1,
          input: 1,
          output: 0,
          savings: 1,
          percent: 0,
        },
      ],
    })
    .expect(400);
});
