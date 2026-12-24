import { Share, PublicReport, api } from "./Share";
import prices from "./prices.json";
import { Dashboard } from "./Dashboard";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { calculate, type Workload } from "./calculator";
import "./styles.css";
type Row = Workload & { provider: string; model: string; alternative: string };
const blank: Row = {
  provider: "OpenAI",
  model: "",
  alternative: "",
  requests: 100000,
  input: 1000,
  output: 300,
  inputPrice: 0,
  outputPrice: 0,
  alternativeInput: 0,
  alternativeOutput: 0,
  cache: 0,
  batch: 0,
  route: 0,
  commitment: false,
};
function selectPrice(r: Row, p: (typeof prices)[number], alt = false) {
  return alt
    ? {
        ...r,
        alternative: p.model,
        alternativeInput: p.inputPrice,
        alternativeOutput: p.outputPrice,
      }
    : {
        ...r,
        provider: p.provider,
        model: p.model,
        inputPrice: p.inputPrice,
        outputPrice: p.outputPrice,
      };
}
const fresh = selectPrice(selectPrice(blank, prices[0]), prices[2], true);
function App() {
  const [description, setDescription] = useState(""),
    [status, setStatus] = useState("");
  async function extract() {
    setStatus("Extracting…");
    try {
      const response = await fetch(`${api}/api/extract`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setRows((previous) =>
        previous.map((row, i) =>
          i === 0
            ? (() => {
                const w = data.workload,
                  p = prices.find(
                    (p) => p.model.toLowerCase() === w.model?.toLowerCase(),
                  );
                const base = p
                  ? selectPrice(row, p)
                  : {
                      ...row,
                      provider: w.provider || row.provider,
                      model: w.model || "",
                      inputPrice: 0,
                      outputPrice: 0,
                    };
                return {
                  ...base,
                  requests: w.requests ?? 0,
                  input: w.input ?? 0,
                  output: w.output ?? 0,
                };
              })()
            : row,
        ),
      );
      setStatus("Review and edit the extracted values below.");
    } catch (e) {
      setStatus(
        (e instanceof Error ? e.message : "Extraction failed") +
          " Enter values manually below.",
      );
    }
  }
  const [rows, setRows] = useState<Row[]>([{ ...fresh }]),
    [show, setShow] = useState(false),
    [dark, setDark] = useState(false);
  const update = (i: number, k: keyof Row, v: string | number | boolean) =>
    setRows(rows.map((r, n) => (n === i ? { ...r, [k]: v } : r)));
  const sum = rows.map(calculate).reduce(
    (a, b) => ({
      current: a.current + b.current,
      optimized: a.optimized + b.optimized,
      savings: a.savings + b.savings,
      annual: a.annual + b.annual,
    }),
    { current: 0, optimized: 0, savings: 0, annual: 0 },
  );
  const money = (v: number) =>
    v.toLocaleString("en-US", { style: "currency", currency: "USD" });
  return (
    <div className={dark ? "app dark" : "app"}>
      <nav>
        <div className="brand">
          <span className="mark">↗</span> LLM Cost Optimizer
        </div>
        <button type="button" className="ghost" onClick={() => setDark(!dark)}>
          Toggle theme
        </button>
      </nav>
      <main>
        <section className="hero">
          <div className="eyebrow">COST INTELLIGENCE FOR AI TEAMS</div>
          <h1>
            Make every token
            <br />
            <em>work harder.</em>
          </h1>
          <p className="lede">
            Explore how model selection, caching, batch processing and routing
            could change your LLM costs.
          </p>
          <div className="hero-actions">
            <a className="primary" href="#calculator">
              Start calculating →
            </a>
          </div>
        </section>
        <form
          className="workspace"
          id="calculator"
          onSubmit={(e) => {
            e.preventDefault();
            setShow(true);
            requestAnimationFrame(() =>
              document.querySelector(".results")?.scrollIntoView(),
            );
          }}
        >
          {" "}
          <h2>Build your workload</h2>
          <div className="field">
            <label htmlFor="description">Describe your workload</label>
            <textarea
              maxLength={4000}
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your monthly usage…"
            />
            <button
              type="button"
              className="text-button"
              disabled={!description.trim() || status === "Extracting…"}
              onClick={extract}
            >
              Extract with Gemini
            </button>
            <p role="status">{status}</p>
          </div>
          <p>
            Enter current provider rates in USD per million tokens. Verify
            prices and eligibility with your provider.
          </p>
          {rows.map((r, i) => (
            <div key={i}>
              <h3>Workload {i + 1}</h3>
              <div className="input-grid">
                <div className="field">
                  <label htmlFor={`provider${i}`}>Provider</label>
                  <select
                    id={`provider${i}`}
                    value={r.provider}
                    onChange={(e) =>
                      setRows(
                        rows.map((item, n) =>
                          i === n
                            ? selectPrice(
                                item,
                                prices.find(
                                  (p) => p.provider === e.target.value,
                                ) ?? prices[0],
                              )
                            : item,
                        ),
                      )
                    }
                  >
                    {[
                      "OpenAI",
                      "Anthropic",
                      "Google Gemini",
                      "Mistral",
                      "DeepSeek",
                      "Hosted open-weight",
                    ].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </div>
                {(["model", "alternative"] as const).map((k) => (
                  <div className="field" key={k}>
                    <label htmlFor={k + i}>
                      {k === "model" ? "Current model" : "Alternative model"}
                    </label>
                    <select
                      id={k + i}
                      value={prices.some((p) => p.model === r[k]) ? r[k] : ""}
                      onChange={(e) => {
                        const p = prices.find(
                          (p) => p.model === e.target.value,
                        );
                        setRows(
                          rows.map((item, n) =>
                            n !== i
                              ? item
                              : p
                                ? selectPrice(item, p, k === "alternative")
                                : k === "model"
                                  ? {
                                      ...item,
                                      model: "",
                                      inputPrice: 0,
                                      outputPrice: 0,
                                    }
                                  : {
                                      ...item,
                                      alternative: "",
                                      alternativeInput: 0,
                                      alternativeOutput: 0,
                                    },
                          ),
                        );
                      }}
                    >
                      <option value="">Custom rates</option>
                      {prices
                        .filter(
                          (p) =>
                            k === "alternative" || p.provider === r.provider,
                        )
                        .map((p) => (
                          <option key={p.model}>{p.model}</option>
                        ))}
                    </select>
                    {prices
                      .filter((p) => p.model === r[k])
                      .map((p) => (
                        <a
                          key={p.model}
                          href={p.source}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {p.tier} · Verified {p.verified} ↗
                        </a>
                      ))}
                    {!prices.some((p) => p.model === r[k]) && (
                      <input
                        required
                        maxLength={200}
                        value={r[k]}
                        onChange={(e) => update(i, k, e.target.value)}
                      />
                    )}
                  </div>
                ))}
                {(
                  [
                    ["requests", "Monthly requests"],
                    ["input", "Input tokens per request"],
                    ["output", "Output tokens per request"],
                    ["inputPrice", "Current input $ / 1M"],
                    ["outputPrice", "Current output $ / 1M"],
                    ["alternativeInput", "Alternative input $ / 1M"],
                    ["alternativeOutput", "Alternative output $ / 1M"],
                    ["cache", "Cached input %"],
                    ["batch", "Batch requests %"],
                    ["route", "Routed requests % (100 = full switch)"],
                  ] as const
                ).map(([k, label]) => (
                  <div className="field" key={k}>
                    <label htmlFor={k + i}>{label}</label>
                    <input
                      id={k + i}
                      type="number"
                      required
                      step={
                        k.includes("Price") || k.startsWith("alternative")
                          ? "any"
                          : 1
                      }
                      min={
                        k === "requests"
                          ? 1
                          : k.includes("Price") || k.startsWith("alternative")
                            ? 0.000001
                            : 0
                      }
                      max={
                        ["cache", "batch", "route"].includes(k)
                          ? 100
                          : k === "requests"
                            ? 1e10
                            : 100000
                      }
                      value={r[k]}
                      onChange={(e) =>
                        update(
                          i,
                          k,
                          Math.max(
                            0,
                            Math.min(
                              ["cache", "batch", "route"].includes(k)
                                ? 100
                                : Infinity,
                              Number(e.target.value),
                            ),
                          ),
                        )
                      }
                    />
                  </div>
                ))}
              </div>
              <label>
                <input
                  type="checkbox"
                  checked={r.commitment}
                  onChange={(e) => update(i, "commitment", e.target.checked)}
                />{" "}
                Apply 20% committed-capacity discount
              </label>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRows(rows.filter((_, n) => i !== n))}
                >
                  Remove workload
                </button>
              )}
            </div>
          ))}
          <div className="hero-actions">
            <button
              type="button"
              className="text-button"
              disabled={rows.length >= 20}
              onClick={() => setRows([...rows, { ...fresh }])}
            >
              + Add workload
            </button>
            <button type="submit" className="primary">
              Calculate savings →
            </button>
          </div>
        </form>
        {show && (
          <section className="workspace results">
            <h2>Your savings report</h2>
            <div className="metrics">
              {[
                ["Current monthly", sum.current],
                ["Optimized monthly", sum.optimized],
                ["Monthly savings", sum.savings],
                ["Annual savings", sum.annual],
              ].map(([k, v]) => (
                <div className="result-card" key={String(k)}>
                  <span>{k}</span>
                  <strong>{money(Number(v))}</strong>
                </div>
              ))}
            </div>
            <Dashboard rows={rows} />
            <Share
              key={JSON.stringify(rows)}
              summary={{ current_cost: sum.current, optimized: sum.optimized }}
            />
            <p>
              Route 100% for a full switch. Cache reads and batch discounts
              apply only where listed, in sequence. Custom models receive
              neither. Edited rates retain the selected model’s discount ratios.
              Excludes cache writes and storage. Confirm eligibility, context
              limits and quality. DeepSeek uses peak rates. Hosted Llama uses
              Google Cloud.
            </p>
          </section>
        )}
      </main>
      <footer>LLM Cost Optimizer</footer>
    </div>
  );
}
createRoot(document.getElementById("root") ?? document.body).render(
  new URLSearchParams(location.search).has("report") ? (
    <PublicReport
      id={new URLSearchParams(location.search).get("report") ?? ""}
    />
  ) : (
    <App />
  ),
);
