import { tasks, qualities } from "../../backend/src/options";
export type Workload = {
  task?: (typeof tasks)[number];
  quality?: (typeof qualities)[number];
  automatic?: boolean;
  inferred?: string[];
  model: string;
  alternative: string;
  requests: number;
  input: number;
  output: number;
  inputPrice: number;
  outputPrice: number;
  alternativeInput: number;
  alternativeOutput: number;
  cache: number;
  batch: number;
  route: number;
  commitment: boolean;
};
import prices from "./prices.json";
export function candidates(w: Workload) {
  const task = tasks.indexOf(w.task ?? tasks[0]),
    minimum = qualities.indexOf(w.quality ?? qualities[1]) + 1;
  return prices
    .map((p) => ({
      ...p,
      grade: Number(p.skills[task]),
      cost:
        (w.requests * (p.inputPrice * w.input + p.outputPrice * w.output)) /
        1e6,
    }))
    .filter((p) => p.model !== w.model && p.grade >= minimum)
    .sort((a, b) => a.cost - b.cost);
}
export function calculate(row: Workload) {
  const options = candidates(row);
  const best = options[0];
  const baseline =
    (row.requests *
      (row.input * row.inputPrice + row.output * row.outputPrice)) /
    1e6;
  const w =
    row.automatic && best && best.cost < baseline
      ? {
          ...row,
          alternative: best.model,
          alternativeInput: best.inputPrice,
          alternativeOutput: best.outputPrice,
          route: 100,
        }
      : row.automatic
        ? { ...row, route: 0 }
        : row;

  const input = (w.requests * w.input) / 1e6,
    output = (w.requests * w.output) / 1e6;
  const current = input * w.inputPrice + output * w.outputPrice;
  const alternative = input * w.alternativeInput + output * w.alternativeOutput;
  const eligible = !w.quality || options.some((p) => p.model === w.alternative);
  const rate = eligible ? w.route / 100 : 0;
  function leg(model: string | undefined, a: number, b: number, share: number) {
    const p = prices.find((x) => x.model === model);
    const gross = (input * a + output * b) * share;
    const hits = p?.write
      ? Math.floor(w.requests * share * 0.9)
      : w.requests * share;
    const cache =
      p?.cached != null
        ? Math.max(
            0,
            ((w.input * a * w.cache) / 1e8) *
              (hits * (1 - p.cached / p.inputPrice) -
                (w.requests * share - hits) *
                  ((p.write ?? p.inputPrice) / p.inputPrice - 1)),
          )
        : 0;
    const batch = !p?.batchEligible ? 0 : ((gross - cache) * w.batch) / 200;
    return { cache, batch, gross };
  }
  const a = leg(w.model, w.inputPrice, w.outputPrice, 1 - rate),
    b = leg(w.alternative, w.alternativeInput, w.alternativeOutput, rate);
  const mix = a.gross + b.gross,
    cache = a.cache + b.cache,
    batch = a.batch + b.batch;
  const commitment = w.commitment ? (mix - cache - batch) * 0.2 : 0;
  const optimized = mix - cache - batch - commitment;
  return {
    target: rate ? w.alternative : w.model,
    percent: rate * 100,
    current,
    alternative,
    optimized,
    savings: current - optimized,
    annual: (current - optimized) * 12,
    levers: {
      Routing: rate === 1 ? 0 : current - mix,
      Downgrade: rate === 1 ? current - mix : 0,
      Cache: cache,
      Batch: batch,
      Commitment: commitment,
    },
  };
}
