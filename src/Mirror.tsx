import { useState } from "react";
import {
  ArrowRight,
  Check,
  Download,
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
  parseReport,
  rank,
  reflect,
  total,
  type Report,
  type Usage,
} from "./model";
import { Day, download, Empty, Sheet, type Shared } from "./ui";
import { Platforms, Sun } from "./Home";
import { ask, compress, disclosure, readText, useJob } from "./assistant";
export function Status({ pending, error }: { pending: string; error: string }) {
  return (
    <>
      {pending && (
        <p className="status" role="status">
          {pending}
        </p>
      )}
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
          : parseReport(await readText(image)),
      (rows) => {
        if (!rows.length) {
          job.setError(
            "No app times found. Try cropping to the app list or enter minutes below.",
          );
          return;
        }
        setApps(rows);
        setMessage(
          "Check the names and minutes before saving. Only the rows below will be kept.",
        );
      },
    );
  }
  return (
    <Sheet title="Add screen time" close={close}>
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
          <button className="btn wide">
            <Check size={18} />
            {current ? "Update report" : "Save report"}
          </button>
        </fieldset>
      </form>
    </Sheet>
  );
}
export function Mirror(props: Shared & { receipt: () => void }) {
  const { date, data, save, notify, ai, receipt } = props;
  const r = data.reports[date],
    job = useJob();
  const [answer, setAnswer] = useState(r?.answer ?? "");
  const update = (patch: Partial<Report>) =>
    save({ reports: { ...data.reports, [date]: { ...r, ...patch } } });
  const first = r && rank(r.apps)[0];
  return (
    <>
      <div className="intro spread pagehead">
        <div>
          <h1>Consumption Mirror</h1>
          <Day {...props} />
        </div>
        <a href="#mirror/add" className="btn">
          <Plus size={18} />
          {r ? "Edit screen time" : "Add screen time"}
        </a>
      </div>
      {!r ? (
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
            <p>{reflect(r)}</p>
            <button className="rowlink line" onClick={receipt}>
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
              {r.question ?? "What took you to " + first.name + "?"}
              <textarea
                rows={4}
                maxLength={800}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="I wanted to catch up with…"
              />
            </label>
            <button
              className="btn"
              onClick={() => {
                update({ answer, reflection: undefined });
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
                      ask(ai, "mirror", { apps: r.apps, intended: r.intent }),
                    (result) => update({ ...result, answer }),
                  )
                }
              >
                <Sparkles size={17} />
                Ask {aiName(ai)} about this day
              </button>
            )}
            <small>
              {r.insight ? "AI insight · " : ""}
              {disclosure(ai, "app times and intention")}
            </small>
          </div>
        </div>
      )}
    </>
  );
}
export function Receipt({
  data,
  date,
  save,
  notify,
  close,
  ai,
  demoMode,
}: Shared & { close: () => void }) {
  const report = data.reports[date];
  const [r, set] = useState(report);
  const job = useJob();
  const change = (patch: Partial<Report>) =>
    set({ ...r, ...patch, reflection: undefined });
  const diff = total(r.apps) - r.intent;
  const text = [
    "LESS — Attention receipt",
    label(date),
    demoMode ? "Demo data" : "Personal report",
    "",
    ...rank(r.apps).map((a) => a.name + "  " + duration(a.minutes)),
    "Total  " + duration(total(r.apps)),
    "Intended  " + duration(r.intent),
    "Satisfaction  " + (r.satisfaction ? r.satisfaction + "/5" : "Unrated"),
    r.answer || "",
    r.value || "",
    reflect(r),
  ].join("\n");
  return (
    <Sheet title="Attention receipt" kind="receipt" close={close}>
      <div className="spread">
        <small>{label(date)}</small>
        <small>{demoMode ? "Demo data" : "Personal report"}</small>
      </div>
      <div className="ticket">
        {rank(r.apps).map((a) => (
          <div className="spread" key={a.name}>
            {a.name}
            <span>{duration(a.minutes)}</span>
          </div>
        ))}
      </div>
      <div className="spread">
        <b>Total time</b>
        <b>{duration(total(r.apps))}</b>
      </div>
      <div className="spread">
        Intended<span>{duration(r.intent)}</span>
      </div>
      <small>
        {diff === 0
          ? "As planned"
          : duration(Math.abs(diff)) +
            (diff > 0 ? " over" : " under") +
            " your intention"}
      </small>
      <div className="stack">
        {r.answer && <p className="answer">{r.answer}</p>}
        <fieldset>
          <legend>How satisfying was that time?</legend>
          <div className="ratings">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                aria-pressed={r.satisfaction === n}
                onClick={() => change({ satisfaction: n })}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="spread">
            <small>Not at all</small>
            <small>Very</small>
          </div>
        </fieldset>
        <label>
          What did you gain?
          <textarea
            maxLength={800}
            rows={2}
            placeholder="An idea, some rest, a conversation…"
            value={r.value ?? ""}
            onChange={(e) => change({ value: e.target.value })}
          />
        </label>
        <p className="answer">
          {r.reflection && "AI reflection · "}
          {reflect(r)}
        </p>
        {ai !== "local" && (
          <>
            <small>{disclosure(ai, "this receipt and reflection")}</small>
            <button
              className="text"
              disabled={!!job.pending || !r.satisfaction}
              onClick={() =>
                job.run(
                  "Reflecting…",
                  () => ask(ai, "receipt", r),
                  (v) => set({ ...r, ...v }),
                )
              }
            >
              <Sparkles size={18} />
              Reflect with {aiName(ai)}
            </button>
          </>
        )}
        <Status {...job} />
        <div className="choices">
          <button
            className="btn"
            disabled={!!job.pending}
            onClick={() => {
              save({ reports: { ...data.reports, [date]: r } });
              close();
              notify("Receipt saved");
            }}
          >
            Save receipt
          </button>
          <button
            className="btn alt"
            onClick={() => download("LESS-" + date + ".txt", text)}
          >
            <Download size={16} />
            Download
          </button>
        </div>
      </div>
    </Sheet>
  );
}
