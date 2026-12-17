import { Progress } from "./Progress";
import { BasicContext } from "./Reflection";
import { Weekly } from "./Weekly";
import { forAnalysis, preferences, deltaText } from "./insights";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ImagePlus,
  Plus,
  ReceiptText,
  ScanText,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  duration,
  label,
  observe,
  question,
  comparison,
  parseReport,
  rank,
  total,
  type Report,
  type Usage,
} from "./model";
import { Day, Empty, Sheet, type Shared } from "./ui";
import { Platforms, Sun } from "./Home";
import { ask, compress, disclosure, readText, useJob } from "./assistant";
export function Status({
  pending,
  error,
  progress,
}: Pick<ReturnType<typeof useJob>, "pending" | "error" | "progress">) {
  return (
    <>
      <Progress pending={pending} progress={progress} />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
export function Upload({
  source,
  onFile,
  clear,
}: {
  source: string;
  onFile: (f: File) => void;
  clear: () => void;
}) {
  return source ? (
    <div className="preview">
      <img src={source} width="140" height="120" alt="Selected upload" />
      <button className="text" type="button" onClick={clear}>
        Remove image
      </button>
    </div>
  ) : (
    <label className="drop">
      <ImagePlus />
      <b>Choose a screenshot or image</b>
      <small>PNG, JPG or WebP up to 12 MB</small>
      <input
        type="file"
        aria-label="Choose image"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
    </label>
  );
}
const aiName = (ai: Shared["ai"]) => (ai === "server" ? "Gemini" : "device AI");
export function Editor({
  data,
  date,
  save,
  notify,
  ai,
  close,
  demoMode,
}: Shared & { close: () => void }) {
  const current = data.reports[date];
  const [apps, setApps] = useState<Usage[]>(
    current?.apps || [{ name: "", minutes: 0 }],
  );
  const [intent, setIntent] = useState(String(current?.intent ?? data.intent));
  const [context, setContext] = useState<Partial<Report>>({});
  const [deleting, setDeleting] = useState(false);
  const [image, setImage] = useState("");
  const job = useJob();
  const [message, setMessage] = useState("");
  function update(index: number, patch: Partial<Usage>) {
    setApps(apps.map((a, i) => (i === index ? { ...a, ...patch } : a)));
  }
  function recognise(cloud: boolean) {
    setMessage("");
    job.run(
      "Reading your report…",
      async () =>
        cloud
          ? (await ask(ai, "report", {}, image)).apps
          : parseReport(await readText(image, job.setProgress)),
      (rows) => {
        if (!rows.length) {
          job.setError(
            "No app times found. Try cropping to the app list or enter minutes below.",
          );
          return;
        }
        setApps(rows);
        setMessage(
          rows.length +
            " " +
            (rows.length === 1 ? "entry" : "entries") +
            " found · " +
            duration(total(rows)) +
            ". Check the names and minutes before saving.",
        );
      },
    );
  }
  return (
    <Sheet
      title={current ? "Edit screen time" : "Add screen time"}
      close={close}
    >
      <p>
        {label(date)} · Use a daily Screen Time or Digital Wellbeing report.
        Enter social apps only.{demoMode && " Changes here apply to the demo."}
      </p>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            !apps.length ||
            apps.some((a) => !a.name.trim()) ||
            total(apps) > 1440
          ) {
            job.setError(
              "Enter at least one named app and keep the total within 24 hours.",
            );
            return;
          }
          const unchanged =
            JSON.stringify(rank(apps)) ===
            JSON.stringify(rank(current?.apps || []));
          const next: Report = {
            ...current,
            ...context,
            insight: undefined,
            question: undefined,
            analysis: undefined,
            reflection: undefined,
            unintentional:
              current?.unintentional != null &&
              current.unintentional <= total(apps)
                ? current.unintentional
                : undefined,
            apps: rank(apps),
            intent: Number(intent),
            hours: unchanged ? current?.hours : undefined,
            satisfaction: current?.satisfaction,
            value: current?.value,
            answer: current?.answer,
          };
          save({ reports: { ...data.reports, [date]: next } });
          close();
          notify("Daily report saved");
        }}
      >
        <fieldset disabled={Boolean(job.pending)} className="stack">
          <Upload
            source={image}
            onFile={(f) =>
              job.run("Preparing image…", () => compress(f), setImage)
            }
            clear={() => {
              setImage("");
              setMessage("");
              job.setError("");
            }}
          />
          <small>
            The screenshot stays in memory until you close this form. Local
            reading works best with clear English app names and durations.
          </small>
          {image && (
            <div className="choices">
              <button
                type="button"
                className="btn alt"
                onClick={() => recognise(false)}
              >
                <ScanText size={18} />
                Read on device
              </button>
              {ai === "server" && (
                <button
                  type="button"
                  className="btn alt"
                  onClick={() => recognise(true)}
                >
                  Read with Gemini
                </button>
              )}
            </div>
          )}
          {ai === "server" && (
            <small>{disclosure(ai, "this screenshot")}</small>
          )}
          <Status {...job} />
          {message && (
            <p role="status" className="status">
              {message}
            </p>
          )}
          <div className="spread">
            <h3>Daily usage</h3>
            <strong>{duration(total(apps) || 0)}</strong>
          </div>
          {apps.map((app, i) => (
            <div className="usage" key={i}>
              <label>
                {i === 0 && "Platform"}
                <input
                  required
                  aria-label={"Platform " + (i + 1)}
                  placeholder="Instagram"
                  maxLength={45}
                  value={app.name}
                  onChange={(e) => update(i, { name: e.target.value })}
                />
              </label>
              <label>
                {i === 0 && "Minutes"}
                <input
                  required
                  aria-label={"Minutes " + (i + 1)}
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="1440"
                  value={Number.isNaN(app.minutes) ? "" : app.minutes}
                  onChange={(e) =>
                    update(i, { minutes: e.target.valueAsNumber })
                  }
                />
              </label>
              <button
                className="icon"
                type="button"
                aria-label={"Remove platform " + (i + 1)}
                onClick={() => setApps(apps.filter((_, j) => j !== i))}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
          <button
            className="text"
            type="button"
            onClick={() => setApps([...apps, { name: "", minutes: 0 }])}
          >
            <Plus size={17} />
            Add platform
          </button>
          <label>
            Intended social time in minutes
            <input
              required
              type="number"
              inputMode="numeric"
              min="0"
              max="1440"
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
            />
          </label>
          {apps.length > 0 &&
            apps.every(
              (a) =>
                a.name.trim() && Number.isInteger(a.minutes) && a.minutes >= 0,
            ) &&
            intent !== "" &&
            total(apps) <= 1440 && (
              <div className="sumPreview">
                <div className="spread">
                  <b>Report preview</b>
                  <small>{deltaText(total(apps), Number(intent))}</small>
                </div>
                <div className="sumBar">
                  {rank(apps).map((a) => (
                    <i
                      key={a.name}
                      style={{
                        width: (100 * a.minutes) / (total(apps) || 1) + "%",
                      }}
                    />
                  ))}
                </div>
                <span>
                  {apps.map((a) => a.minutes).join(" + ")} = {total(apps)}{" "}
                  minutes
                </span>
              </div>
            )}
          <details>
            <summary>
              Usage context (optional)
              <ChevronDown size={17} />
            </summary>
            <BasicContext
              r={{ ...current, ...context }}
              change={(patch) => setContext({ ...context, ...patch })}
            />
          </details>
          {current?.unintentional != null &&
            current.unintentional > total(apps) && (
              <p className="status">
                Your previous estimate of unintentional time exceeds this total.
                Saving clears that estimate.
              </p>
            )}
          <button className="btn wide">
            <Check size={18} />
            {current ? "Update report" : "Save report"}
          </button>
          {current &&
            (deleting ? (
              <div className="stack">
                <p>
                  Delete the report, receipt and reflection for {label(date)}?
                  This can’t be undone.
                </p>
                <div className="choices">
                  <button
                    type="button"
                    className="text danger"
                    onClick={() => {
                      const reports = { ...data.reports };
                      delete reports[date];
                      save({ reports });
                      close();
                      notify("Report deleted");
                    }}
                  >
                    Confirm deletion
                  </button>
                  <button
                    type="button"
                    className="text"
                    onClick={() => setDeleting(false)}
                  >
                    Keep report
                  </button>
                </div>
              </div>
            ) : (
              <button
                className="text danger"
                type="button"
                onClick={() => setDeleting(true)}
              >
                <Trash2 size={16} />
                Delete report
              </button>
            ))}
        </fieldset>
      </form>
    </Sheet>
  );
}
export function Mirror(
  props: Shared & {
    receipt: () => void;
    weekly: boolean;
    showReceipt: (date: string) => void;
  },
) {
  const { date, data, save, notify, ai, receipt, weekly } = props;
  const r = data.reports[date],
    job = useJob();
  const [answer, setAnswer] = useState(r?.answer ?? "");
  const update = (patch: Partial<Report>) =>
    save({ reports: { ...data.reports, [date]: { ...r, ...patch } } });

  return (
    <>
      <div className="intro spread pagehead">
        <div>
          <h1>Consumption Mirror</h1>
          <div className="mirrorSwitch">
            <div className="seg">
              <a href="#mirror" aria-current={!weekly ? "page" : undefined}>
                Day
              </a>
              <a href="#mirror/week" aria-current={weekly ? "page" : undefined}>
                Week
              </a>
              <a href="#mirror/studio">Studio</a>
            </div>
            {!weekly && <Day {...props} />}
          </div>
        </div>
        {!weekly && (
          <a href="#mirror/add" className="btn">
            <Plus size={18} />
            {r ? "Edit screen time" : "Add screen time"}
          </a>
        )}
      </div>
      {weekly ? (
        <Weekly {...props} />
      ) : !r ? (
        <div className="card">
          <Empty
            title="Start with a single day"
            text="Upload a daily screenshot or type the minutes yourself. You’ll review each app before anything is saved."
            action="Add a report"
            href="#mirror/add"
          />
        </div>
      ) : (
        <div className="split">
          <div className="card stack">
            <h2>Where your time went</h2>
            <div className="totals">
              <span className="amount">{duration(total(r.apps))}</span>
              <span className="target">Intended {duration(r.intent)}</span>
            </div>
            <Platforms apps={rank(r.apps)} />
            <p>
              {comparison(r)}{" "}
              {r.unintentional != null
                ? "You marked " +
                  duration(r.unintentional) +
                  " as unintentional."
                : "How much felt unintentional is up to you."}
            </p>
            <button
              disabled={!!job.pending}
              className="rowlink line"
              onClick={receipt}
            >
              <ReceiptText size={19} />
              View attention receipt
              <ArrowRight size={18} />
            </button>
          </div>
          <div className="card stack sage">
            <h2>
              <Sun /> A moment to reflect
            </h2>
            <p className="reading">{observe(r)}</p>
            <label>
              {question(r)}
              <textarea
                disabled={!!job.pending}
                rows={4}
                maxLength={800}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="I wanted to catch up with…"
              />
            </label>
            <button
              disabled={!!job.pending}
              className="btn"
              onClick={() => {
                update({
                  answer,
                  reflection: undefined,
                  analysis: undefined,
                  insight: undefined,
                  question: undefined,
                });
                notify("Reflection saved to your receipt");
              }}
            >
              Save reflection
            </button>
            <Status {...job} />
            {ai !== "local" && (
              <button
                className="text"
                disabled={!!job.pending}
                onClick={() =>
                  job.run(
                    "Looking at your day…",
                    () =>
                      ask(ai, "mirror", {
                        ...preferences(data),
                        ...forAnalysis({ ...r, answer }, true),
                      }),
                    (result) =>
                      update({ ...result, answer, analysis: undefined }),
                  )
                }
              >
                <Sparkles size={17} />
                Ask {aiName(ai)} about this day
              </button>
            )}
            <small>
              {r.insight ? "AI insight · " : ""}
              {disclosure(
                ai,
                "priorities, typical use, app times and reflections",
              )}
            </small>
          </div>
        </div>
      )}
    </>
  );
}
