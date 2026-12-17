import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Play,
  RotateCcw,
  Check,
  ChevronDown,
  Pause,
  ArrowUpRight,
  Timer,
  Feather,
} from "lucide-react";
import { duration, total, type Report, type Data } from "./model";
import { deltaText } from "./insights";
import { Day, Empty, Sheet, type Shared } from "./ui";
import { breakdown, project, left, type ClockState } from "./timeMath";
import { Brand } from "./Brand";

const palette = [
  "#485a37",
  "#87956b",
  "#c09455",
  "#8b695d",
  "#557778",
  "#9d8c61",
];
function color(i: number) {
  return palette[i % palette.length];
}
function Ticks({ count = 60 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <line
          key={i}
          x1={120}
          y1={3}
          x2={120}
          y2={i % 5 === 0 ? 15 : 9}
          transform={"rotate(" + (360 * i) / count + " 120 120)"}
          stroke="currentColor"
          strokeWidth={i % 5 === 0 ? 1.7 : 1}
        />
      ))}
    </>
  );
}
export function Invitation({ minutes }: { minutes: number }) {
  return (
    <a className="invitation" href="#mirror/studio">
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <Ticks count={100} />
        <g fill="none" stroke="currentColor" strokeWidth=".7">
          {[99, 94, 73, 39].map((r) => (
            <circle key={r} cx="120" cy="120" r={r} />
          ))}
          <path d="M21 120h198M120 21v198M50 50l140 140M190 50 50 190" />
        </g>
        <g className="orbit">
          <circle cx="120" cy="47" r="12" fill="#f3ce83" />
          <circle cx="120" cy="193" r="6" fill="#f9f8eb" />
        </g>
      </svg>
      <div>
        <small>Time Studio</small>
        <h2>
          What could you do with <em>{duration(Math.min(minutes, 30))}</em>?
        </h2>
      </div>
      <span>
        Explore your time <ArrowRight size={18} />
      </span>
    </a>
  );
}
function Dial({ report }: { report: Report }) {
  const { amount, parts } = breakdown(report.apps, report.intent);
  const [chosen, choose] = useState<number>();
  const [step, setStep] = useState<number>();
  const playing = step !== undefined;
  const [paused, pause] = useState(false);
  useEffect(() => {
    if (step === undefined || paused) return;
    const id = window.setTimeout(
      () => setStep(step + 1 < parts.length ? step + 1 : undefined),
      Math.min(1450, Math.max(700, 5800 / parts.length)),
    );
    return () => clearTimeout(id);
  }, [step, parts.length, paused]);
  const active = step ?? chosen;
  const row = active === undefined ? undefined : parts[active];
  const shown = row ? (playing ? row.end : row.minutes) : amount;
  return (
    <section className="card stack analysisCard">
      <div className="spread">
        <h2>Inside your day</h2>
        <button
          className="text"
          onClick={() => {
            choose(undefined);
            pause(false);
            setStep(playing ? undefined : 0);
          }}
        >
          {playing ? (
            <>
              <RotateCcw size={16} />
              Show total
            </>
          ) : (
            <>
              <Play size={15} />
              Play calculation
            </>
          )}
        </button>
      </div>
      <div className="dial">
        <svg viewBox="0 0 240 240" aria-hidden="true">
          <Ticks />
          <circle
            cx={120}
            cy={120}
            r={88}
            fill="none"
            stroke="#efefe7"
            strokeWidth={22}
          />
          {parts.map((part, i) => {
            const fraction = part.share * 100;
            const length =
              parts.length > 1
                ? fraction - Math.min(0.55, fraction * 0.12)
                : fraction;
            return (
              <circle
                key={part.name}
                cx={120}
                cy={120}
                r={88}
                pathLength={100}
                fill="none"
                stroke={color(i)}
                strokeWidth={i === active ? 27 : 22}
                strokeDasharray={length + " 100"}
                strokeDashoffset={(-part.start / amount) * 100}
                transform="rotate(-90 120 120)"
                opacity={
                  active === undefined ||
                  i === active ||
                  (playing && i < active)
                    ? 1
                    : 0.13
                }
              />
            );
          })}
        </svg>
        <div>
          <small>
            {playing ? "Running total" : row?.name || "Social time"}
          </small>
          <strong key={shown}>{duration(shown)}</strong>
          <small>
            {playing
              ? "Step " + (step + 1) + " of " + parts.length
              : row
                ? (100 * row.share).toFixed(1) + "% of total"
                : shown + " minutes"}
          </small>
        </div>
      </div>
      <div className="formula" aria-live="polite" aria-atomic="true">
        {playing && row
          ? row.start + " + " + row.minutes + " = " + row.end + " min"
          : row
            ? row.minutes +
              " ÷ " +
              amount +
              " × 100 = " +
              (row.share * 100).toFixed(1) +
              "%"
            : parts.length < 7
              ? parts.map((p) => p.minutes).join(" + ") +
                " = " +
                amount +
                " min"
              : parts.length + " apps · " + amount + " min"}
      </div>
      {playing && (
        <div className="playback">
          <button
            className="icon"
            aria-label="Previous calculation step"
            disabled={step === 0}
            onClick={() => {
              pause(true);
              setStep(step - 1);
            }}
          >
            <ArrowLeft size={17} />
          </button>
          <button className="text" onClick={() => pause(!paused)}>
            {paused ? (
              <>
                <Play size={16} />
                Resume
              </>
            ) : (
              <>
                <Pause size={16} />
                Pause
              </>
            )}
          </button>
          <button
            className="icon"
            aria-label="Next calculation step"
            disabled={step === parts.length - 1}
            onClick={() => {
              pause(true);
              setStep(step + 1);
            }}
          >
            <ArrowRight size={17} />
          </button>
        </div>
      )}
      <div className="ledger">
        <small>
          {playing
            ? "Adding " + row?.name + " · " + row?.minutes + " min"
            : "Choose a platform to see its share."}
        </small>
        {parts.map((p, i) => (
          <button
            key={p.name}
            aria-pressed={active === i}
            onClick={() => {
              setStep(undefined);
              choose(chosen === i ? undefined : i);
            }}
          >
            <Brand name={p.name} />
            <span>{p.name}</span>
            <i style={{ background: color(i) }} />
            <small>{(100 * p.share).toFixed(1)}%</small>
            <b>{duration(p.minutes)}</b>
          </button>
        ))}
      </div>
      <div className="spread baseline">
        <small>Intended {duration(report.intent)}</small>
        <b>{deltaText(amount, report.intent)}</b>
      </div>
      <details>
        <summary>
          How this adds up <ChevronDown size={17} />
        </summary>
        <p>
          {amount} minutes recorded − {report.intent} planned ={" "}
          {amount - report.intent} minutes.{" "}
          {report.unintentional == null
            ? "You haven’t estimated unintentional time."
            : "You separately marked " +
              duration(report.unintentional) +
              " as unintentional."}
        </p>
        <small>
          HOURS adds your entries on this device. Simultaneous use of two apps
          can count twice.
        </small>
      </details>
    </section>
  );
}
function Planner({
  data,
  save,
  notify,
  amount,
}: { amount: number } & Pick<Shared, "data" | "save" | "notify">) {
  const [shift, change] = useState(Math.min(30, amount));
  const [days, setDays] = useState(5);
  const [confirm, setConfirm] = useState(false);
  const result = project(amount, shift, days);
  const matches = data.items
    .filter((i) => i.minutes <= result.daily)
    .sort((a, b) => b.minutes - a.minutes);
  const [expanded, expand] = useState(false);
  return (
    <section className="stack planner" id="planner" tabIndex={-1}>
      <div className="card stack scenario">
        <h2>Make room for something else.</h2>
        <p>
          Imagine spending a little less time on social apps on days like this
          one.
        </p>
        <label className="slider">
          <span className="spread">
            Minutes to set aside<strong>{duration(result.daily)}</strong>
          </span>
          <input
            style={
              {
                "--filled": (100 * result.daily) / amount + "%",
              } as React.CSSProperties
            }
            type="range"
            min={0}
            max={amount}
            step={1}
            aria-label="Minutes to set aside"
            aria-valuetext={duration(result.daily)}
            value={shift}
            onChange={(e) => change(e.target.valueAsNumber)}
          />
        </label>
        <div className="choices filters presets">
          {[5, 15, 30, 45, 60]
            .filter((n) => n <= amount)
            .map((n) => (
              <button
                key={n}
                aria-pressed={n === shift}
                onClick={() => change(n)}
              >
                {n} min
              </button>
            ))}
        </div>
        <fieldset>
          <legend>Days a week</legend>
          <div className="frequencies">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                aria-label={n + (n === 1 ? " day" : " days")}
                aria-pressed={n === days}
                key={n}
                onClick={() => setDays(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="forecast" aria-live="polite">
          <div>
            <small>Per week</small>
            <strong>{duration(result.week)}</strong>
          </div>
          <div>
            <small>Over four weeks</small>
            <strong>{duration(result.month)}</strong>
          </div>
          <p>
            {result.daily} min × {days} {days === 1 ? "day" : "days"} ={" "}
            {result.week} min each week
          </p>
        </div>
        <div className="spread intention">
          <div>
            <small>Social time on those days</small>
            <h3>{duration(result.remaining)}</h3>
          </div>
          <button
            className="btn"
            onClick={() => setConfirm(true)}
            disabled={data.intent === result.remaining}
          >
            {data.intent === result.remaining ? (
              <>
                <Check size={16} />
                Current default
              </>
            ) : (
              "Set daily intention"
            )}
          </button>
        </div>
        <small>These are projections. Your recorded days stay unchanged.</small>
      </div>
      <div className="card stack fits">
        <h2>
          {shift ? "Ideas for " + duration(shift) : "Keep your current time"}
        </h2>
        {data.plan ? (
          <a className="text" href="#offline">
            Return to your activity <ArrowRight size={16} />
          </a>
        ) : !shift ? (
          <p>Move the slider to explore an alternative.</p>
        ) : (
          <>
            {matches.slice(0, expanded ? undefined : 3).map((i) => (
              <a className="fit" key={i.id} href={"#offline/" + i.id}>
                {i.image ? <img alt="" src={i.image} /> : <Feather />}
                <span>
                  {i.title}
                  <small>
                    {duration(i.minutes)} · {i.category}
                  </small>
                </span>
                <ArrowUpRight size={17} />
              </a>
            ))}
            {matches.length > 3 && (
              <button className="text" onClick={() => expand(!expanded)}>
                {expanded
                  ? "Show fewer"
                  : "Show all " + matches.length + " ideas"}
              </button>
            )}
            {!matches.length && <p>No saved ideas fit this window yet.</p>}
            <a className="text" href={"#offline/time/" + shift}>
              Explore {duration(shift)} activities <ArrowRight size={16} />
            </a>
          </>
        )}
      </div>
      {confirm && (
        <Sheet
          title="Change your daily intention?"
          close={() => setConfirm(false)}
        >
          <div className="stack">
            <p>
              New reports will start at {duration(result.remaining)} instead of{" "}
              {duration(data.intent)} every day. You can adjust each day
              individually. This won’t set a device limit.
            </p>
            <div className="choices">
              <button
                className="btn"
                onClick={() => {
                  save({ intent: result.remaining });
                  setConfirm(false);
                  notify("Daily intention updated");
                }}
              >
                Confirm intention
              </button>
              <button className="text" onClick={() => setConfirm(false)}>
                Cancel
              </button>
            </div>
          </div>
        </Sheet>
      )}
    </section>
  );
}
export function Studio(props: Shared) {
  const r = props.data.reports[props.date];
  const amount = total(r?.apps || []);
  return (
    <>
      <div className="intro pagehead studioHead">
        <div className="studioJumps">
          <a className="text" href="#home">
            <ArrowLeft size={16} />
            Home
          </a>
          {amount > 0 && (
            <button
              className="text"
              onClick={() => {
                const el = document.getElementById("planner");
                el?.focus({ preventScroll: true });
                el?.scrollIntoView();
              }}
            >
              Try a plan <ChevronDown size={16} />
            </button>
          )}
        </div>
        <div className="spread">
          <h1>Time Studio</h1>
          <Day {...props} />
        </div>
        <p>
          {props.demoMode ? "Sample data · " : ""}Trace your minutes, then try a
          different plan.
        </p>
      </div>
      {amount ? (
        <div className="split studio" key={props.date}>
          <Dial report={r} />
          <Planner {...props} amount={amount} />
        </div>
      ) : (
        <div className="card">
          <Empty
            title={r ? "A day with no social time" : "No report for this day"}
            text="Choose a day with recorded minutes to explore a different plan."
            action={r ? "Edit screen time" : "Add screen time"}
            href="#mirror/add"
          />
        </div>
      )}
    </>
  );
}
export function ActivityTimer({
  data,
  save,
}: {
  data: Data;
  save: Shared["save"];
}) {
  const plan = data.plan!;
  const span = plan.minutes * 60000;
  const clock = plan.clock || { remaining: span };
  const [now, tick] = useState(Date.now);
  const remaining = left(clock, now);
  const running = clock.started !== undefined;
  const expired = remaining === 0;
  useEffect(() => {
    if (!running || expired) return;
    const refresh = () => tick(Date.now());
    const id = setInterval(refresh, 500);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [running, expired]);
  function update(next?: ClockState) {
    tick(Date.now());
    save({ plan: { ...plan, clock: next } });
  }
  const seconds = Math.ceil(remaining / 1000);
  return (
    <div className="activityClock">
      <h3>{plan.title}</h3>
      <div className="spread">
        <span>
          <Timer size={17} />{" "}
          {expired
            ? "Time is up"
            : running
              ? "Time remaining"
              : "Optional timer"}
        </span>
        <strong role="timer">
          {String(Math.floor(seconds / 60)).padStart(2, "0")}:
          {String(seconds % 60).padStart(2, "0")}
        </strong>
      </div>
      <div className="track">
        <div style={{ width: (100 * remaining) / span + "%" }} />
      </div>
      <div className="choices">
        {!expired && (
          <button
            className="text"
            onClick={() => {
              const t = Date.now();
              update(
                running
                  ? { remaining: left(clock, t) }
                  : { remaining: clock.remaining, started: t },
              );
            }}
          >
            {running ? (
              <>
                <Pause size={15} />
                Pause timer
              </>
            ) : (
              <>
                <Play size={15} />
                {plan.clock ? "Resume timer" : "Start timer"}
              </>
            )}
          </button>
        )}
        {plan.clock && (
          <button className="text" onClick={() => update()}>
            <RotateCcw size={15} />
            Reset timer
          </button>
        )}
      </div>
      <small>
        {expired
          ? "Log your activity whenever you’re ready."
          : "The timer works across reloads. No alarms or notifications."}
      </small>
    </div>
  );
}
