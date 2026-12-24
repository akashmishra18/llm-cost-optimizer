import { describe, it, expect } from "vitest";
import { extractedWorkload } from "./extraction.js";
describe("Gemini output validation", () => {
  it("accepts null unknowns", () =>
    expect(
      extractedWorkload.safeParse({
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
        provider: "OpenAI",
        model: "x",
        requests: 10,
        input: -1,
        output: 0,
      }).success,
    ).toBe(false));
});
