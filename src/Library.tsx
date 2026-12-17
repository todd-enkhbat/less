import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  ExternalLink,
  Feather,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  collections,
  categorise,
  similar,
  type Item,
  type Category,
} from "./model";
import { Empty, Sheet, type Shared } from "./ui";
import { Status, Upload } from "./Mirror";
import { ask, compress, disclosure, readText, useJob } from "./assistant";
type LibraryProps = Shared & { sub: string; close: () => void };
function Add({
  data,
  save,
  notify,
  ai,
  close,
  existing,
}: LibraryProps & { existing?: Item }) {
  const [title, setTitle] = useState(existing?.title || "");
  const [link, setLink] = useState(existing?.url || "");
  const [notes, setNotes] = useState(existing?.notes || "");
  const [category, setCategory] = useState<Category | "">(
    existing?.category || "",
  );
  const [minutes, setMinutes] = useState(String(existing?.minutes || 30));
  const [keepImage, setKeepImage] = useState(!!existing?.image);
  const [image, setImage] = useState(existing?.image || "");
  const [info, setInfo] = useState("");
  const [summary, setSummary] = useState(existing?.ai ? existing.summary : "");
  const [aiSimilar, setSimilar] = useState("");
  const job = useJob();
  const name =
    title.trim() ||
    notes.trim().split(/[.\n]/)[0].slice(0, 75) ||
    link.trim().slice(0, 75) ||
    (image && keepImage ? "Saved image" : "");
  const type = category || categorise(title + " " + notes + " " + link);
  const others = data.items.filter((i) => i.id !== existing?.id);
  const match =
    similar({ title: name, url: link.trim(), notes }, others)[0]?.title ||
    aiSimilar;
  const uploaded = image.startsWith("data:");
  function analyse() {
    job.run(
      "Organising your idea…",
      () =>
        ask(
          ai,
          "library",
          {
            title,
            notes,
            savedTitles: others.slice(0, 25).map((i) => i.title),
          },
          uploaded ? image : undefined,
        ),
      (result) => {
        setTitle(result.title);
        setCategory(result.category);
        setMinutes(String(result.minutes));
        setSummary(result.summary);
        setSimilar(others.find((i) => i.title === result.similar)?.title || "");
        setInfo("AI suggestions applied. Review before saving.");
      },
    );
  }
  async function load(file: File) {
    const large = await compress(file);
    const thumbnail = await compress(file, 760);
    let text = "";
    try {
      text = await readText(large, job.setProgress);
    } catch {
      /* image can be saved without transcription */
    }
    return { thumbnail, text };
  }
  return (
    <Sheet title={existing ? "Edit saved idea" : "Save an idea"} close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name) {
            job.setError(
              image
                ? "Add a title, link or note, or choose to keep this image."
                : "Add an image, title, link or note first.",
            );
            return;
          }
          if (link && !/^https?:\/\//i.test(link.trim())) {
            job.setError("Use a link beginning with https:// or http://.");
            return;
          }
          const item: Item = {
            id: existing?.id ?? crypto.randomUUID(),
            title: name,
            notes: notes.trim(),
            url: link.trim(),
            image: keepImage ? image : undefined,
            category: type,
            minutes: Number(minutes),
            summary:
              summary ||
              notes
                .trim()
                .split(/(?<=[.!?])\s/)[0]
                .slice(0, 175),
            ai: !!summary,
          };
          save({
            items: existing
              ? data.items.map((i) => (i.id === item.id ? item : i))
              : [item, ...data.items],
          });
          close();
          notify("Saved to " + type);
        }}
      >
        <fieldset disabled={!!job.pending} className="stack">
          <Upload
            source={image}
            onFile={(f) =>
              job.run(
                "Reading image on this device…",
                () => load(f),
                ({ thumbnail, text }) => {
                  setKeepImage(false);
                  setImage(thumbnail);
                  if (text && !notes) setNotes(text.slice(0, 4000));
                  setInfo(
                    text && !notes
                      ? "Text extracted. Check it before saving."
                      : "Image ready. Add a few words to help sort it.",
                  );
                },
              )
            }
            clear={() => setImage("")}
          />
          <Status {...job} />
          {uploaded && (
            <div className="consent">
              <label>
                <input
                  type="checkbox"
                  checked={keepImage}
                  onChange={(e) => setKeepImage(e.target.checked)}
                />
                Keep a copy of this image in this browser
              </label>
            </div>
          )}
          <small>
            Check your notes for personal details before saving. Links are
            stored without fetching the post.
          </small>
          <label>
            Title
            <input
              placeholder="An idea for the weekend"
              value={title}
              maxLength={100}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Notes
            <textarea
              rows={3}
              maxLength={4000}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setSummary("");
              }}
              placeholder="Paste a caption or write down what you want to try…"
            />
          </label>
          <label>
            Link (optional)
            <input
              type="url"
              placeholder="https://…"
              maxLength={1200}
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
          </label>
          <div className="fields">
            <label>
              Collection
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category | "")}
              >
                <option value="">
                  Auto · {categorise(title + " " + notes + " " + link)}
                </option>
                {collections.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Minutes
              <input
                type="number"
                required
                min="1"
                max="720"
                inputMode="numeric"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
              />
            </label>
          </div>
          {ai !== "local" && (
            <>
              <small>
                {disclosure(
                  ai,
                  "the title, notes, saved titles and any attached upload",
                )}
              </small>
              <button
                type="button"
                className="text"
                disabled={!name}
                onClick={analyse}
              >
                <Sparkles size={17} />
                Organise with {ai === "server" ? "Gemini" : "device AI"}
              </button>
            </>
          )}
          {info && <small role="status">{info}</small>}
          {summary && <p>{summary}</p>}
          {match && (
            <p className="answer" role="status">
              Similar to “{match}” in your library. You can keep both.
            </p>
          )}

          <button className="btn wide">
            <Check size={17} />
            {existing ? "Save changes" : "Save to library"}
          </button>
        </fieldset>
      </form>
    </Sheet>
  );
}
export function Library(props: LibraryProps) {
  const { sub, close, data, save, notify } = props;
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [confirm, setConfirm] = useState(false);
  const selected = data.items.find((i) => i.id === sub.replace(/^edit\//, ""));
  const list = data.items.filter(
    (i) =>
      (!filter || i.category === filter) &&
      [i.title, i.notes, i.url, i.category, i.summary]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const cats = collections.filter((c) =>
    data.items.some((i) => i.category === c),
  );
  return (
    <>
      <div className="intro spread pagehead">
        <div>
          <h1>Digital Library</h1>
          <p>Keep an idea close until you have time to try it.</p>
        </div>
        <a className="btn" href="#library/add">
          <Plus size={18} />
          Save an idea
        </a>
      </div>
      {data.items.length ? (
        <>
          <div className="tools">
            <label className="search">
              <Search size={18} />
              <input
                aria-label="Search library"
                type="search"
                placeholder="Search your library…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <div className="choices filters">
              {["", ...cats].map((c) => (
                <button
                  key={c}
                  aria-pressed={filter === c}
                  onClick={() => setFilter(c)}
                >
                  {c || "All ideas"}
                </button>
              ))}
            </div>
          </div>
          <div className="collection">
            {list.map((item) => (
              <a href={"#library/" + item.id} key={item.id}>
                {item.image ? (
                  <img src={item.image} width="480" height="320" alt="" />
                ) : (
                  <div className="note">
                    <Feather />
                    {item.summary || item.title}
                  </div>
                )}
                <h2>{item.title}</h2>
                <div className="spread">
                  <small>
                    <BookOpen size={15} />
                    {item.category}
                  </small>
                  <small>
                    <Clock3 size={14} />
                    {item.minutes} min
                  </small>
                </div>
              </a>
            ))}
          </div>
          {!list.length && (
            <div className="empty">
              <h2>No matching ideas</h2>
              <button
                className="text"
                onClick={() => {
                  setQuery("");
                  setFilter("");
                }}
              >
                Clear search and filters
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="card">
          <Empty
            title="Your first saved idea"
            text="Add a recipe, a screenshot, a link or a few notes. We’ll suggest a collection and you can change it."
            action="Save an idea"
            href="#library/add"
          />
        </div>
      )}
      {sub === "add" || (sub.startsWith("edit/") && selected) ? (
        <Add {...props} existing={selected} />
      ) : (
        selected && (
          <Sheet
            title={selected.title}
            close={() => {
              setConfirm(false);
              close();
            }}
          >
            <div className="stack">
              {selected.image && (
                <img
                  className="detail"
                  src={selected.image}
                  width="460"
                  height="270"
                  alt={selected.title}
                />
              )}
              <small>
                {selected.category} · {selected.minutes} min
              </small>
              {selected.summary && selected.summary !== selected.notes && (
                <p className="answer">
                  {selected.ai ? "AI summary · " : ""}
                  {selected.summary}
                </p>
              )}
              <p className="pre">{selected.notes}</p>
              {selected.url && (
                <a
                  className="text"
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open original <ExternalLink size={17} />
                </a>
              )}
              <a className="btn" href={"#offline/" + selected.id}>
                Try it offline <ArrowRight size={17} />
              </a>
              <div className="spread">
                <a className="text" href={"#library/edit/" + selected.id}>
                  Edit idea
                </a>
                <button
                  className="text danger"
                  onClick={() => {
                    if (!confirm) {
                      setConfirm(true);
                      return;
                    }
                    save({
                      items: data.items.filter((i) => i.id !== selected.id),
                    });
                    setConfirm(false);
                    setFilter("");
                    close();
                    notify("Idea removed");
                  }}
                >
                  <Trash2 size={17} />
                  {confirm ? "Confirm removal" : "Remove"}
                </button>
              </div>
            </div>
          </Sheet>
        )
      )}
    </>
  );
}
