import { Copy, Share2, ArrowRight, Mail } from "lucide-react";
import { useState, useEffect } from "react";
import { usd, SummaryCards } from "./Dashboard";
export const api = import.meta.env.VITE_API_URL || "";
type Summary = {
  lines: {
    model: string;
    target: string;
    requests: number;
    input: number;
    output: number;
    savings: number;
    percent: number;
  }[];
  current_cost: number;
  optimized: number;
};
async function request(path: string, body?: object) {
  const r = await fetch(
    `${api}/api/reports${path}`,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const result = await r.json();
  if (!r.ok) throw Error(result.error);
  return result;
}
export function Share({ summary }: { summary: Summary }) {
  const [id, setId] = useState(""),
    [email, setEmail] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  const [contact, setContact] = useState({
    company: "",
    role: "",
    band: "",
    interest: "report",
  });
  const delta = summary.current_cost - summary.optimized;
  const link = `${api}/api/reports/${id}/share`;
  async function submit() {
    setBusy(true);
    setStatus("");
    try {
      if (!id) {
        setId((await request("", summary)).id);
        setStatus("Your public link is ready.");
      } else {
        await request(`/${id}/email`, { email, ...contact });
        setStatus("Email accepted for delivery.");
      }
    } catch (e) {
      setStatus(
        e instanceof Error ? e.message : "Unable to connect. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="panel share"
    >
      <small className="over">Share & follow up</small>
      <h2>
        {delta > 1000
          ? "Capture your savings with Meterline"
          : delta < 50
            ? "Limited savings at these settings"
            : "Share a summary"}
      </h2>
      {(delta > 1000 || delta < 50) && (
        <label className="check">
          <input
            type="checkbox"
            checked={contact.interest !== "report"}
            onChange={(e) =>
              setContact({
                ...contact,
                interest: e.target.checked
                  ? delta > 1000
                    ? "call"
                    : "alerts"
                  : "report",
              })
            }
          />{" "}
          {delta > 1000
            ? "Request a Meterline call"
            : "Tell me when prices drop for my stack"}{" "}
          <small>
            Submit your email below after creating the link to register
            interest.
          </small>
        </label>
      )}
      <p>
        Anyone with this link can see catalog models, token volumes, requests
        and savings. Contact fields and custom names stay private.
      </p>
      {id && (
        <>
          <div className="between copyLink">
            <a href={link}>{new URL(link, location.origin).href}</a>
            <button
              type="button"
              className="secondary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    new URL(link, location.origin).href,
                  );
                  setStatus("Link copied.");
                } catch {
                  setStatus("Select the link to copy it manually.");
                }
              }}
            >
              <Copy />
              Copy link
            </button>
          </div>
          <label>
            Email me this report
            <input
              required
              type="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <div className="three">
            {(["company", "role"] as const).map((k) => (
              <label key={k}>
                Optional {k}
                <input
                  maxLength={k === "company" ? 120 : 80}
                  value={contact[k]}
                  onChange={(e) =>
                    setContact({ ...contact, [k]: e.target.value })
                  }
                />
              </label>
            ))}
            <label>
              Monthly spend (optional)
              <select
                value={contact.band}
                onChange={(e) =>
                  setContact({ ...contact, band: e.target.value })
                }
              >
                {["", "<$1k", "$1k–10k", "$10k+"].map((v) => (
                  <option key={v} value={v}>
                    {v || "Prefer not to say"}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p>
            We store these details privately for delivery and any follow-up you
            request.
          </p>
        </>
      )}
      <button type="submit" className="primary" disabled={busy}>
        {id ? <Mail /> : <Share2 />}
        {busy ? "Working…" : id ? "Email report" : "Save and create link"}
      </button>
      <p
        role="status"
        className={/accepted|ready|copied/.test(status) ? "success" : "error"}
      >
        {status}
      </p>
    </form>
  );
}
export function PublicReport({ id }: { id: string }) {
  const [data, set] = useState<Summary>(),
    [status, message] = useState("Loading report…");
  useEffect(() => {
    request(`/${encodeURIComponent(id)}`)
      .then(set)
      .catch(() => message("Report unavailable. Check your link or retry."));
  }, [id]);
  return (
    <div className="wrap workspace">
      <section>
        <div className="heading">
          <small className="over">Meterline · Shared report</small>
          <h1>LLM cost assessment</h1>
          <p>Projected costs based on submitted monthly usage.</p>
        </div>
        {data ? (
          <>
            <SummaryCards
              current={data.current_cost}
              optimized={data.optimized}
            />
            <h2 className="sectionTitle">Workload summary</h2>
            {!data.lines?.length && <p>No workload details were shared.</p>}
            {data.lines?.map((line, i) => (
              <article className="panel" key={i}>
                <div className="between">
                  <small className="over">Workload {i + 1}</small>
                  <b className={line.savings >= 0 ? "gain" : "error"}>
                    {usd(line.savings)} savings / month
                  </b>
                </div>
                <h3 className="row">
                  {line.model}
                  {line.percent > 0 && (
                    <>
                      <ArrowRight />
                      {line.target}
                    </>
                  )}
                </h3>
                <p>
                  {line.percent === 100
                    ? "Switch all requests to the recommended model."
                    : line.percent > 0
                      ? `Route ${Number(line.percent.toFixed(2))}% of requests to the alternative.`
                      : "Keep the current model."}
                </p>
                <div className="three publicVolumes">
                  <span>
                    Monthly requests<b>{line.requests.toLocaleString()}</b>
                  </span>
                  <span>
                    Input tokens / request<b>{line.input.toLocaleString()}</b>
                  </span>
                  <span>
                    Output tokens / request<b>{line.output.toLocaleString()}</b>
                  </span>
                </div>
              </article>
            ))}
          </>
        ) : (
          <div
            role="status"
            className={
              status.startsWith("Loading") ? "panel skeleton" : "panel error"
            }
          >
            {status}
          </div>
        )}
        <p>
          <a className="primary" href="/#calculator">
            Calculate your own savings
          </a>
        </p>
      </section>
    </div>
  );
}
