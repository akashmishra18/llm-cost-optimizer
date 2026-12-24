import { useState } from "react";
import { Wallet, TrendingDown, CalendarDays, ExternalLink } from "lucide-react";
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
import {
  ArrowDownRight,
  ArrowUpRight,
  ChartColumn,
  ArrowRight,
} from "lucide-react";
export function SummaryCards({
  current,
  optimized,
}: {
  current: number;
  optimized: number;
}) {
  const delta = current - optimized;
  return (
    <section className="metrics panel">
      <div className="banner">
        <span>Estimated monthly savings</span>
        <strong>{usd(delta)}</strong>
        {current > 0 && (
          <span className="change">
            {delta >= 0 ? <ArrowDownRight /> : <ArrowUpRight />}
            {Math.abs((100 * delta) / current).toFixed(1)}%{" "}
            {delta >= 0 ? "lower" : "higher"} spend
          </span>
        )}
      </div>
      <div>
        <Wallet />
        Current monthly spend<strong>{usd(current)}</strong>
      </div>
      <div>
        <TrendingDown />
        Optimized monthly spend<strong>{usd(optimized)}</strong>
      </div>
      <div>
        <CalendarDays />
        Annual savings<strong>{usd(delta * 12)}</strong>
      </div>
    </section>
  );
}
export function Dashboard({ rows }: { rows: Workload[] }) {
  const [period, setPeriod] = useState(1);
  const costs = rows.map(calculate);
  const data = Object.keys(costs[0].levers).map((name) => ({
    name,
    value:
      period *
      costs.reduce((n, c) => n + c.levers[name as keyof typeof c.levers], 0),
  }));
  return (
    <>
      <section className="panel breakdown">
        <div className="between">
          <h2 className="row">
            <ChartColumn />
            Savings breakdown
          </h2>
          <div className="period">
            {[1, 12].map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
              >
                {p === 1 ? "Monthly" : "Annual"}
              </button>
            ))}
          </div>
        </div>
        <p>Each bar shows the additional savings from one change.</p>
        <div className="plot">
          <div>
            <ResponsiveContainer width="100%" height={232}>
              <BarChart layout="vertical" data={data} margin={{ right: 18 }}>
                <CartesianGrid
                  horizontal={false}
                  stroke="var(--line)"
                  strokeDasharray="4 5"
                />
                <XAxis
                  type="number"
                  tickFormatter={(n) => `$${Number(n.toPrecision(3))}`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={104}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--tint)" }}
                  formatter={(n) => usd(Number(n))}
                />
                <Bar
                  dataKey="value"
                  name="Savings"
                  barSize={20}
                  radius={5}
                  background={{ fill: "var(--bg)", radius: 5 }}
                  fill="var(--accent)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="keylist">
            {data.map((d) => (
              <span className="between" key={d.name}>
                {d.name} <b>{usd(d.value)}</b>
              </span>
            ))}
          </div>
        </div>
        {data.every((d) => d.value === 0) && (
          <p>
            No savings projected. Your current settings already match this
            estimate.
          </p>
        )}
      </section>
      <h2 className="sectionTitle">Workload recommendations</h2>
      {rows.map((r, i) => {
        const options = candidates(r).slice(0, 3);
        const x = costs[i];
        return (
          <article className="panel recommendation" key={i}>
            <div className="between">
              <small className="over">
                Workload {i + 1} · {r.task}
              </small>
              <span className="tag">{r.quality}</span>
            </div>
            <div className="between">
              <h3 className="row">
                {r.model}
                {x.percent > 0 && (
                  <>
                    <ArrowRight />
                    {x.target}
                  </>
                )}
              </h3>
              <b>
                {usd(x.current)} → {usd(x.optimized)} / mo
              </b>
            </div>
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
            <h3>Compare alternatives</h3>
            <p>
              Monthly list prices for this volume, before discounts. Test
              quality on your own requests.
            </p>
            {options.map((o) => (
              <div className="offer" key={o.model}>
                <div className="row">
                  <a href={o.source} target="_blank" rel="noreferrer">
                    {o.model} <ExternalLink />
                  </a>
                  <span className="tag">Tier {o.grade}</span>
                </div>
                <b>{usd(o.cost)} / mo</b>
                <small>
                  ${o.inputPrice} in · ${o.outputPrice} out / 1M ·{" "}
                  {
                    [
                      "",
                      "Check edge cases",
                      "Validate complex tasks",
                      "Check latency and cost",
                    ][o.grade]
                  }
                </small>
                <span className={o.cost > x.current ? "error" : ""}>
                  {usd(Math.abs(x.current - o.cost))}{" "}
                  {o.cost > x.current ? "more" : "savings"}
                </span>
              </div>
            ))}
          </article>
        );
      })}
    </>
  );
}
