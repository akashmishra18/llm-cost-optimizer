import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { candidates, calculate, type Workload } from "./calculator";

export const usd = (v: number) =>
  v.toLocaleString("en-US", { style: "currency", currency: "USD" });
export function Dashboard({ rows }: { rows: Workload[] }) {
  const costs = rows.map(calculate);
  const data = Object.keys(costs[0].levers).map((name) => ({
    name,
    value: costs.reduce(
      (n, c) => n + c.levers[name as keyof typeof c.levers],
      0,
    ),
  }));
  return (
    <>
      <h3>Monthly savings by change</h3>
      <ResponsiveContainer width="100%" height={232}>
        <BarChart layout="vertical" data={data} margin={{ right: 18 }}>
          <CartesianGrid horizontal={false} strokeDasharray="4 5" />
          <XAxis
            type="number"
            tickFormatter={(n) => `$${Number(n.toPrecision(3))}`}
          />
          <YAxis type="category" dataKey="name" width={108} />
          <Tooltip formatter={(n) => usd(Number(n))} />
          <Bar dataKey="value" name="Savings" radius={5} fill="#46875a" />
        </BarChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-4">
        {data.map((d) => (
          <span key={d.name}>
            {d.name} <b>{usd(d.value)}</b>
          </span>
        ))}
      </div>
      {rows.map((r, i) => {
        const options = candidates(r).slice(0, 3);
        const x = costs[i];
        return (
          <article key={i}>
            <h3>
              {i + 1} · {r.model} · {usd(x.current)} → {usd(x.optimized)}
            </h3>
            <p>
              {x.percent ? `${x.percent}% to ${x.target}` : `Keep ${r.model}`} ·{" "}
              {usd(x.savings)} monthly savings.{" "}
              {x.optimized > x.current
                ? "This configuration increases spend. Keep the baseline."
                : x.percent
                  ? "The selected model meets the " +
                    r.task +
                    " quality floor. Validate on production examples."
                  : r.route && !r.automatic
                    ? "The requested route failed the quality filter."
                    : "The estimate keeps your current model and applies eligible discounts."}
            </p>
            <p>Lowest qualifying prices for this volume, before discounts</p>
            {options.map((o) => (
              <div className="offer" key={o.model}>
                <a href={o.source} target="_blank" rel="noreferrer">
                  {o.model} · Tier {o.grade} ·{" "}
                  {
                    [
                      "",
                      "Check edge cases",
                      "Validate complex tasks",
                      "Check latency and cost",
                    ][o.grade]
                  }
                </a>
                <b>{usd(o.cost)}</b>
                <progress
                  max={Math.max(options[options.length - 1].cost, 0.00001)}
                  value={o.cost}
                />
              </div>
            ))}
          </article>
        );
      })}
    </>
  );
}
