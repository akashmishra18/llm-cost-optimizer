import { useRef, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  FileChartColumn,
  SlidersHorizontal,
  X,
} from "lucide-react";
const steps = [
  {
    icon: SlidersHorizontal,
    title: "Describe your workload",
    summary:
      "Enter your usage or let Gemini turn a description into editable inputs.",
    detail:
      "Start with a typical month. Choose your provider and model, then enter request volume and average input and output tokens. Add a separate workload for each job so a support chatbot and a nightly tagging task can use different settings.",
    tip: "Try describing both jobs in one sentence. Gemini flags estimated values so you can correct them before calculating.",
  },
  {
    icon: Boxes,
    title: "Set your quality bar",
    summary:
      "Choose the tasks that need a frontier model and the ones that can run on less.",
    detail:
      "Pick the task and the minimum quality you need. Meterline filters alternatives using a separate quality tier for each task. Keep complex reasoning on frontier models, or consider smaller models for straightforward classification.",
    tip: "For manual routing, start with the share of requests you already know are simple. Test those examples before moving traffic.",
  },
  {
    icon: FileChartColumn,
    title: "Review your savings",
    summary:
      "See monthly costs side by side and share a report with your team.",
    detail:
      "Compare current and optimized spend, then switch between monthly and annual savings. The breakdown shows how model choice, routing, caching, batch processing and optional committed capacity affect your estimate.",
    tip: "Share a link with your team to review model names, volumes and savings. Your email, company and custom model names stay private.",
  },
];
function StepCard({ index }: { index: number }) {
  const { icon: Icon, title, summary, detail, tip } = steps[index];
  const card = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const motion = useRef<Animation | null>(null);
  const photo = `/photos/${index + 4}.jpg`;
  function open() {
    const box = dialog.current,
      source = card.current;
    if (!box || !source || box.open) return;
    trigger.current?.focus({ preventScroll: true });
    const from = source.getBoundingClientRect();
    box.showModal();
    box.scrollTop = 0;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = box.getBoundingClientRect();
    const dx = from.left + from.width / 2 - to.left - to.width / 2;
    const dy = from.top + from.height / 2 - to.top - to.height / 2;
    motion.current = box.animate(
      [
        {
          transform: `translate(${dx}px,${dy}px) scale(${from.width / to.width},${from.height / to.height})`,
          opacity: 0.5,
        },
        { transform: "translate(0,0) scale(1)", opacity: 1 },
      ],
      { duration: 420, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" },
    );
  }
  function dismiss() {
    const box = dialog.current,
      anim = motion.current;
    if (!box?.open || box.dataset.closing) return;
    if (!anim || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      box.close();
      return;
    }
    box.dataset.closing = "true";
    anim.onfinish = () => {
      box.close();
      anim.cancel();
      motion.current = null;
      delete box.dataset.closing;
    };
    anim.playbackRate = -1.65;
    anim.play();
  }
  useEffect(() => {
    const box = dialog.current;
    function outside(e: MouseEvent) {
      if (e.target === box) dismiss();
    }
    box?.addEventListener("click", outside);
    return () => box?.removeEventListener("click", outside);
  }, []);
  return (
    <>
      <article className="panel photo" ref={card}>
        <div className="photoFrame">
          <img alt="" src={photo} loading="lazy" width="860" height="540" />
        </div>
        <div className="between">
          <Icon />
          <small>0{index + 1}</small>
        </div>
        <h3>
          <button
            type="button"
            className="expandStep"
            ref={trigger}
            aria-haspopup="dialog"
            onClick={open}
          >
            {title}
            <ArrowUpRight />
          </button>
        </h3>
        <p>{summary}</p>
      </article>
      <dialog
        className="stepDetail"
        ref={dialog}
        aria-labelledby={`step-${index}`}
        onCancel={(e) => {
          e.preventDefault();
          dismiss();
        }}
      >
        <div className="detailBody">
          <img src={photo} width="860" height="540" alt="" loading="lazy" />
          <button
            className="icon closeDetail"
            type="button"
            aria-label="Close details"
            onClick={dismiss}
          >
            <X />
          </button>
          <div className="detailCopy">
            <small className="over row">
              <Icon />
              Step 0{index + 1} / 03
            </small>
            <h2 id={`step-${index}`}>{title}</h2>
            <p>{detail}</p>
            <aside>{tip}</aside>
            <a className="primary" href="#calculator">
              Analyze Your Workload <ArrowRight />
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
export function HowItWorks() {
  return (
    <section className="wrap blockArea" id="how">
      <small className="over">How it works</small>
      <h2>From usage to savings in three steps.</h2>
      <div className="three">
        {steps.map((step, i) => (
          <StepCard key={step.title} index={i} />
        ))}
      </div>
    </section>
  );
}
