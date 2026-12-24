import {
  ArrowRight,
  ArrowDownRight,
  ChartNoAxesCombined,
  ShieldCheck,
  Check,
  Play,
  Workflow,
  Layers,
  SlidersHorizontal,
  FileChartColumn,
  Boxes,
  LockKeyhole,
  ChevronRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import prices from "./prices.json";

export const providers = [...new Set(prices.map((p) => p.provider))];
export function Provider({ name }: { name: string }) {
  const index = providers.indexOf(name);
  return (
    <span className="provider">
      <svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor">
        {
          [
            <g key="o" fill="none" stroke="currentColor" strokeWidth="1.9">
              {[0, 60, 120, 180, 240, 300].map((n) => (
                <path
                  key={n}
                  transform={`rotate(${n} 16 16)`}
                  d="M11.5 18.6V9.3a6.9 6.9 0 0 1 13.1-3.1L16 11.1"
                />
              ))}
            </g>,
            <path
              key="a"
              d="M0 27 10 5h6l10 22h-6l-2-5H8l-2 5zm10-10h6l-3-7zM20 5h6l6 14v8h-2z"
              fillRule="evenodd"
            />,
            <path
              key="g"
              d="M16 0Q17 14 32 16Q17 18 16 32Q14 18 0 16Q14 14 16 0"
            />,
            <path
              key="m"
              d="M1 5h6v5h6v5h6v-5h6V5h6v22H20v-5h5v-6h-6v6h-6v-6H7v6h5v5H1z"
            />,
            <path
              key="d"
              fillRule="evenodd"
              d="M1 11q7-4 14 4l4 4q5 2 6-5-5-2-4-7l5 3 5-4q1 6-3 9-1 11-12 12Q5 27 1 11m5 4q4 9 13 8L11 16q-3-2-5-1"
            />,
            <path
              key="l"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.6"
              d="M16 16C11 6 6 2 3 15S9 29 16 16 28 4 30 17 22 27 16 16Z"
            />,
          ][index]
        }
      </svg>
      {["OpenAI", "Anthropic", "Gemini", "Mistral", "DeepSeek", "Llama"][index]}
    </span>
  );
}
export function Logo() {
  return (
    <a href="/" className="logo">
      <svg viewBox="0 0 34 32" aria-hidden="true">
        <path
          fill="currentColor"
          d="M0 29 7 12h7L7 29zm10 0L21 3h7L17 29zm10 0 8-19h6l-7 19z"
        />
      </svg>
      Meterline
    </a>
  );
}
const trend = [
  2400, 3000, 2850, 3600, 3400, 4650, 4920, 4590, 5630, 5400, 6500, 7100, 6900,
  7400, 8200, 7800, 9200, 9900, 9730, 10600, 10150, 11200, 11700, 11400, 12480,
].map((current, i) => ({
  day: i + 1,
  current,
  optimized: Math.round(current * (0.9 - i * 0.01458333)),
}));
function Preview() {
  return (
    <div className="preview panel">
      <div className="between">
        <b className="row">
          <ChartNoAxesCombined />
          Cost overview
        </b>
        <small className="tag">Illustrative data</small>
      </div>
      <div className="previewStats">
        <p>Monthly savings</p>
        <div className="row">
          <strong>$5,616</strong>
          <span className="gain">
            <ArrowDownRight />
            45%
          </span>
        </div>
      </div>
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={trend}
            margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
          >
            <defs>
              {["current", "optimized"].map((k, i) => (
                <linearGradient key={k} id={k} x1="0" x2="0" y1="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={i ? "#3266ff" : "#9aaaca"}
                    stopOpacity={i ? 0.35 : 0.2}
                  />
                  <stop offset="100%" stopColor="#557fff" stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="var(--line)"
              strokeDasharray="4 4"
            />
            <XAxis
              dataKey="day"
              ticks={[1, 5, 9, 13, 17, 21, 25]}
              tickFormatter={(d) => `Jun ${d}`}
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              padding={{ left: 6, right: 13 }}
            />
            <YAxis
              width={42}
              ticks={[0, 4000, 8000, 12000]}
              tickFormatter={(n) => (n ? `$${n / 1000}k` : "$0")}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              labelFormatter={(d) => `Jun ${d}`}
              formatter={(n) => `$${Number(n).toLocaleString("en-US")}`}
            />
            <Area
              isAnimationActive={false}
              dataKey="current"
              name="Current"
              type="monotone"
              stroke="#98a5bc"
              strokeDasharray="6 4"
              strokeWidth={2.5}
              fill="url(#current)"
            />
            <Area
              isAnimationActive={false}
              name="Optimized"
              dataKey="optimized"
              type="monotone"
              stroke="var(--accent)"
              strokeWidth={3}
              fill="url(#optimized)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="legend">
        <span>
          Current spend<b>$12,480</b>
        </span>
        <span>
          Optimized spend<b>$6,864</b>
        </span>
      </div>
    </div>
  );
}
export function Landing() {
  return (
    <>
      <section className="hero">
        <div className="wrap heroGrid">
          <div>
            <span className="eyebrow">
              <span className="pulse" /> LLM Cost Optimizer
            </span>
            <h1>
              Stop Overpaying
              <br />
              <em>for AI.</em>
            </h1>
            <p>
              Meterline analyzes your LLM usage, compares model pricing, and
              shows you exactly where you could save.
            </p>
            <div className="actions">
              <a className="primary" href="#calculator">
                Analyze Your Workload <ArrowRight />
              </a>
              <a className="secondary" href="#how">
                <Play size={15} />
                See How It Works
              </a>
            </div>
            <div className="trust">
              <span>
                <Check />
                Free to use
              </span>
              <span>
                <Check />
                No sign-up
              </span>
              <span>
                <ShieldCheck />
                No API keys needed
              </span>
            </div>
          </div>
          <Preview />
        </div>
      </section>
      <section className="strip" id="providers">
        <div className="wrap">
          <small>Compare models across leading AI providers</small>
          <div>
            {providers.map((name) => (
              <Provider key={name} name={name} />
            ))}
          </div>
        </div>
      </section>
      <section className="wrap blockArea" id="how">
        <small className="over">How it works</small>
        <h2>From usage to savings in three steps.</h2>
        <div className="three">
          {[
            [
              SlidersHorizontal,
              "Describe your workload",
              "Enter your usage or let Gemini turn a description into editable inputs.",
            ],
            [
              Boxes,
              "Set your quality bar",
              "Choose the tasks that need a frontier model and the ones that can run on less.",
            ],
            [
              FileChartColumn,
              "Review your savings",
              "See monthly costs side by side and share a report with your team.",
            ],
          ].map(([Icon, title, body], i) => (
            <article className="panel" key={String(title)}>
              <div className="between">
                <Icon />
                <small>0{i + 1}</small>
              </div>
              <h3>{String(title)}</h3>
              <p>{String(body)}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="features" className="wrap blockArea">
        <small className="over">Optimization tools</small>
        <h2>Know what changes your bill.</h2>
        <div className="three">
          {[
            [
              Workflow,
              "Model routing",
              "Test the effect of sending simpler requests to a lower-cost model.",
            ],
            [
              Layers,
              "Caching and batch pricing",
              "Estimate discounts on repeated prompts and jobs that can wait.",
            ],
            [
              LockKeyhole,
              "Controlled sharing",
              "Publish cost and usage figures without contact details or custom names.",
            ],
          ].map(([Icon, title, body]) => (
            <article key={String(title)}>
              <Icon />
              <h3>{String(title)}</h3>
              <p>{String(body)}</p>
            </article>
          ))}
        </div>
        <a className="primary" href="#calculator">
          Analyze Your Workload
          <ChevronRight />
        </a>
      </section>
    </>
  );
}
