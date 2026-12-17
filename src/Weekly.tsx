import { Review } from "./Review";
import { Progress } from "./Progress";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles,
  CalendarDays,
  ChevronDown,
} from "lucide-react";
import { dayKey, duration, label, move, week } from "./model";
import {
  preferences,
  forAnalysis,
  weeklyReading,
  formatMetric,
  measure,
  metrics,
  series,
  isRating,
  shortDay,
  summaryDelta,
  type Metric,
  type Interpretation,
} from "./insights";
import { type Shared } from "./ui";
import { ask, useJob, disclosure } from "./assistant";
import { ActionPlan, Reading } from "./Reflection";
import { Sun } from "./Home";

type WeeklyProps = Shared & { showReceipt: (date: string) => void };
export function Weekly(props: WeeklyProps) {
  const [metric, setMetric] = useState<Metric>("actual");
  return (
    <WeekView
      key={props.date}
      {...props}
      metric={metric}
      setMetric={setMetric}
    />
  );
}
function WeekView({
  metric,
  setMetric,
  data,
  date,
  setDate,
  save,
  notify,
  ai,
  demoMode,
  showReceipt,
}: WeeklyProps & { metric: Metric; setMetric: (metric: Metric) => void }) {
  const [selected, select] = useState(date);
  const [analysis, setReading] = useState<{
    result: Interpretation;
    source: typeof data.reports;
  }>();
  const reading =
    analysis?.source === data.reports ? analysis.result : undefined;
  const job = useJob();
  const w = week(data.reports, date);
  const view = series(data.reports, date, metric);
  const story = weeklyReading(data, date);
  const report = data.reports[selected];
  const ceiling = isRating(metric)
    ? 5
    : Math.max(
        30,
        Math.ceil(
          Math.max(
            ...view.days.map((d) =>
              Math.max(d.value ?? 0, metric === "actual" ? (d.intent ?? 0) : 0),
            ),
          ) / 30,
        ) * 30,
      );
  const range = { day: "numeric", month: "short" } as const;
  const openDay = (day: string) => {
    setDate(day);
    location.hash = "mirror";
  };
  const viewName = metrics[metric];
  const prior = summaryDelta(data.reports, date, metric);
  return (
    <>
      <div className="weekTools">
        <div className="weekNav">
          <button
            className="icon"
            aria-label="Previous week"
            onClick={() => setDate(move(date, -7))}
          >
            <ChevronLeft size={18} />
          </button>
          <span>
            <CalendarDays size={17} />
            {label(w.days[0], range)} –{" "}
            {label(date, { ...range, year: "numeric" })}
          </span>
          <button
            className="icon"
            aria-label="Next week"
            disabled={date >= dayKey()}
            onClick={() =>
              setDate(move(date, 7) > dayKey() ? dayKey() : move(date, 7))
            }
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="weekActions">
          <small>
            {demoMode ? "Sample data · " : ""}
            {w.count} of 7 days recorded
          </small>
          {(w.count > 0 ||
            data.log.some((entry) => w.days.includes(entry.date))) && (
            <Review data={data} date={date} demoMode={demoMode} />
          )}
        </div>
      </div>
      <div className="dashboard weekLayout">
        <section className="card stack weekCard">
          <div className="spread">
            <h2>Your week</h2>
            <small>
              {view.count} {view.count === 1 ? "entry" : "entries"}
            </small>
          </div>
          <div
            className="filters choices weekTabs"
            role="group"
            aria-label="Chart measure"
          >
            {(Object.keys(metrics) as Metric[]).map((k) => (
              <button
                key={k}
                aria-pressed={metric === k}
                onClick={() => setMetric(k)}
              >
                {metrics[k]}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="weekAmount">
            <span>{formatMetric(view.average, metric)}</span>
            {view.count > 0 && (
              <div>
                <strong>
                  {metric === "actual"
                    ? "Daily average"
                    : metric === "unintentional"
                      ? "Felt unintentional per day"
                      : "Average " + viewName.toLowerCase()}
                </strong>
                <small>{prior}</small>
              </div>
            )}
          </div>
          <div className="legend">
            <span>
              <i />
              {metric === "actual" ? "Actual" : viewName}
            </span>
            {metric === "actual" && (
              <span>
                <i className="sand" />
                Intended
              </span>
            )}
            <span>– No entry</span>
            {!isRating(metric) && <span className="shortTime">h:mm</span>}
          </div>
          <div
            className="columns"
            role="group"
            aria-label="Select a day to see its report"
          >
            {view.days.map((d) => (
              <button
                key={d.day}
                aria-pressed={d.day === selected}
                onClick={() => select(d.day)}
                aria-describedby={"point-" + d.day}
              >
                <span className="scaleValue">
                  {d.value == null ? (
                    "–"
                  ) : isRating(metric) ? (
                    d.value
                  ) : (
                    <>
                      <span className="longTime">{duration(d.value)}</span>
                      <span className="shortTime">
                        {Math.floor(d.value / 60)}:
                        {String(d.value % 60).padStart(2, "0")}
                      </span>
                    </>
                  )}
                </span>
                <span className="stems">
                  {d.value != null && (
                    <b style={{ height: (100 * d.value) / ceiling + "%" }} />
                  )}
                  {metric === "actual" && d.intent != null && (
                    <b
                      className="sand"
                      style={{ height: (100 * d.intent) / ceiling + "%" }}
                    />
                  )}
                </span>
                <span className="weekDay">
                  {label(d.day, { weekday: "short" })}
                </span>
                <span id={"point-" + d.day} hidden>
                  {shortDay(d.day) +
                    ", " +
                    formatMetric(d.value, metric) +
                    (metric === "actual" && d.intent != null
                      ? ", intended " + duration(d.intent)
                      : "")}
                </span>
              </button>
            ))}
          </div>
          <div className="dayDetail" aria-live="polite">
            <div className="spread">
              <h3>{shortDay(selected)}</h3>
              <button className="text" onClick={() => openDay(selected)}>
                {report ? "Open day" : "Add report"}
                <ArrowRight size={16} />
              </button>
            </div>
            {report ? (
              <>
                <dl>
                  {(Object.keys(metrics) as Metric[]).map((k) => (
                    <div key={k}>
                      <dt>{k === "actual" ? "Actual / plan" : metrics[k]}</dt>
                      <dd>
                        {formatMetric(measure(report, k), k)}
                        {k === "actual" ? " / " + duration(report.intent) : ""}
                      </dd>
                    </div>
                  ))}
                </dl>
                <small>
                  {[
                    report.purpose,
                    report.period,
                    report.experience,
                    report.checks != null ? report.checks + " checks" : "",
                  ]
                    .filter(Boolean)
                    .join(" · ") || "No context recorded"}
                </small>
              </>
            ) : (
              <p>No report for this day.</p>
            )}
          </div>
          <small>
            Only days with an entry for this measure count towards the average.
            Unintentional minutes come from your own estimates.
          </small>
          <details className="method">
            <summary>
              How HOURS reads your week <ChevronDown size={17} />
            </summary>
            {view.count > 0 && (
              <div className="formula">
                {view.sum} {isRating(metric) ? "points" : "min"} ÷ {view.count}{" "}
                {view.count === 1 ? "entry" : "entries"} ≈{" "}
                {formatMetric(view.average, metric)}
              </div>
            )}
            <small>
              Each period ends on the date shown. Changes compare daily averages
              with the previous seven days. A zero counts. A blank stays
              unknown.
            </small>
            <small>
              HOURS counts repeated answers on this device. It compares days
              with the same total and different satisfaction ratings when
              available. Any AI interpretation is labelled separately.
            </small>
            <a className="text" href="#profile/privacy">
              Privacy and AI <ArrowRight size={14} />
            </a>
          </details>
        </section>
        <div className="stack">
          <section className="card sage stack story">
            <h2>
              <Sun />
              {story.title}
            </h2>
            <p className="reading">{story.body}</p>
            {story.comparison && (
              <small>Choose a day to see its receipt.</small>
            )}
            {story.comparison?.map(({ day, r }) => (
              <button
                key={day}
                className="comparisonRow"
                aria-haspopup="dialog"
                onClick={() => showReceipt(day)}
              >
                <span>
                  <span className="srOnly">View attention receipt for </span>
                  <b>{shortDay(day)}</b>
                  <small>
                    {r.purpose || "No purpose set"} · {duration(r.intent)}{" "}
                    planned
                  </small>
                </span>
                <span>
                  <strong>{r.satisfaction}/5</strong>
                  <small>Satisfaction</small>
                </span>
                <ArrowRight size={16} />
              </button>
            ))}
            {story.facts.length > 0 && (
              <ul>
                {story.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
            <small>
              {story.notes} {story.notes === 1 ? "day" : "days"} with
              reflections.{" "}
              {story.notes > 1
                ? "These entries can’t establish cause and effect."
                : "A few more entries will help put this week in context."}
            </small>
          </section>
          <div className="card stack actionCard">
            {reading && <Reading result={reading} ai />}
            {ai !== "local" && story.notes >= 2 && (
              <>
                <button
                  className="text"
                  disabled={!!job.pending}
                  onClick={() =>
                    job.run(
                      "Reviewing the week…",
                      () =>
                        ask(ai, "weekly", {
                          ...preferences(data),
                          days: story.entries.map(({ day, r }) => ({
                            day,
                            ...forAnalysis(r, false),
                          })),
                        }),
                      (result) => setReading({ result, source: data.reports }),
                    )
                  }
                >
                  <Sparkles size={17} />
                  {job.error
                    ? "Retry"
                    : "Review week with " +
                      (ai === "server" ? "Gemini" : "device AI")}
                </button>
                <small>
                  {disclosure(
                    ai,
                    "priorities, typical use and this week’s times and ratings, excluding notes and images",
                  )}
                </small>
                <Progress pending={job.pending} />
                {job.error && (
                  <p className="error" role="alert">
                    {job.error}
                  </p>
                )}
              </>
            )}
            <ActionPlan
              action={data.action}
              suggestion={reading?.recommendation || story.recommendation}
              commit={(action) => {
                save({ action });
                notify(
                  action ? "Next step saved to Home" : "Next step removed",
                );
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
