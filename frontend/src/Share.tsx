import { useState, useEffect } from "react";
import { usd } from "./Dashboard";
export const api = import.meta.env.VITE_API_URL || "";
type Summary = { current_cost: number; optimized: number };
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
  async function submit() {
    setBusy(true);
    setStatus("");
    try {
      if (!id) setId((await request("", summary)).id);
      else {
        await request(`/${id}/email`, { email });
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
      <h3>Share a summary</h3>
      <p>
        Anyone with this link can see cost totals and savings. Workload details
        stay private.
      </p>
      {id && (
        <>
          <a href={`/?report=${id}`}>
            {location.origin}/?report={id}
          </a>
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
          <p>Your email is saved privately for delivery.</p>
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
