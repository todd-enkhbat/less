import { useEffect, useRef, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
  CalendarDays,
  House,
  ScanLine,
  LibraryBig,
  Leaf,
  UserRound,
} from "lucide-react";
import { dayKey, label, move, type Data } from "./model";
export type Shared = {
  data: Data;
  save: (patch: Partial<Data>) => void;
  date: string;
  setDate: (day: string) => void;
  notify: (message: string) => void;
  demoMode: boolean;
  ai: import("./assistant").Engine;
};
export function Logo() {
  return (
    <a className="logo" href="#home" aria-label="HOURS home">
      HOURS
    </a>
  );
}
export const nav = [
  ["home", "Home", House],
  ["mirror", "Mirror", ScanLine],
  ["library", "Library", LibraryBig],
  ["offline", "Offline", Leaf],
  ["profile", "Profile", UserRound],
] as const;
export function Header({
  route,
  mode,
  name,
}: {
  route: string;
  mode: boolean;
  name: string;
}) {
  return (
    <header>
      <div className="shell mast">
        <Logo />
        <nav aria-label="Main">
          {nav.map(([id, title, Icon]) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={id === route ? "page" : undefined}
            >
              <Icon size={19} />
              {title}
            </a>
          ))}
        </nav>
        <div className="account">
          <a href="#profile" className="mode">
            <i />
            {mode ? "Demo mode" : "My data"}
          </a>
          <a href="#profile" className="avatar" aria-label="Open profile">
            {name ? name[0].toUpperCase() : <UserRound />}
          </a>
        </div>
      </div>
    </header>
  );
}
export function Day({ date, setDate }: Pick<Shared, "date" | "setDate">) {
  return (
    <div className="date">
      <button aria-label="Previous day" onClick={() => setDate(move(date, -1))}>
        <ChevronLeft size={18} />
      </button>
      <label>
        <CalendarDays size={16} />
        {label(date)}
        <input
          type="date"
          aria-label="Choose report date"
          value={date}
          min="2000-01-01"
          max={dayKey()}
          onClick={(e) => {
            try {
              e.currentTarget.showPicker();
            } catch {
              /* native date control */
            }
          }}
          onChange={(e) => {
            if (e.target.value && e.target.validity.valid)
              setDate(e.target.value);
          }}
        />
      </label>
      <button
        aria-label="Next day"
        disabled={date >= dayKey()}
        onClick={() => setDate(move(date, 1))}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
export function Sheet({
  children,
  title,
  close,
  kind = "",
}: {
  children: ReactNode;
  title: string;
  close: () => void;
  kind?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-labelledby="dialogheading"
      className={kind}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="sheet">
        <div className="spread">
          <h2 id="dialogheading">{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Empty({
  title,
  text,
  href,
  action,
}: {
  title: string;
  text: string;
  href: string;
  action: string;
}) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{text}</p>
      <a className="btn" href={href}>
        {action}
        <ArrowRight size={17} />
      </a>
    </div>
  );
}
export const arrow = <ArrowUpRight size={18} />;
export function download(filename: string, text: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
