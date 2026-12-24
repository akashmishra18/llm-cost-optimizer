import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { calculate, type Workload } from "./calculator";
import prices from "./prices.json";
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
        const options = prices
          .filter((p) => p.model !== r.model)
          .map((p) => ({ ...p, cost: calculate({ ...r, ...p }).current }))
          .sort((a, b) => a.cost - b.cost)
          .slice(0, 3);
        const x = costs[i];
        return (
          <article key={i}>
            <h3>
              {i + 1} · {r.model} · {usd(x.current)} → {usd(x.optimized)}
            </h3>
            <p>
              {x.optimized > x.current
                ? "Undo changes that increase spend. "
                : ""}
              {options[0].cost < x.current
                ? "Trial " +
                  options[0].model +
                  " on representative requests before switching."
                : "Keep your current model at these rates."}
            </p>
            <p>Three lowest list prices for this volume, before discounts</p>
            {options.map((o) => (
              <div className="offer" key={o.model}>
                <a href={o.source} target="_blank" rel="noreferrer">
                  {o.model}
                </a>
                <b>{usd(o.cost)}</b>
                <progress
                  max={Math.max(options[2].cost, 0.00001)}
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
