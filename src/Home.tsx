import { deltaText } from "./insights";
import { SavedAction } from "./Reflection";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  ReceiptText,
  Timer,
  ChartNoAxesColumn,
  Feather,
} from "lucide-react";
import {
  art,
  dayKey,
  duration,
  label,
  observe,
  question,
  rank,
  total,
  week,
  type Usage,
  type Report,
} from "./model";
import { Day, Empty, type Shared } from "./ui";
export function Sun() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      width="28"
      height="28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
    >
      {Array.from({ length: 20 }, (_, i) => (
        <path key={i} d="M16 1v10" transform={"rotate(" + 18 * i + " 16 16)"} />
      ))}
    </svg>
  );
}
export function Brand({ name }: { name: string }) {
  const kind = name.toLowerCase();
  return (
    <span
      aria-hidden
      className={
        "brand " +
        (["instagram", "tiktok", "pinterest", "youtube"].includes(kind)
          ? kind
          : "")
      }
    >
      {kind === "instagram" ? (
        <svg viewBox="0 0 24 24" stroke="white" strokeWidth="2" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.3" />
          <circle cx="17.5" cy="6.7" r=".5" />
        </svg>
      ) : kind === "tiktok" ? (
        <svg viewBox="0 0 24 24">
          {["#16e6ef", "#ff254d", "white"].map((fill, i) => (
            <path
              key={fill}
              fill={fill}
              transform={["translate(-1,-.6)", "translate(1,.6)", ""][i]}
              d="M12 2h3.5c.4 3 2 4.7 5 5v3.4a9 9 0 0 1-5-1.7V16a6 6 0 1 1-7-6v3.6a2.6 2.6 0 1 0 3.5 2.3Z"
            />
          ))}
        </svg>
      ) : kind === "youtube" ? (
        <svg viewBox="0 0 24 24">
          <rect fill="#f00" x="1" y="4" width="22" height="16" rx="5" />
          <path fill="white" d="M10 8v8l7-4Z" />
        </svg>
      ) : kind === "pinterest" ? (
        <svg viewBox="0 0 24 24">
          <path
            fill="white"
            d="M10 21c1-1 1.6-3.3 2-5 1 1.2 2 1.4 3 1.4 4 0 6-4.1 6-8C21 5 17 2 12 2 6 2 3 6 3 10c0 3 1 5 3 5l.8-2C4 9 7 4 12 4c8.5 0 6.5 11 3 11-1.5 0-2.2-1-2-2 .5-1.8 2-6-1-6-2 0-3 3-2 5L8 21Z"
          />
        </svg>
      ) : (
        name.charAt(0)
      )}
    </span>
  );
}
export function Platforms({ apps }: { apps: Usage[] }) {
  return (
    <div className="platforms">
      {apps.map((a) => (
        <div key={a.name} className="platform">
          <Brand name={a.name} />
          <span>{a.name}</span>
          <div className="track">
            <div
              style={{
                width: (100 * a.minutes) / (apps[0]?.minutes || 1) + "%",
              }}
            />
          </div>
          <strong>{duration(a.minutes)}</strong>
        </div>
      ))}
    </div>
  );
}
function Graph({
  points,
  hourly,
}: {
  points: { label: string; caption: string; value?: number }[];
  hourly: boolean;
}) {
  const [focus, setFocus] = useState(-1);
  const [cursor, setCursor] = useState(0);
  const max = Math.max(...points.map((p) => p.value || 0));
  const step = hourly
    ? 10
    : max <= 180
      ? 60
      : max <= 360
        ? 120
        : Math.ceil(max / 180) * 60;
  const cap = Math.max(step * 3, Math.ceil(max / step) * step);
  return (
    <div
      className={"graph " + (hourly ? "hours" : "days")}
      onMouseLeave={() => setFocus(-1)}
    >
      {Array.from({ length: cap / step + 1 }, (_, i) => (
        <div
          key={i}
          className="gridline"
          style={{ bottom: ((i * step) / cap) * 100 + "%" }}
        >
          <span>{i ? duration(i * step) : "0"}</span>
        </div>
      ))}
      <div
        className="bars"
        role="group"
        aria-label="Time chart. Use the arrow keys to explore."
      >
        {points.map(({ value, caption, label }, i) => {
          const text =
            caption + " · " + (value == null ? "No report" : duration(value));
          return (
            <button
              type="button"
              key={i}
              tabIndex={cursor === i ? 0 : -1}
              onKeyDown={(e) => {
                if (
                  ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
                ) {
                  e.preventDefault();
                  const next =
                    e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? points.length - 1
                        : Math.min(
                            points.length - 1,
                            Math.max(0, i + (e.key === "ArrowRight" ? 1 : -1)),
                          );
                  setCursor(next);
                  (
                    e.currentTarget.parentElement!.children[
                      next
                    ] as HTMLButtonElement
                  ).focus();
                }
              }}
              aria-label={text}
              aria-pressed={i === focus}
              onFocus={() => setFocus(i)}
              onBlur={() => setFocus(-1)}
              onMouseEnter={() => setFocus(i)}
              onClick={() => setFocus(i)}
            >
              <b
                style={{
                  height: ((value ?? 0) / cap) * 100 + "%",
                  opacity: focus !== -1 && focus !== i ? 0.6 : 1,
                }}
                className={value === max ? "peak" : !value ? "zero" : ""}
              />
              <span>{label}</span>
              {focus === i && (
                <small
                  className={
                    i < points.length * 0.2
                      ? "start"
                      : i >= points.length * 0.8
                        ? "end"
                        : ""
                  }
                  style={{ bottom: ((value ?? 0) / cap) * 100 + "%" }}
                >
                  {text}
                </small>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
function Overview({
  data,
  date,
  receipt,
  weekly,
  setWeekly,
}: Shared & {
  receipt: () => void;
  weekly: boolean;
  setWeekly: (w: boolean) => void;
}) {
  const r: Report | undefined = data.reports[date],
    w = week(data.reports, date);
  const apps = weekly ? w.apps : rank(r?.apps ?? []);
  const amount = total(apps),
    intent = weekly ? w.intent : r?.intent;
  const points = weekly
    ? w.days.map((d) => ({
        label: label(d, { weekday: "short" }),
        caption: label(d, { day: "numeric", month: "short" }),
        value: data.reports[d] ? total(data.reports[d].apps) : undefined,
      }))
    : r?.hours?.map((value, i) => ({
        value,
        label:
          i % 4 === 0
            ? ["12am", "4am", "8am", "12pm", "4pm", "8pm"][i / 4]
            : "",
        caption: (i % 12 || 12) + (i < 12 ? "am" : "pm"),
      }));
  return (
    <section className="card overview">
      <div className="spread">
        <h2>Screen time</h2>
        <div className="seg" aria-label="Time period" role="group">
          {["Day", "Week"].map((v, i) => (
            <button
              key={v}
              aria-pressed={Boolean(i) === weekly}
              onClick={() => setWeekly(Boolean(i))}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      {!apps.length ? (
        <Empty
          title="No report yet"
          text="Add your social apps and the time you spent on them."
          href="#mirror/add"
          action="Add a report"
        />
      ) : (
        <>
          <div className="totals">
            <div className="amount">{duration(amount)}</div>
            <div>
              <span className="target">
                <Timer size={16} />
                Intended {duration(intent)}
              </span>
              <small className="delta">{deltaText(amount, intent)}</small>
              {!weekly && r?.unintentional != null && (
                <small className="felt">
                  {duration(r.unintentional)} felt unintentional
                </small>
              )}
              {weekly && <small>{w.count} of 7 days recorded</small>}
            </div>
          </div>
          {points ? (
            <Graph
              key={String(weekly) + date}
              points={points}
              hourly={!weekly}
            />
          ) : (
            <div className="nohours">
              {[
                ["Actual", amount],
                ["Intended", intent],
              ].map(([name, m]) => (
                <div className="compare" key={name}>
                  <span>{name}</span>
                  <div className="track">
                    <div
                      style={{
                        width:
                          (100 * Number(m)) / Math.max(1, amount, intent) + "%",
                      }}
                    />
                  </div>
                  <b>{duration(Number(m))}</b>
                </div>
              ))}
              <button className="text" onClick={() => setWeekly(true)}>
                See the past seven days <ArrowRight size={16} />
              </button>
            </div>
          )}
          <div className="line">
            {!r ? (
              <a className="rowlink" href="#mirror/add">
                Add the selected day <ArrowRight size={17} />
              </a>
            ) : (
              <button className="rowlink" onClick={receipt}>
                <ReceiptText size={19} />
                {weekly
                  ? "View daily attention receipt"
                  : "View attention receipt"}
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
export default function Home(props: Shared & { receipt: () => void }) {
  const { data, date, setDate } = props;
  const [index, setIndex] = useState(0);
  const [all, setAll] = useState(false);
  const [weekly, setWeekly] = useState(false);
  const weeklyData = week(data.reports, date);
  const hour = new Date().getHours();
  const r = data.reports[date];
  const apps = weekly ? weeklyData.apps : rank(r?.apps ?? []);
  const items = data.items;
  const item = items.length ? items[index % items.length] : null;
  return (
    <>
      <div className="intro spread">
        <div>
          <h1>
            Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}
            {data.name && (
              <>
                , <em>{data.name}</em>
              </>
            )}
            .
          </h1>
          <Day date={date} setDate={setDate} />
        </div>
        <a className="btn" href="#mirror/add">
          <Plus size={18} />
          Add screen time
        </a>
      </div>
      {!props.demoMode && !data.setupDone && (
        <section className="onboard spread">
          <div>
            <h2>What matters to you?</h2>
            <p>
              Choose your priorities and a daily intention. You can change them
              any time.
            </p>
          </div>
          <div className="choices">
            <a href="#profile/setup" className="btn">
              Get started <ArrowRight size={16} />
            </a>
            <button
              className="text"
              onClick={() => props.save({ setupDone: true })}
            >
              Skip
            </button>
          </div>
        </section>
      )}
      <SavedAction {...props} />
      <div className="dashboard">
        <Overview {...props} weekly={weekly} setWeekly={setWeekly} />
        <section className="card insight">
          <img src={art("hills")} width="1440" height="554" alt="" />
          <h2>
            <Sun />
            Mirror insight
            {props.demoMode && <small className="sample">Sample data</small>}
          </h2>
          <p>
            {weekly && weeklyData.count
              ? "Across " +
                weeklyData.count +
                " recorded " +
                (weeklyData.count === 1 ? "day" : "days") +
                ", you averaged " +
                duration(Math.round(total(apps) / weeklyData.count)) +
                " a day. Which day felt most worthwhile?"
              : r
                ? observe(r) + " " + question(r)
                : "What brought you to your phone today? A screen time report is a place to start."}
          </p>
          <div className="mirrorLinks">
            <a href={weekly ? "#mirror/week" : "#mirror"} className="text">
              {weekly ? "Review this week" : "Open Mirror"}{" "}
              <ArrowUpRight size={18} />
            </a>
            {!weekly && (
              <a className="text" href="#mirror/week">
                <ChartNoAxesColumn size={16} /> Weekly insights
              </a>
            )}
          </div>
        </section>
        <section className="card top">
          <div className="spread">
            <h2>Top platforms</h2>
            {apps.length > 4 ? (
              <button className="text" onClick={() => setAll(!all)}>
                {all ? "Show fewer" : "View all"}
              </button>
            ) : (
              <small>
                {weekly
                  ? "7 days"
                  : date === dayKey()
                    ? "Today"
                    : label(date, { day: "numeric", month: "short" })}
              </small>
            )}
          </div>
          {apps.length ? (
            <Platforms apps={apps.slice(0, all ? undefined : 4)} />
          ) : (
            <p>Your most-used platforms will appear here.</p>
          )}
        </section>
        <section className="card offline">
          <div className="spread">
            <h2>Take it offline</h2>
            {items.length > 1 && (
              <div className="pair">
                <button
                  aria-label="Previous idea"
                  onClick={() =>
                    setIndex((index + items.length - 1) % items.length)
                  }
                >
                  <ChevronLeft />
                </button>
                <button
                  aria-label="Next idea"
                  onClick={() => setIndex((index + 1) % items.length)}
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </div>
          {item ? (
            <>
              <a className="feature" href={"#offline/" + item.id}>
                {item.image ? (
                  <img width="124" height="112" alt="" src={item.image} />
                ) : (
                  <Feather size={48} />
                )}
                <div>
                  <h3>{item.title}</h3>
                  <small>
                    <Clock3 size={14} />
                    {item.minutes} min · From your library
                  </small>
                </div>
              </a>
              <div className="line">
                <a className="rowlink" href={"#offline/" + item.id}>
                  Try this idea <ArrowRight size={18} />
                </a>
              </div>
            </>
          ) : (
            <Empty
              title="What caught your eye?"
              text="Save an idea to try later."
              href="#library/add"
              action="Add to library"
            />
          )}
        </section>
      </div>
    </>
  );
}
