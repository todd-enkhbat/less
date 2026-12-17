import { useState, useEffect, useRef } from "react";
import { Studio } from "./Studio";
import { Profile } from "./Settings";
import { Receipt } from "./Receipt";
import { blank, demo, dayKey, type Data } from "./model";
import Home from "./Home";
import { Editor, Mirror } from "./Mirror";
import { Library } from "./Library";
import { Offline } from "./Offline";
import { Header, nav, type Shared } from "./ui";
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
      if (d && Array.isArray(d.items) && d.reports && Array.isArray(d.log)) {
        // Keep the original storage keys and migrate only the old sample name.
        if (sample && d.name === "Maya") d.name = "Steven";
        return d as Data;
      }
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
export default function App() {
  const [sample, setSample] = useState(() => get("mode") !== "personal");
  const [data, setData] = useState(() => load(sample));
  const [{ route, sub }, setRoute] = useState(routeNow);
  const [date, setDate] = useState(dayKey);
  const [ai, setAI] = useState<Engine>("local");
  const [receipt, setReceipt] = useState<string>();
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState(false);
  const [version, setVersion] = useState(0);
  const timer = useRef(0);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const launch = document.getElementById("launch");
    if (launch) {
      launch.setAttribute("aria-hidden", "true");
      launch.className = "ready";
      launch.addEventListener("animationend", (event) => {
        if (event.target === launch) launch.remove();
      });
      if (!launch.getAnimations().length) launch.remove();
    }
    engine().then(setAI);
    const change = () => {
      setReceipt(undefined);
      setRoute(routeNow());
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title =
      (route === "mirror" && sub === "studio"
        ? "Time Studio"
        : nav.find(([key]) => key === route)?.[1] || "Home") + " · HOURS";
    window.scrollTo(0, 0);
    if (
      location.hash &&
      (!sub || sub === "week" || sub === "setup" || sub === "studio")
    )
      main.current?.focus({ preventScroll: true });
  }, [route, sub === "setup", sub === "week", sub === "studio"]);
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
    ai: data.allowAI ? ai : "local",
    demoMode: sample,
    save: (patch) => persist({ ...data, ...patch }),
    notify,
  };
  const open = () => setReceipt(date);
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
        ) : route === "mirror" && sub === "studio" ? (
          <Studio {...shared} />
        ) : route === "mirror" ? (
          <Mirror
            showReceipt={setReceipt}
            key={sub === "week" ? "week" : date + String(!!data.reports[date])}
            weekly={sub === "week"}
            {...shared}
            receipt={open}
          />
        ) : route === "library" ? (
          <Library {...shared} sub={sub} close={close} />
        ) : route === "offline" ? (
          <Offline {...shared} sub={sub} key={sub} />
        ) : (
          <Profile
            key={String(version) + String(sub === "setup")}
            available={ai}
            sub={sub}
            close={close}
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
        {receipt && data.reports[receipt] && (
          <Receipt
            {...shared}
            date={receipt}
            close={() => setReceipt(undefined)}
          />
        )}
      </main>
      <div className="toast" role="status">
        {!failure && notice}
      </div>
    </>
  );
}
