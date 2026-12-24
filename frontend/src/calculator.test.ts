import { describe, it, expect } from "vitest";
import { calculate, type Workload } from "./calculator";
const base: Workload = {
  model: "Claude Opus 4.6",
  alternative: "Claude Sonnet 4.6",
  requests: 1e6,
  input: 1,
  output: 1,
  inputPrice: 10,
  outputPrice: 10,
  alternativeInput: 5,
  alternativeOutput: 5,
  cache: 0,
  batch: 0,
  route: 0,
  commitment: false,
};
describe("cost calculator", () => {
  it("calculates baseline", () => expect(calculate(base).current).toBe(20));
  it("compares models", () => expect(calculate(base).alternative).toBe(10));
  it("calculates cache", () =>
    expect(calculate({ ...base, cache: 100 }).optimized).toBeCloseTo(12.15));
  it("calculates batch", () =>
    expect(calculate({ ...base, batch: 100 }).optimized).toBe(10));
  it("calculates routing", () =>
    expect(calculate({ ...base, route: 50 }).optimized).toBe(15));
  it("combines discounts sequentially", () =>
    expect(
      calculate({ ...base, cache: 100, batch: 100, commitment: true })
        .optimized,
    ).toBeCloseTo(4.86));
});
it("does not discount custom models", () =>
  expect(
    calculate({ ...base, model: "custom", cache: 100, batch: 100 }).optimized,
  ).toBe(20));
it("attributes a full downgrade once", () => {
  const result = calculate({
    ...base,
    route: 100,
    cache: 45,
    batch: 20,
    commitment: true,
  });
  expect(result.levers.Routing).toBe(0);
  expect(Object.values(result.levers).reduce((a, b) => a + b)).toBeCloseTo(
    result.savings,
  );
});
it("respects frontier quality for agentic work", () => {
  const x = calculate({
    ...base,
    task: "Agentic/multi-step",
    quality: "Must stay frontier",
    route: 100,
  });
  expect(x.percent).toBe(0);
});
it("automatically selects a qualified cheaper model", () => {
  expect(
    calculate({ ...base, automatic: true, task: "Classification/extraction" })
      .optimized,
  ).toBeLessThan(20);
});
