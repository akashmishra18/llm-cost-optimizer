export type Workload = {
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
export function calculate(w: Workload) {
  const input = (w.requests * w.input) / 1e6,
    output = (w.requests * w.output) / 1e6;
  const current = input * w.inputPrice + output * w.outputPrice;
  const alternative = input * w.alternativeInput + output * w.alternativeOutput;
  const rate = w.route / 100;
  function leg(model: string | undefined, a: number, b: number, share: number) {
    const p = prices.find((x) => x.model === model);
    const gross = (input * a + output * b) * share;
    const cache =
      ((input * a * share * w.cache) / 100) *
      (p?.cached != null ? 1 - p.cached / p.inputPrice : 0);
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
