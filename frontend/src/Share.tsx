import { useState, useEffect } from "react";
import { usd } from "./Dashboard";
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
      if (!id) setId((await request("", summary)).id);
      else {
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
      className="field"
    >
      <h3>
        {delta > 1000
          ? "Capture your savings with Meterline"
          : delta < 50
            ? "Limited savings at these settings"
            : "Share a summary"}
      </h3>
      {(delta > 1000 || delta < 50) && (
        <label>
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
          — create a link and send the email form to register interest.
        </label>
      )}
      <p>
        Anyone with this link can see catalog models, token volumes, requests
        and savings. Contact fields and custom names stay private.
      </p>
      {id && (
        <>
          <a href={link}>{new URL(link, location.origin).href}</a>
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
              onChange={(e) => setContact({ ...contact, band: e.target.value })}
            >
              {["", "<$1k", "$1k–10k", "$10k+"].map((v) => (
                <option key={v} value={v}>
                  {v || "Prefer not to say"}
                </option>
              ))}
            </select>
          </label>
          <p>
            We store these details privately for delivery and any follow-up you
            request.
          </p>
        </>
      )}
      <button type="submit" className="primary" disabled={busy}>
        {busy ? "Working…" : id ? "Email report" : "Save and create link"}
      </button>
      <p role="status">{status}</p>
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
    <main className="app py-16">
      <section className="workspace results">
        <h2>Shared LLM cost estimate</h2>
        {data ? (
          <>
            <h3>Monthly spend</h3>
            {usd(data.current_cost)} → {usd(data.optimized)}
            {data.lines?.map((line, i) => (
              <article key={i}>
                <h3>
                  {line.model} → {line.target} ({line.percent}%)
                </h3>
                {line.requests.toLocaleString()} requests/month · {line.input}{" "}
                input and {line.output} output tokens per request ·{" "}
                {usd(line.savings)} saved/month
              </article>
            ))}
            <h3>Annual savings</h3>
            {usd(12 * (data.current_cost - data.optimized))}
          </>
        ) : (
          status
        )}
        <p>
          <a href="/">Calculate your own savings</a>
        </p>
      </section>
    </main>
  );
}
