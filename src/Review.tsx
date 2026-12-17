import { useEffect, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Printer, FileText } from "lucide-react";
import { label, week, total, duration, type Data } from "./model";
import {
  series,
  shortDay,
  weeklyReading,
  formatMetric,
  measure,
  deltaText,
  type Metric,
} from "./insights";
import { Sheet } from "./ui";

function ReviewSheet({
  data,
  date,
  demoMode,
  close,
}: {
  data: Data;
  date: string;
  demoMode: boolean;
  close: () => void;
}) {
  const [print, setPrint] = useState(false);
  const [includeAction, toggle] = useState(false);
  const [titles, show] = useState(false);
  const { days, count, apps, intent } = week(data.reports, date);
  const logs = data.log.filter((entry) => days.includes(entry.date));
  const story = weeklyReading(data, date);
  const columns: Metric[] = [
    "actual",
    "unintentional",
    "satisfaction",
    "control",
  ];
  useEffect(() => {
    const start = () => flushSync(() => setPrint(true));
    const end = () => setPrint(false);
    window.addEventListener("beforeprint", start);
    window.addEventListener("afterprint", end);
    return () => {
      window.removeEventListener("beforeprint", start);
      window.removeEventListener("afterprint", end);
    };
  }, []);
  const max = Math.max(
    1,
    ...days.map((day) => total(data.reports[day]?.apps || [])),
  );
  const report = (
    <article className="reviewPaper">
      <div className="spread">
        <strong className="logo">HOURS</strong>
        <small>{demoMode ? "Sample data" : "Personal report"}</small>
      </div>
      <h2>Weekly review</h2>
      <p>
        {shortDay(days[0])} –{" "}
        {label(date, { day: "numeric", month: "long", year: "numeric" })} ·{" "}
        {count} of 7 days recorded
      </p>
      {count > 0 && (
        <>
          <div className="reviewTotal">
            <strong>{duration(total(apps))}</strong>
            <span>
              Total social time
              <br />
              {duration(intent)} intended · {deltaText(total(apps), intent)}
            </span>
          </div>
          <table>
            <thead>
              <tr>
                <th>Day</th>
                <th>Plan</th>
                <th>Actual</th>
                <th>Felt unintentional</th>
                <th>Satisfaction</th>
                <th>Control</th>
              </tr>
            </thead>
            <tbody>
              {days.map((day) => {
                const r = data.reports[day];
                return (
                  <tr key={day}>
                    <th scope="row">
                      {label(day, { weekday: "short", day: "numeric" })}
                    </th>
                    <td>{r ? duration(r.intent) : "–"}</td>
                    {columns.map((k) => {
                      const value = measure(r, k);
                      return (
                        <td key={k}>
                          {value === undefined ? "–" : formatMetric(value, k)}
                          {k === "actual" && value != null && (
                            <span
                              aria-hidden="true"
                              style={{ width: (100 * value) / max + "%" }}
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Average</th>
                <td>{duration(Math.round(intent / count))}</td>
                {columns.map((k) => (
                  <td key={k}>
                    {formatMetric(series(data.reports, date, k).average, k)}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
          <small>
            A dash means no entry. Each average uses only the days with that
            answer. Ratings are out of five.
          </small>
          <section>
            <h3>{story.title}</h3>
            <p>{story.body}</p>
            {story.facts.slice(0, 3).map((f) => (
              <p key={f}>{f}</p>
            ))}
          </section>
        </>
      )}
      <section>
        <h3>Offline journal</h3>
        <p>
          {logs.length
            ? logs.length +
              " " +
              (logs.length === 1 ? "activity" : "activities") +
              " logged · " +
              duration(logs.reduce((sum, e) => sum + e.minutes, 0)) +
              " planned"
            : "No activities logged this week."}
        </p>
        {titles &&
          logs.map((l) => (
            <p key={l.id}>
              {shortDay(l.date)} · {l.title} · {duration(l.minutes)} planned
            </p>
          ))}
      </section>
      <section>
        <h3>
          {includeAction && data.action ? "My next step" : "An idea to try"}
        </h3>
        <p>
          {includeAction && data.action ? data.action : story.recommendation}
        </p>
      </section>
      <small>
        Based on the entries saved in this browser. A week of observations can’t
        establish cause and effect.
      </small>
    </article>
  );
  return (
    <Sheet kind="review" title="Review and print" close={close}>
      <div className="stack">
        <div className="reviewTools">
          <div className="consent">
            <small>
              Private notes, screenshots and app names stay out of this report.
            </small>
            {!!logs.length && (
              <label>
                <input
                  type="checkbox"
                  checked={titles}
                  onChange={(e) => show(e.target.checked)}
                />
                Include activity titles
              </label>
            )}
            {data.action && (
              <label>
                <input
                  type="checkbox"
                  checked={includeAction}
                  onChange={(e) => toggle(e.target.checked)}
                />
                Include my saved next step
              </label>
            )}
          </div>
          <button className="btn" onClick={() => window.print()}>
            <Printer size={16} />
            Print or save PDF
          </button>
        </div>
        {report}
      </div>
      {print &&
        createPortal(
          <div className="printOnly weeklyPrint">{report}</div>,
          document.body,
        )}
    </Sheet>
  );
}
export function Review({
  data,
  date,
  demoMode,
}: {
  data: Data;
  date: string;
  demoMode: boolean;
}) {
  const [open, set] = useState(false);
  return (
    <>
      <button
        className="text reviewButton"
        onClick={() => set(true)}
        aria-haspopup="dialog"
      >
        <FileText size={16} />
        Weekly review
      </button>
      {open && (
        <ReviewSheet
          data={data}
          date={date}
          demoMode={demoMode}
          close={() => set(false)}
        />
      )}
    </>
  );
}
