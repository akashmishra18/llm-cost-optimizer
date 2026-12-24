import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Moon, Sun, ArrowRight, Menu } from "lucide-react";
import { Landing, Logo } from "./Landing";
import { PublicReport } from "./Share";
import { Workspace } from "./Workspace";
import "./styles.css";
function App() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function feedback(event: MouseEvent) {
      if (reduced.matches || !(event.target instanceof Element)) return;
      const control = event.target.closest(
        'button:not(:disabled),a,summary,input[type="checkbox"]',
      );
      if (!control || control.classList.contains("expandStep")) return;
      control.animate(
        [{ scale: "1" }, { scale: ".955", offset: 0.34 }, { scale: "1" }],
        { duration: 245, easing: "ease-out" },
      );
    }
    document.addEventListener("click", feedback, true);
    return () => document.removeEventListener("click", feedback, true);
  }, []);
  const id = new URLSearchParams(location.search).get("report");
  const [hash, setHash] = useState(location.hash),
    [menu, toggle] = useState(false),
    [dark, setDark] = useState(() => {
      try {
        return localStorage.getItem("theme") !== "light";
      } catch {
        return false;
      }
    });
  useEffect(() => {
    function change() {
      setHash(location.hash);
      toggle(false);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const step = ["#calculator", "#details", "#review", "#results"].indexOf(hash);
  useEffect(() => {
    document.title = `${
      id !== null
        ? "Shared report"
        : step === 3
          ? "Savings report"
          : step >= 0
            ? "Configure workload"
            : "LLM Cost Optimizer"
    } · Meterline`;
    if (step >= 0 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelector("main")?.animate(
        [
          { opacity: 0.4, translate: "0 10px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 260, easing: "ease-out" },
      );
    }
    const anchor = document.getElementById(hash.slice(1));
    if (anchor)
      anchor.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
      });
    else {
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus({ preventScroll: true });
    }
  }, [hash, id, step]);
  return (
    <div
      className={`site ${dark ? "dark" : ""} ${step < 0 && id === null ? "home" : ""}`}
    >
      <header>
        <nav className="wrap between">
          <Logo />
          <div className={menu ? "links open" : "links"} id="navigation">
            <a href="/#product">Product</a>
            <a href="/#how">How it works</a>
            <a href="/#features">Features</a>
            <a href="/#providers">Providers</a>
          </div>
          <div className="row">
            <button
              className="icon"
              type="button"
              aria-label="Toggle dark mode"
              aria-pressed={dark}
              onClick={() => {
                setDark(!dark);
                try {
                  localStorage.setItem("theme", dark ? "light" : "dark");
                } catch {}
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <a className="primary compact" href="/#calculator">
              {step >= 0 ? "Workloads" : "Get started"}
              <ArrowRight />
            </a>
            <button
              type="button"
              className="icon mobile"
              aria-label="Navigation"
              aria-expanded={menu}
              aria-controls="navigation"
              onClick={() => toggle(!menu)}
            >
              <Menu />
            </button>
          </div>
        </nav>
      </header>
      <main tabIndex={-1}>
        {id !== null ? (
          <PublicReport id={id} />
        ) : step < 0 ? (
          <Landing />
        ) : (
          <Workspace step={step} />
        )}
      </main>
      <footer>
        <div className="wrap between">
          <Logo />
          <p>LLM Cost Optimizer</p>
          <a href="/#how">How it works</a>
          <a href="/#calculator">Analyze workload</a>
        </div>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root") ?? document.body).render(<App />);
