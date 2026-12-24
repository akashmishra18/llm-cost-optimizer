import { tasks, qualities } from "../../backend/src/options";
import { Share, api } from "./Share";
import prices from "./prices.json";
import { Dashboard } from "./Dashboard";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Sparkles,
  Check,
  Info,
  PenLine,
  ExternalLink,
} from "lucide-react";
import { providers, Provider } from "./Landing";
import { calculate, type Workload } from "./calculator";
import { SummaryCards } from "./Dashboard";
type Row = Workload & { provider: string; model: string; alternative: string };
const blank: Row = {
  task: tasks[0],
  quality: qualities[1],
  automatic: true,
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
const paths = ["#calculator", "#details", "#review", "#results"];
export function Workspace({ step }: { step: number }) {
  const [description, setDescription] = useState(() => {
      try {
        return sessionStorage.getItem("description") || "";
      } catch {
        return "";
      }
    }),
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
      setActive(0);
      setRows(
        data.workloads.map((w: Partial<Row>) => {
          const p = prices.find(
            (x) => x.model.toLowerCase() === w.model?.toLowerCase(),
          );
          const base = p
            ? selectPrice(fresh, p)
            : {
                ...fresh,
                provider: w.provider || fresh.provider,
                model: w.model || "",
                inputPrice: 0,
                outputPrice: 0,
              };
          const inferred = [
            ...new Set([
              ...(w.inferred ?? []),
              ...Object.entries(w)
                .filter(([, v]) => v == null)
                .map(([k]) => k),
            ]),
          ];
          return {
            ...base,
            task: w.task ?? tasks[0],
            quality: w.quality ?? qualities[1],
            requests: w.requests ?? 0,
            input: w.input ?? 0,
            output: w.output ?? 0,
            cache: w.cache ?? 0,
            batch: w.batch ?? 0,
            inferred,
          };
        }),
      );
      setStatus("Review and edit the extracted values below.");
    } catch (e) {
      setStatus(
        (e instanceof Error ? e.message : "Extraction failed") +
          " Enter values manually below.",
      );
    }
  }
  const [rows, setRows] = useState<Row[]>(() => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("workloads-v1") || "null",
        );
        if (Array.isArray(saved) && saved.length && saved.length <= 20)
          return saved;
      } catch {}
      return [fresh];
    }),
    [active, setActive] = useState(0);
  useEffect(() => {
    try {
      localStorage.setItem("workloads-v1", JSON.stringify(rows));
    } catch {}
  }, [rows]);

  const r = rows[active] ?? rows[0];
  function patch(changes: Partial<Row>) {
    setRows(
      rows.map((item, i) =>
        i === active
          ? {
              ...item,
              ...changes,
              inferred: item.inferred?.filter((k) => !(k in changes)),
            }
          : item,
      ),
    );
  }
  function pick(p: (typeof prices)[number], alt = false) {
    const next = selectPrice(r, p, alt);
    if (alt)
      patch({
        alternative: next.alternative,
        alternativeInput: next.alternativeInput,
        alternativeOutput: next.alternativeOutput,
      });
    else
      patch({
        provider: next.provider,
        model: next.model,
        inputPrice: next.inputPrice,
        outputPrice: next.outputPrice,
      });
  }
  const invalid = rows.findIndex((item) => !valid(item));
  const page = step === 3 && invalid >= 0 ? 2 : step;
  const busy = status === "Extracting…";
  const model = prices.find((p) => p.model === r.model);
  const mark = (key: string) =>
    r.inferred?.includes(key) ? (
      <small className="tag">
        <Sparkles />
        Inferred
      </small>
    ) : null;
  function num(
    key:
      | "requests"
      | "input"
      | "output"
      | "inputPrice"
      | "outputPrice"
      | "alternativeInput"
      | "alternativeOutput",
    name: string,
  ) {
    const isRate = key.includes("Price") || key.startsWith("alternative");
    return (
      <label>
        {name}
        {mark(key)}
        <input
          type="number"
          min={isRate ? 0.000001 : key === "requests" ? 1 : 0}
          max={key === "requests" ? 1e10 : 100000}
          step={isRate ? "any" : 1}
          required
          value={Number.isFinite(r[key]) ? r[key] : ""}
          onChange={(e) => patch({ [key]: e.target.valueAsNumber })}
        />
      </label>
    );
  }
  function range(key: "cache" | "batch" | "route", name: string, hint: string) {
    return (
      <div className="slider">
        <div className="between">
          <label htmlFor={key}>
            {name} {mark(key)}
          </label>
          <span className="row">
            <input
              type="number"
              aria-label={`${name} percentage`}
              min={0}
              max={100}
              value={Number.isFinite(r[key]) ? r[key] : ""}
              required
              onChange={(e) => patch({ [key]: e.target.valueAsNumber })}
            />
            %
          </span>
        </div>
        <p id={`${key}-hint`}>{hint}</p>
        <input
          aria-describedby={`${key}-hint`}
          type="range"
          id={key}
          min={0}
          max={100}
          value={r[key] || 0}
          onChange={(e) => patch({ [key]: +e.target.value })}
        />
      </div>
    );
  }
  function edit(i: number, to = 0) {
    setActive(i);
    location.hash = paths[to];
    window.scrollTo(0, 0);
  }
  const costs = page === 3 ? rows.map(calculate) : [];
  const sum = {
    current: costs.reduce((a, x) => a + x.current, 0),
    optimized: costs.reduce((a, x) => a + x.optimized, 0),
  };
  if (page === 3)
    return (
      <div className="wrap workspace">
        <div className="between heading">
          <div>
            <small className="over">
              Cost analysis · {rows.length} workload{rows.length > 1 ? "s" : ""}
            </small>
            <h1>Your savings report</h1>
          </div>
          <div className="row">
            <a href="#review" className="secondary">
              <PenLine />
              Edit inputs
            </a>
            <button
              type="button"
              className="primary"
              onClick={() => document.getElementById("share")?.scrollIntoView()}
            >
              Share report
              <ArrowRight />
            </button>
          </div>
        </div>
        <SummaryCards {...sum} />
        <Dashboard rows={rows} />
        <div id="share">
          <Share
            key={JSON.stringify(rows)}
            summary={{
              lines: rows.map((r) => {
                const x = calculate(r);
                const safe = (m: string) =>
                  prices.find((p) => p.model === m)?.model ?? "Custom";
                return {
                  model: safe(r.model),
                  target: safe(x.target),
                  requests: r.requests,
                  input: r.input,
                  output: r.output,
                  savings: x.savings,
                  percent: x.percent,
                };
              }),
              current_cost: sum.current,
              optimized: sum.optimized,
            }}
          />
        </div>
        <details className="panel">
          <summary>How we calculate savings</summary>
          <p>
            For manual routing, turn off automatic switching. Route only your
            measured share of easy requests. Ineligible alternatives stay on the
            current model. A 100% switch replaces routing. Apply prefix reads
            first, then batch on the balance, then commitment to avoid double
            counting. Cache reads and batch discounts apply only where listed,
            in sequence. Custom models receive neither. Edited rates retain the
            selected model’s discount ratios. For paid writes assume one warmup
            per ten requests, rounded up. Other providers assume warm prefixes.
            Excludes storage. Confirm eligibility, context limits and quality.
            DeepSeek uses peak rates. Hosted Llama uses Google Cloud.
          </p>
        </details>
      </div>
    );
  return (
    <div className="wrap workspace setup">
      <nav className="steps" aria-label="Configuration progress">
        {["Select models", "Usage & preferences", "Review"].map((label, i) => (
          <button
            type="button"
            disabled={busy}
            key={label}
            aria-current={page === i ? "step" : undefined}
            onClick={() => edit(active, i)}
          >
            <span>{i + 1}</span>
            {label}
          </button>
        ))}
      </nav>
      <div className="heading">
        <small className="over">Step 0{page + 1} / 03</small>
        <h1>
          {
            [
              "Configure your workloads",
              "Fine-tune your usage",
              "Review your inputs",
            ][page]
          }
        </h1>
        <p>
          {
            [
              "Describe your stack with Gemini or select a provider and model below.",
              "Set the volumes and quality requirements for each workload.",
              "Check every workload before calculating your savings.",
            ][page]
          }
        </p>
      </div>
      {page === 0 && (
        <section className="panel intake">
          <label htmlFor="description" className="row">
            <Sparkles />
            Describe your workload
          </label>
          <textarea
            id="description"
            maxLength={4000}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              try {
                sessionStorage.setItem("description", e.target.value);
              } catch {}
            }}
            placeholder="We run 40,000 support chats per month with Claude Sonnet 4.6. Our prompts average 800 tokens and responses average 250…"
          />
          <div className="between">
            <p>
              Gemini replaces the workloads below. Review inferred values before
              calculating.
            </p>
            <button
              type="button"
              className="primary"
              disabled={
                !description.trim() ||
                busy ||
                new TextEncoder().encode(description).length > 4000
              }
              onClick={extract}
            >
              <Sparkles />
              {busy ? status : "Extract with Gemini"}
            </button>
          </div>
          {new TextEncoder().encode(description).length > 4000 && (
            <p role="alert">Shorten the description to 4,000 UTF-8 bytes.</p>
          )}
          {busy && <div className="skeleton" />}
          <p
            role="status"
            className={
              status.includes("manual")
                ? "error"
                : status.startsWith("Review")
                  ? "success"
                  : ""
            }
          >
            {status}
          </p>
        </section>
      )}
      {page !== 2 ? (
        <>
          <div className="between tabs">
            <div className="row">
              {rows.map((item, i) => (
                <button
                  type="button"
                  disabled={busy}
                  aria-pressed={active === i}
                  key={i}
                  onClick={() => setActive(i)}
                >
                  Workload {i + 1}
                  {item.inferred && <Sparkles />}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={busy || rows.length >= 20}
              className="text"
              onClick={() => {
                setRows([...rows, fresh]);
                edit(rows.length);
              }}
            >
              <Plus />
              Add workload
            </button>
          </div>
          <fieldset className="panel" disabled={busy}>
            <div className="between">
              <h2>Workload {active + 1}</h2>
              <small className="tag">
                {r.inferred ? "Gemini intake" : "Manual input"}
              </small>
              {rows.length > 1 && (
                <button
                  type="button"
                  className="icon"
                  aria-label="Remove workload"
                  onClick={() => {
                    setRows(rows.filter((_, i) => i !== active));
                    setActive(Math.max(0, active - 1));
                  }}
                >
                  <Trash2 />
                </button>
              )}
            </div>
            {r.inferred?.length ? (
              <p className="notice">
                Inferred or defaulted · {r.inferred.join(", ")}
              </p>
            ) : null}
            {page === 0 ? (
              <>
                <h3>Provider {mark("provider")}</h3>
                <div className="choices">
                  {providers.map((name) => (
                    <button
                      type="button"
                      aria-pressed={name === r.provider}
                      key={name}
                      onClick={() => {
                        const p = prices.find((x) => x.provider === name);
                        if (p) pick(p);
                      }}
                    >
                      <Provider name={name} />
                    </button>
                  ))}
                </div>
                <h3>Current model {mark("model")}</h3>
                <p>Standard USD rates per million tokens</p>
                <div className="choices models">
                  {prices
                    .filter((p) => p.provider === r.provider)
                    .map((p) => (
                      <button
                        type="button"
                        key={p.model}
                        aria-pressed={p.model === r.model}
                        onClick={() => pick(p)}
                      >
                        <small>
                          {p.provider} · {p.tier}
                        </small>
                        <b>
                          {p.model}
                          {p.model === r.model && <Check />}
                        </b>
                        <span>
                          ${p.inputPrice} in · ${p.outputPrice} out
                        </span>
                      </button>
                    ))}
                  <button
                    type="button"
                    aria-pressed={!model}
                    onClick={() =>
                      patch({ model: "", inputPrice: 0, outputPrice: 0 })
                    }
                  >
                    <Plus />
                    Custom model
                  </button>
                </div>
                {!model ? (
                  <label>
                    Custom model name
                    <input
                      maxLength={200}
                      value={r.model}
                      onChange={(e) => patch({ model: e.target.value })}
                    />
                  </label>
                ) : (
                  <a
                    className="text"
                    href={model.source}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Pricing checked {model.verified}
                    <ExternalLink />
                  </a>
                )}
                <div className="two">
                  {num("inputPrice", "Input $ / 1M")}
                  {num("outputPrice", "Output $ / 1M")}
                </div>
              </>
            ) : (
              <>
                <div className="two">
                  <label>
                    Task type {mark("task")}
                    <select
                      value={r.task}
                      onChange={(e) =>
                        patch({ task: e.target.value as Row["task"] })
                      }
                    >
                      {tasks.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <div>
                    <label htmlFor="quality" className="inline">
                      Quality requirement {mark("quality")}
                    </label>{" "}
                    <button
                      type="button"
                      aria-describedby="quality-help"
                      className="help"
                      aria-label="Quality guidance"
                    >
                      <Info />
                      <span role="tooltip" id="quality-help">
                        Cheapest considers all tiers. Good enough starts at tier
                        2. Frontier requires tier 3 for this task.
                      </span>
                    </button>
                    <select
                      id="quality"
                      value={r.quality}
                      onChange={(e) =>
                        patch({ quality: e.target.value as Row["quality"] })
                      }
                    >
                      {qualities.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="three">
                  {num("requests", "Monthly requests")}
                  {num("input", "Input tokens / request")}
                  {num("output", "Output tokens / request")}
                </div>
                <h3>Optimization settings</h3>
                {range(
                  "cache",
                  "Repeated input prefix",
                  "The part of each prompt shared across requests.",
                )}
                {range(
                  "batch",
                  "Requests that can wait 24 hours",
                  "Include offline jobs that can use batch pricing.",
                )}
                <label className="check">
                  <input
                    type="checkbox"
                    checked={r.automatic}
                    onChange={(e) => patch({ automatic: e.target.checked })}
                  />
                  Automatically switch to the cheapest qualifying model if lower
                  priced
                </label>
                {!r.automatic && (
                  <>
                    <label>
                      Alternative model
                      <select
                        value={
                          prices.some((p) => p.model === r.alternative)
                            ? r.alternative
                            : ""
                        }
                        onChange={(e) => {
                          const p = prices.find(
                            (x) => x.model === e.target.value,
                          );
                          if (p) pick(p, true);
                          else
                            patch({
                              alternative: "",
                              alternativeInput: 0,
                              alternativeOutput: 0,
                            });
                        }}
                      >
                        <option value="">Custom model</option>
                        {prices.map((p) => (
                          <option key={p.model} value={p.model}>
                            {p.provider} · {p.model}
                          </option>
                        ))}
                      </select>
                    </label>
                    {!prices.some((p) => p.model === r.alternative) && (
                      <label>
                        Custom alternative
                        <input
                          maxLength={200}
                          value={r.alternative}
                          onChange={(e) =>
                            patch({ alternative: e.target.value })
                          }
                        />
                      </label>
                    )}
                    <div className="two">
                      {num("alternativeInput", "Alternative input $ / 1M")}
                      {num("alternativeOutput", "Alternative output $ / 1M")}
                    </div>
                    {range(
                      "route",
                      "Routed requests",
                      "Use your measured share of easy requests. At 100% the model is replaced. Untiered or ineligible models cannot receive traffic.",
                    )}
                  </>
                )}
                <label className="check">
                  <input
                    type="checkbox"
                    checked={r.commitment}
                    onChange={(e) => patch({ commitment: e.target.checked })}
                  />
                  Apply Meterline’s assumed 20% committed-capacity discount
                </label>
              </>
            )}
          </fieldset>
        </>
      ) : (
        rows.map((item, i) => (
          <article className="panel" key={i}>
            <div className="between">
              <h2>
                {i + 1}. {item.model || "Select a model"}
              </h2>
              <button type="button" className="text" onClick={() => edit(i)}>
                <PenLine />
                Edit model
              </button>
            </div>
            <p>
              {item.provider} · ${item.inputPrice} in / ${item.outputPrice} out
              per million
            </p>
            <h3>
              {item.task} · {item.quality}
            </h3>
            <p>
              {item.requests?.toLocaleString()} requests/month · {item.input}{" "}
              input / {item.output} output tokens each
            </p>
            <p>
              {item.cache}% repeated · {item.batch}% batch ·{" "}
              {item.automatic
                ? "Automatic selection"
                : item.route +
                  "% to " +
                  item.alternative +
                  " ($" +
                  item.alternativeInput +
                  " / $" +
                  item.alternativeOutput +
                  ")"}{" "}
              · {item.commitment ? "20% commitment" : "No commitment"}
            </p>
            {item.inferred?.length ? (
              <p className="notice">
                Check inferred values · {item.inferred.join(", ")}
              </p>
            ) : null}
            <button className="text" type="button" onClick={() => edit(i, 1)}>
              Edit usage
              <PenLine />
            </button>
            {!valid(item) && (
              <p role="alert">
                Check model names, positive rates, requests, tokens and
                percentages.
              </p>
            )}
          </article>
        ))
      )}
      <div className="between controls">
        <p className="row">
          <Info />
          Workload fields are saved on this device.
        </p>
        <div className="row">
          {page > 0 && (
            <a className="secondary" href={paths[page - 1]}>
              <ArrowLeft />
              Back
            </a>
          )}
          <button
            type="button"
            className="primary"
            disabled={busy || (page === 2 && invalid >= 0)}
            onClick={() => edit(active, page + 1)}
          >
            {
              ["Continue to usage", "Review workloads", "Calculate savings"][
                page
              ]
            }
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
function valid(r: Row) {
  const count = (n: number, max = 100000) =>
    Number.isInteger(n) && n >= 0 && n <= max;
  const rate = (n: number) => n >= 0.000001 && n <= 100000;
  return (
    !!r.model.trim() &&
    rate(r.inputPrice) &&
    rate(r.outputPrice) &&
    count(r.requests, 1e10) &&
    r.requests > 0 &&
    count(r.input) &&
    count(r.output) &&
    r.input + r.output > 0 &&
    count(r.cache, 100) &&
    count(r.batch, 100) &&
    (r.automatic ||
      (!!r.alternative.trim() &&
        rate(r.alternativeInput) &&
        rate(r.alternativeOutput) &&
        count(r.route, 100)))
  );
}
