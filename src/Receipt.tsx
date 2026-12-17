import { Progress } from "./Progress";
import { useState, useEffect } from "react";
import { createPortal, flushSync } from "react-dom";
import {
  Check,
  Download,
  Printer,
  Sparkles,
  ChevronDown,
  PenLine,
  ArrowUp,
} from "lucide-react";
import { label, duration, total, rank, type Report } from "./model";
import {
  dailyReading,
  summaryFields,
  forAnalysis,
  preferences,
} from "./insights";
import { ActionPlan, Experience, Reading } from "./Reflection";
import { ask, disclosure, useJob } from "./assistant";
import { Sheet, download, type Shared } from "./ui";
import { Sun } from "./Home";

export function Receipt({
  data,
  date,
  save,
  notify,
  close,
  ai,
  demoMode,
}: Shared & { close: () => void }) {
  const [r, set] = useState(data.reports[date]);
  const job = useJob();
  const [printing, setPrinting] = useState(false);
  const [inForm, setInForm] = useState(false);
  useEffect(() => {
    const form = document.getElementById("receiptForm")!;
    const dialog = form.closest("dialog")!;
    const adjust = () =>
      setInForm(
        form.getBoundingClientRect().top <
          dialog.getBoundingClientRect().top + dialog.clientHeight / 2,
      );
    dialog.addEventListener("scroll", adjust);
    return () => dialog.removeEventListener("scroll", adjust);
  }, []);
  useEffect(() => {
    const prepare = () => flushSync(() => setPrinting(true));
    const finish = () => setPrinting(false);
    window.addEventListener("beforeprint", prepare);
    window.addEventListener("afterprint", finish);
    return () => {
      window.removeEventListener("beforeprint", prepare);
      window.removeEventListener("afterprint", finish);
    };
  }, []);
  function jump(id: string) {
    const el = document.getElementById(id);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "start" });
  }
  const change = (patch: Partial<Report>) => {
    set({
      ...r,
      ...patch,
      analysis: undefined,
      reflection: undefined,
      insight: undefined,
      question: undefined,
    });
    job.setError("");
  };
  const invalid =
    r.unintentional != null &&
    (!Number.isInteger(r.unintentional) ||
      r.unintentional < 0 ||
      r.unintentional > total(r.apps));
  const badChecks =
    r.checks != null &&
    (!Number.isInteger(r.checks) || r.checks < 0 || r.checks > 9999);
  const error = invalid
    ? "Use whole minutes from 0 to " +
      total(r.apps) +
      " or leave the field blank."
    : badChecks
      ? "Use a whole number of checks between 0 and 9999."
      : r.analysis && !r.analysis.interpretation.trim()
        ? "Write an interpretation or remove the AI reflection."
        : "";
  const reading = r.analysis || dailyReading(r, data.priorities);
  const revise = (interpretation: string) => {
    if (r.analysis)
      set({ ...r, analysis: { ...r.analysis, interpretation, edited: true } });
  };
  const apps = rank(r.apps).map((a) => [a.name, duration(a.minutes)]);
  const fields = summaryFields(r);
  const when = label(date, { day: "numeric", month: "long", year: "numeric" });
  const kind = demoMode ? "Sample data" : "My data";
  const text = [
    "HOURS  /  Attention receipt",
    when + "  ·  " + kind,
    "",
    ...apps.map((row) => row.join("   ")),
    "",
    ...fields.map((row) => row.join("   ")),
    r.answer,
    r.value,
    r.reflection ? "Previous AI reflection · " + r.reflection : "",
    r.analysis
      ? r.analysis.edited
        ? "AI reflection · edited"
        : "AI reflection"
      : "Guided reflection",
    reading.observation,
    reading.interpretation,
    reading.limitation,
    "",
    data.action ? "My next step" : "Optional next step",
    data.action || reading.recommendation,
  ].join("\n");
  const rows = (start: number, end?: number) => (
    <dl>
      {fields.slice(start, end).map(([name, value], i) => (
        <div key={name} className={"spread field" + (start + i)}>
          <dt>{name}</dt>
          <dd>
            {(name === "Felt unintentional" && invalid) ||
            (name === "Times checked" && badChecks)
              ? "Check entry"
              : value}
          </dd>
        </div>
      ))}
    </dl>
  );
  const paper = (print = false) => (
    <article className="paper" id={print ? undefined : "preview"} tabIndex={-1}>
      <div className="spread">
        <strong className="logo">HOURS</strong>
        <Sun />
      </div>
      <div className="spread ticketDate">
        <small>{when}</small>
        <small>{kind}</small>
      </div>
      <div className="ticket">
        {apps.map(([name, value]) => (
          <div className="spread" key={name}>
            <span>{name}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
      {rows(0, 6)}
      {fields.length > 6 &&
        (print ? (
          rows(6)
        ) : (
          <details>
            <summary>
              Day details
              <ChevronDown size={16} />
            </summary>
            {rows(6)}
          </details>
        ))}
      {(r.answer || r.value) && (
        <div className="ticket notes">
          {r.answer && <p>{r.answer}</p>}
          {r.value && <p>{r.value}</p>}
        </div>
      )}
      {!error && (
        <Reading
          compact={!print && !r.analysis}
          result={reading}
          ai={!!r.analysis}
          edited={r.analysis?.edited}
        />
      )}
      {r.reflection && !r.analysis && (
        <div className="interpret">
          <h3>Previous AI reflection</h3>
          <p>{r.reflection}</p>
        </div>
      )}
      <div className="printOnly">
        <h3>{data.action ? "My next step" : "Optional next step"}</h3>
        <p>{data.action || reading.recommendation}</p>
      </div>
    </article>
  );
  return (
    <Sheet kind="receipt" title="Attention receipt" close={close}>
      <div className="receiptGrid">
        {paper()}
        <form
          id="receiptForm"
          tabIndex={-1}
          onSubmit={(e) => {
            e.preventDefault();
            if (error || job.pending) return;
            save({ reports: { ...data.reports, [date]: r } });
            close();
            notify("Receipt saved");
          }}
        >
          <fieldset className="stack" disabled={!!job.pending}>
            <div>
              <h3>How was your time?</h3>
              <small>
                Skip any question. Tap a rating again to clear it. Missing
                answers limit what HOURS can tell you.
              </small>
            </div>
            <Experience r={r} change={change} error={error} />
            {ai !== "local" && (
              <>
                <small>
                  {disclosure(
                    ai,
                    "your priorities, typical use, this day’s app minutes and answers",
                  )}
                </small>
                <button
                  type="button"
                  className="text"
                  disabled={!!error}
                  onClick={() =>
                    job.run(
                      "Interpreting your day…",
                      () =>
                        ask(ai, "receipt", {
                          ...preferences(data),
                          ...forAnalysis(r, true),
                        }),
                      (analysis) => {
                        set({ ...r, analysis, reflection: undefined });
                        jump("preview");
                      },
                    )
                  }
                >
                  <Sparkles size={17} />
                  {job.error
                    ? "Retry AI reflection"
                    : "Reflect with " +
                      (ai === "server" ? "Gemini" : "device AI")}
                </button>
              </>
            )}
            {r.analysis && (
              <details>
                <summary>
                  Review AI interpretation <ChevronDown size={17} />
                </summary>
                <label>
                  Interpretation
                  <textarea
                    value={r.analysis.interpretation}
                    required
                    rows={3}
                    maxLength={280}
                    onChange={(e) => revise(e.target.value)}
                  />
                </label>
                <small>
                  You can change the wording. Editing your answers clears this
                  analysis.
                </small>
                <button
                  type="button"
                  className="text"
                  onClick={() => set({ ...r, analysis: undefined })}
                >
                  Remove AI reflection
                </button>
              </details>
            )}
            <Progress pending={job.pending} />
            {job.error && (
              <p className="error" role="alert">
                {job.error}
              </p>
            )}
          </fieldset>
          {!error && (
            <ActionPlan
              action={data.action}
              suggestion={reading.recommendation}
              commit={(action) => {
                save({ action });
                notify(
                  action ? "Next step saved to Home" : "Next step removed",
                );
              }}
            />
          )}
        </form>
      </div>
      <div className="choices receiptTools">
        <button
          type="button"
          className="text jump"
          onClick={() => jump(inForm ? "preview" : "receiptForm")}
        >
          {inForm ? (
            <>
              <ArrowUp size={16} />
              Receipt
            </>
          ) : (
            <>
              <PenLine size={16} />
              Reflect
            </>
          )}
        </button>
        <button
          type="submit"
          form="receiptForm"
          className="btn"
          disabled={!!job.pending || !!error}
        >
          <Check size={17} />
          Save receipt
        </button>
        <button
          type="button"
          className="text getText"
          aria-label="Download"
          disabled={!!error || !!job.pending}
          onClick={() => download("HOURS-" + date + ".txt", text)}
        >
          <Download size={18} />
          <span>Download</span>
        </button>
        <button
          type="button"
          aria-label="Print receipt or save as PDF"
          className="icon"
          disabled={!!error || !!job.pending}
          onClick={() => window.print()}
        >
          <Printer size={19} />
        </button>
      </div>
      {printing &&
        createPortal(
          <div className="printOnly receiptPrint">
            <h1>Attention receipt</h1>
            {paper(true)}
          </div>,
          document.body,
        )}
    </Sheet>
  );
}
