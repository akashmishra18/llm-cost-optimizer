import { describe, it, expect } from "vitest";
import { extractedWorkload } from "./extraction.js";
describe("Gemini output validation", () => {
  it("accepts null unknowns", () =>
    expect(
      extractedWorkload.safeParse({
        task: null,
        quality: null,
        cache: null,
        batch: null,
        inferred: [],
        provider: null,
        model: null,
        requests: null,
        input: null,
        output: null,
      }).success,
    ).toBe(true));
  it("rejects negative token values", () =>
    expect(
      extractedWorkload.safeParse({
        task: null,
        quality: null,
        cache: null,
        batch: null,
        inferred: [],
        provider: "OpenAI",
        model: "x",
        requests: 10,
        input: -1,
        output: 0,
      }).success,
    ).toBe(false));
});
import { vi } from "vitest";
import { extractWorkload } from "./extraction.js";
it("validates two independent lines with inferred values", async () => {
  const sample = {
    provider: null,
    model: null,
    requests: 40000,
    input: null,
    output: null,
    task: "Chat",
    quality: null,
    batch: null,
    cache: null,
    inferred: ["task"],
  };
  vi.stubGlobal("fetch", async () =>
    Response.json({
      candidates: [
        {
          content: {
            parts: [
              {
                text: JSON.stringify([
                  sample,
                  {
                    ...sample,
                    requests: 200000,
                    task: "Classification/extraction",
                  },
                ]),
              },
            ],
          },
        },
      ],
    }),
  );
  try {
    const rows = await extractWorkload("40k chats and 200k labels", "test");
    expect(rows.map((r) => r.requests)).toEqual([40000, 200000]);
  } finally {
    vi.unstubAllGlobals();
  }
});
