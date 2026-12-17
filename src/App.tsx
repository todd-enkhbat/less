import { useState, useEffect, useRef } from "react";
import { ArrowRight, Download, Trash2 } from "lucide-react";
import { blank, demo, dayKey, duration, label, type Data } from "./model";
import Home from "./Home";
import { Editor, Mirror, Receipt } from "./Mirror";
import { Library } from "./Library";
import { Offline } from "./Offline";
import { Header, Sheet, download, nav, type Shared } from "./ui";
import { engine, type Engine } from "./assistant";

const prefix = "less:v1:";
function get(key: string) {
  try {
    return localStorage.getItem(prefix + key);
  } catch {
    return null;
  }
}
function put(key: string, value: string) {
  try {
    localStorage.setItem(prefix + key, value);
    return true;
  } catch {
    return false;
  }
}
function load(sample: boolean) {
  const raw = get(sample ? "demo" : "personal");
  if (raw)
    try {
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.items) && d.reports && Array.isArray(d.log))
        return d as Data;
    } catch {
      /* do not overwrite an unreadable record on startup */
    }
  return sample ? demo() : blank();
}
function routeNow() {
  const [page, ...parts] = location.hash.slice(1).split("/");
  return {
    route: nav.some(([key]) => key === page) ? page : "home",
    sub: parts.join("/"),
  };
}
function Profile({
  data,
  save,
  ai,
  demoMode,
  swap,
  reset,
  notify,
  setDate,
}: Shared & { swap: () => void; reset: () => void }) {
  const [name, setName] = useState(data.name);
  const [intent, setIntent] = useState(String(data.intent));
  const [confirm, setConfirm] = useState(false);
  const days = Object.keys(data.reports).sort().reverse();
  return (
    <>
      <div className="intro pagehead">
        <h1>Profile</h1>
        <p>Consume less. Utilise more.</p>
      </div>
      <div className="split">
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault();
            save({ name: name.trim(), intent: Number(intent) });
            notify("Preferences saved");
          }}
        >
          <h2>Personal details</h2>
          <label>
            First name
            <input
              value={name}
              autoComplete="given-name"
              maxLength={32}
              placeholder="Your name"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Daily intention in minutes
            <input
              type="number"
              required
              min="0"
              max="1440"
              inputMode="numeric"
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
            />
          </label>
          <small>
            New reports start with this intention. You can adjust it for each
            day.
          </small>
          <button className="btn">Save preferences</button>
        </form>
        <div className="card sage stack">
          <h2>{demoMode ? "Demo mode" : "My data"}</h2>
          <p>
            {demoMode
              ? "You’re exploring Maya’s fictional reports and saved ideas. Changes here stay separate from your own entries."
              : "Your personal space is active. Your entries stay separate from the demo."}
          </p>
          <button className="btn" onClick={swap}>
            {demoMode ? "Use my own data" : "Switch to demo"}
            <ArrowRight size={18} />
          </button>
          <h3>Data and AI</h3>
          <p>
            Reports, library images and journal entries stay in this browser
            until cleared. Anyone using this browser profile can access them.
            Avoid sensitive details on shared devices.
          </p>
          <p>
            {ai === "server"
              ? "Gemini is available. Only explicit Gemini actions send the described inputs to Google via the server."
              : ai === "device"
                ? "An on-device language model is available. AI and screenshot reading run locally."
                : "Gemini is off. Screenshots use local text recognition. Insights and activity suggestions use rules."}
          </p>
          <div className="choices">
            <button
              className="text"
              onClick={() =>
                download(
                  "less-" + (demoMode ? "demo" : "personal") + ".json",
                  JSON.stringify(data, null, 2),
                )
              }
            >
              <Download size={16} />
              Export data
            </button>
            <button className="text danger" onClick={() => setConfirm(true)}>
              <Trash2 size={16} />
              {demoMode ? "Reset demo" : "Clear my data"}
            </button>
          </div>
        </div>
      </div>
      <div className="journal">
        <h2>Report history</h2>
        {days.length ? (
          days.map((d) => (
            <a
              className="rowlink"
              key={d}
              href="#mirror"
              onClick={() => setDate(d)}
            >
              {label(d, { dateStyle: "medium" })}
              <small>
                {duration(
                  data.reports[d].apps.reduce((n, a) => n + a.minutes, 0),
                )}
              </small>
              <ArrowRight size={17} />
            </a>
          ))
        ) : (
          <p>Your days will appear here after you add a report.</p>
        )}
      </div>
      {confirm && (
        <Sheet
          title={
            demoMode
              ? "Restore the original demo?"
              : "Clear your personal entries?"
          }
          close={() => setConfirm(false)}
        >
          <div className="stack">
            <p>
              This removes all changes in{" "}
              {demoMode ? "demo mode" : "your personal space"} on this browser.
              This can’t be undone.
            </p>
            <button
              className="btn"
              onClick={() => {
                reset();
                setConfirm(false);
              }}
            >
              Confirm {demoMode ? "reset" : "deletion"}
            </button>
            <button className="text" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}
export default function App() {
  const [sample, setSample] = useState(() => get("mode") !== "personal");
  const [data, setData] = useState(() => load(sample));
  const [{ route, sub }, setRoute] = useState(routeNow);
  const [date, setDate] = useState(dayKey);
  const [ai, setAI] = useState<Engine>("local");
  const [receipt, setReceipt] = useState(false);
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState(false);
  const [version, setVersion] = useState(0);
  const timer = useRef(0);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    engine().then(setAI);
    const change = () => {
      setReceipt(false);
      setRoute(routeNow());
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title =
      (nav.find(([key]) => key === route)?.[1] || "Home") + " · LESS";
    window.scrollTo(0, 0);
    if (location.hash && !sub) main.current?.focus({ preventScroll: true });
  }, [route]);
  function notify(message: string) {
    clearTimeout(timer.current);
    setNotice(message);
    timer.current = window.setTimeout(() => setNotice(""), 2800);
  }
  function persist(next: Data) {
    setData(next);
    setFailure(!put(sample ? "demo" : "personal", JSON.stringify(next)));
  }
  function swap() {
    const mode = sample ? "personal" : "demo";
    setFailure(!put("mode", mode));
    setSample(!sample);
    setData(load(!sample));
    setDate(dayKey());
    location.hash = "home";
    notify(sample ? "Your personal space is active" : "Demo mode is active");
  }
  const shared: Shared = {
    data,
    date,
    setDate,
    ai,
    demoMode: sample,
    save: (patch) => persist({ ...data, ...patch }),
    notify,
  };
  const open = () => setReceipt(true);
  const close = () => location.replace("#" + route);
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to content
      </a>
      <Header route={route} mode={sample} name={data.name} />
      {failure && (
        <p role="alert" className="error shell">
          This browser couldn’t save your changes. Export your data in Profile
          before leaving and free up storage.
        </p>
      )}
      <main className="shell" id="main" ref={main} tabIndex={-1}>
        {route === "home" ? (
          <Home {...shared} receipt={open} />
        ) : route === "mirror" ? (
          <Mirror key={date} {...shared} receipt={open} />
        ) : route === "library" ? (
          <Library {...shared} sub={sub} close={close} />
        ) : route === "offline" ? (
          <Offline {...shared} sub={sub} key={sub} />
        ) : (
          <Profile
            key={version}
            {...shared}
            swap={swap}
            reset={() => {
              persist(sample ? demo() : blank());
              setDate(dayKey());
              setVersion(version + 1);
              notify(sample ? "Demo restored" : "Personal data cleared");
            }}
          />
        )}
        {route === "mirror" && sub === "add" && (
          <Editor {...shared} close={close} />
        )}
        {receipt && data.reports[date] && (
          <Receipt {...shared} close={() => setReceipt(false)} />
        )}
      </main>
      <div className="toast" role="status">
        {!failure && notice}
      </div>
    </>
  );
}
