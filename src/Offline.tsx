import { ActivityTimer } from "./Studio";
import { useState } from "react";
import { ArrowRight, Check, Clock3, RefreshCw, Sparkles } from "lucide-react";
import {
  art,
  dayKey,
  label,
  type Activity,
  type Category,
  type Item,
} from "./model";
import { disclosure, ask, useJob } from "./assistant";
import { Status } from "./Mirror";
import { type Shared } from "./ui";
const moods: Record<
  string,
  { category: Category; idea: string; steps: string }
> = {
  Create: {
    category: "Creative",
    idea: "Draw the view from here",
    steps:
      "Take a pencil and paper to a window. Start with the largest shape. Spend the last few minutes adding the shadows.",
  },
  Move: {
    category: "Fitness",
    idea: "Take a listening walk",
    steps:
      "Leave your headphones behind. Walk a familiar route and listen for one sound you usually miss. Turn back halfway through.",
  },
  Cook: {
    category: "Recipes",
    idea: "Invent a snack",
    steps:
      "Choose something crisp, something creamy and something fresh from your kitchen. Try two different combinations and note the one you’d make again.",
  },
  Explore: {
    category: "Travel",
    idea: "See a familiar street differently",
    steps:
      "Pick a street nearby. Walk one side, then the other. Look for a doorway, a colour and a pattern you’ve never noticed.",
  },
  Unwind: {
    category: "Other",
    idea: "Make a quiet corner",
    steps:
      "Find a comfortable spot away from your phone, make a drink, and spend a few minutes looking outside. Leave the rest unplanned.",
  },
  Learn: {
    category: "Education",
    idea: "Read one section",
    steps:
      "Pick up a book or magazine and read one short section. Close it and explain the main idea in your own words.",
  },
};
function fromItem(i: Item): Activity {
  return {
    title: i.title,
    steps:
      i.notes ||
      i.summary ||
      "Open your saved idea and decide on one small part to try. Put your phone aside while you do it.",
    minutes: i.minutes,
    source: i.id,
  };
}
export function Offline({
  data,
  save,
  sub,
  notify,
  ai,
}: Shared & { sub: string }) {
  const item = data.items.find((i) => i.id === sub);
  const requested = /^time\/(\d+)$/.exec(sub);
  const minutes = requested
    ? Math.min(1440, Math.max(1, Number(requested[1])))
    : undefined;
  const [time, setTime] = useState(item?.minutes ?? minutes ?? 30);
  const [mood, setMood] = useState(
    item
      ? Object.keys(moods).find((k) => moods[k].category === item.category) ||
          "Any"
      : "Any",
  );
  const [index, setIndex] = useState(0);
  const [custom, setCustom] = useState<Activity | undefined>(
    item ? fromItem(item) : undefined,
  );
  const [note, setNote] = useState("");
  const job = useJob();
  const eligible = data.items.filter(
    (i) =>
      i.minutes <= time &&
      (mood === "Any" || i.category === moods[mood].category),
  );
  const extra = Object.entries(moods)
    .filter(([k]) => mood === "Any" || k === mood)
    .map(([, m]) => ({
      title: m.idea,
      steps: m.steps,
      minutes: Math.min(time, m.category === "Travel" ? 30 : 15),
    }));
  const options: Activity[] = [...eligible.map(fromItem), ...extra];
  const plan = data.plan;
  const activity = plan || custom || options[index % options.length];
  const source = data.items.find((i) => i.id === activity.source);
  function reset() {
    setCustom(undefined);
    setIndex(0);
    job.setError("");
  }
  return (
    <>
      <div className="intro pagehead">
        <h1>Offline Mode</h1>
        <p>Make a little room for something you’ve wanted to do.</p>
      </div>
      <div className="split offlinePage">
        <div className="card stack">
          {!plan ? (
            <fieldset disabled={!!job.pending} className="stack">
              <h2>How much time do you have?</h2>
              <div className="choices filters">
                {[
                  ...new Set([
                    15,
                    30,
                    60,
                    120,
                    ...(item ? [item.minutes] : []),
                    ...(minutes ? [minutes] : []),
                  ]),
                ].map((n) => (
                  <button
                    key={n}
                    aria-pressed={time === n}
                    onClick={() => {
                      setTime(n);
                      reset();
                    }}
                  >
                    {n % 60
                      ? n + " min"
                      : n / 60 + (n === 60 ? " hour" : " hours")}
                  </button>
                ))}
              </div>
              <h2>What feels right?</h2>
              <div className="choices filters">
                {["Any", ...Object.keys(moods)].map((m) => (
                  <button
                    key={m}
                    aria-pressed={mood === m}
                    onClick={() => {
                      setMood(m);
                      reset();
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
              {ai !== "local" && (
                <button
                  className="text"
                  onClick={() =>
                    job.run(
                      "Finding an idea…",
                      () =>
                        ask(ai, "offline", {
                          minutes: time,
                          mood,
                          ideas: eligible.slice(0, 15).map((i) => ({
                            title: i.title,
                            minutes: i.minutes,
                            summary: (i.summary || i.notes).slice(0, 260),
                          })),
                        }),
                      (a) => {
                        if (a.minutes > time) {
                          job.setError(
                            "The AI suggested a longer activity. Choose a local idea or retry.",
                          );
                          return;
                        }
                        setCustom({
                          ...a,
                          ai: true,
                          source: eligible.find((i) => i.title === a.source)
                            ?.id,
                        });
                      },
                    )
                  }
                >
                  <Sparkles size={18} />
                  Ask {ai === "server" ? "Gemini" : "device AI"} for an idea
                </button>
              )}
              <Status {...job} />
              <small>
                {ai === "local"
                  ? "Suggestions use the time, mood and saved ideas you choose."
                  : disclosure(
                      ai,
                      "your preferences and up to 15 matching titles and excerpts",
                    )}
              </small>
              <div className="line">
                <a className="rowlink" href="#library">
                  Browse your library <ArrowRight size={18} />
                </a>
              </div>
            </fieldset>
          ) : (
            <>
              <ActivityTimer data={data} save={save} />
              <h2>How did it go?</h2>
              <p>
                Put the screen away. When you’re back, leave yourself a note
                about what happened.
              </p>
              <label>
                Activity note (optional)
                <textarea
                  rows={4}
                  maxLength={1200}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="What would you do again?"
                />
              </label>
              <button
                className="btn"
                onClick={() => {
                  const { clock, ...logged } = plan;
                  save({
                    plan: undefined,
                    log: [
                      {
                        ...logged,
                        id: crypto.randomUUID(),
                        date: dayKey(),
                        reflection: note,
                      },
                      ...data.log,
                    ],
                  });
                  notify("Activity added to your journal");
                  setNote("");
                  setCustom(undefined);
                  setIndex(index + 1);
                  if (sub) location.hash = "offline";
                }}
              >
                <Check size={17} />
                Log activity
              </button>
              <button
                className="text"
                onClick={() => save({ plan: undefined })}
              >
                Cancel activity
              </button>
            </>
          )}
        </div>
        <section aria-live="polite" className="card suggestion stack">
          <img
            className={"detail " + (!source?.image ? "hills" : "")}
            alt=""
            width="480"
            height="245"
            src={source?.image || art("hills")}
          />
          <h2>{activity.title}</h2>
          <small>
            <Clock3 size={15} />
            {activity.minutes} min ·{" "}
            {activity.ai
              ? "AI suggestion"
              : source
                ? "From your library"
                : "Offline idea"}
          </small>
          <p className="pre">{activity.steps}</p>
          {source && (
            <a className="text" href={"#library/" + source.id}>
              View saved idea <ArrowRight size={17} />
            </a>
          )}
          {!plan && (
            <div className="choices">
              <button
                className="btn"
                disabled={!!job.pending}
                onClick={() => {
                  save({ plan: activity });
                  notify("Activity started");
                }}
              >
                Start activity <ArrowRight size={17} />
              </button>
              {(options.length > 1 || custom) && (
                <button
                  className="btn alt"
                  disabled={!!job.pending}
                  onClick={() => {
                    setCustom(undefined);
                    setIndex((index + 1) % options.length);
                  }}
                >
                  <RefreshCw size={16} />
                  Another idea
                </button>
              )}
            </div>
          )}
        </section>
      </div>
      <div className="journal">
        <h2>Activity journal</h2>
        {data.log.length ? (
          data.log.map((entry) => (
            <article key={entry.id}>
              <div className="spread">
                <h3>{entry.title}</h3>
                <small>
                  {label(entry.date, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  · {entry.minutes} min planned
                </small>
              </div>
              <p className="pre">{entry.reflection}</p>
            </article>
          ))
        ) : (
          <p>Activities you log will appear here with your notes.</p>
        )}
      </div>
    </>
  );
}
