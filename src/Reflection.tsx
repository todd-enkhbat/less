import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Feather,
  PenLine,
  Sparkles,
  X,
} from "lucide-react";
import { total, type Report } from "./model";
import {
  periods,
  reasons,
  priorities,
  experiences,
  outcomes,
  type Interpretation,
} from "./insights";
import type { Shared } from "./ui";

export function Rating({
  title,
  value,
  onChange,
  low,
  high,
}: {
  title: string;
  value?: number;
  onChange: (v?: number) => void;
  low: string;
  high: string;
}) {
  return (
    <fieldset className="rating">
      <legend>{title}</legend>
      <div className="ratings">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            aria-label={title.includes("control") ? "Control " + n : undefined}
            aria-pressed={value === n}
            onClick={() => onChange(n === value ? undefined : n)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="spread">
        <small>{low}</small>
        <small>{high}</small>
      </div>
    </fieldset>
  );
}
export function Pick({
  title,
  value,
  onChange,
  options,
}: {
  title: string;
  value?: string;
  onChange: (v?: string) => void;
  options: string[];
}) {
  return (
    <label>
      {title}
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || undefined)}
      >
        <option value="">Skip</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
export function Many({
  title,
  values,
  options,
  update,
}: {
  title: string;
  values: string[];
  options: string[];
  update: (v: string[]) => void;
}) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className="choices filters">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={values.includes(o)}
            onClick={() =>
              update(
                values.includes(o)
                  ? values.filter((x) => x !== o)
                  : [...values, o],
              )
            }
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
export function BasicContext({
  r,
  change,
}: {
  r: Partial<Report>;
  change: (v: Partial<Report>) => void;
}) {
  return (
    <>
      <div className="duo">
        <Pick
          title="Original purpose"
          value={r.purpose}
          options={reasons}
          onChange={(purpose) => change({ purpose })}
        />
        <Pick
          title="Time of day"
          value={r.period}
          options={periods}
          onChange={(period) => change({ period })}
        />
        <label>
          Number of checks
          <input
            type="number"
            inputMode="numeric"
            min="0"
            max="9999"
            placeholder="If known…"
            value={r.checks ?? ""}
            onChange={(e) =>
              change({
                checks:
                  e.target.value === "" ? undefined : Number(e.target.value),
              })
            }
          />
        </label>
        <Pick
          title="Kept going longer?"
          value={r.continued}
          options={["Yes", "No", "Unsure"]}
          onChange={(continued) => change({ continued })}
        />
      </div>
    </>
  );
}
export function Experience({
  r,
  change,
  error,
}: {
  r: Report;
  error: string;
  change: (v: Partial<Report>) => void;
}) {
  return (
    <div className="stack experience">
      <fieldset>
        <legend>How did this time feel?</legend>
        <div className="choices filters">
          {experiences.map((o) => (
            <button
              type="button"
              key={o}
              aria-pressed={r.experience === o}
              onClick={() =>
                change({ experience: r.experience === o ? undefined : o })
              }
            >
              {o}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="duo">
        <Pick
          title="Original purpose"
          value={r.purpose}
          options={reasons}
          onChange={(purpose) => change({ purpose })}
        />
        <label>
          Unintentional minutes
          <input
            type="number"
            inputMode="numeric"
            min="0"
            max={total(r.apps)}
            aria-invalid={error.includes("minutes")}
            aria-describedby={
              error.includes("minutes") ? "entryError" : undefined
            }
            placeholder="If known…"
            value={r.unintentional ?? ""}
            onChange={(e) =>
              change({
                unintentional:
                  e.target.value === "" ? undefined : Number(e.target.value),
              })
            }
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="error" id="entryError">
          {error}
        </p>
      )}
      <small>
        Only you can say how much felt unintentional. Enter 0 to record none, or
        leave it blank if unsure.
      </small>
      <Rating
        title="How satisfying was that time?"
        low="Not at all"
        high="Very"
        value={r.satisfaction}
        onChange={(satisfaction) => change({ satisfaction })}
      />
      <Rating
        title="How much control did you feel?"
        low="Very little"
        high="Complete"
        value={r.control}
        onChange={(control) => change({ control })}
      />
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
      <details>
        <summary>
          More context <ChevronDown size={17} />
        </summary>
        <div className="duo">
          <Pick
            title="Purpose achieved?"
            value={r.achieved}
            options={outcomes}
            onChange={(achieved) => change({ achieved })}
          />
          <Pick
            title="Kept going longer?"
            value={r.continued}
            options={["Yes", "No", "Unsure"]}
            onChange={(continued) => change({ continued })}
          />
          <Pick
            title="Priority supported"
            value={r.aligned}
            options={[...priorities, "None"]}
            onChange={(aligned) => change({ aligned })}
          />
          <Pick
            title="What got displaced?"
            value={r.displaced}
            options={["Nothing", ...priorities, "Other"]}
            onChange={(displaced) => change({ displaced })}
          />
          <Pick
            title="Time of day"
            value={r.period}
            options={periods}
            onChange={(period) => change({ period })}
          />
          <label>
            Number of checks
            <input
              type="number"
              min={0}
              max={9999}
              aria-invalid={error.includes("checks")}
              aria-describedby={
                error.includes("checks") ? "entryError" : undefined
              }
              inputMode="numeric"
              placeholder="If known…"
              value={r.checks ?? ""}
              onChange={(e) =>
                change({
                  checks:
                    e.target.value === "" ? undefined : Number(e.target.value),
                })
              }
            />
          </label>
        </div>
      </details>
    </div>
  );
}
export function Reading({
  result,
  ai = false,
  compact = false,
  edited = false,
}: {
  result: Interpretation;
  ai?: boolean;
  compact?: boolean;
  edited?: boolean;
}) {
  return (
    <div className="interpret">
      <h3>
        {ai ? (
          <>
            <Sparkles size={18} />
            {edited ? "AI reflection · edited" : "AI reflection"}
          </>
        ) : (
          "A closer look"
        )}
      </h3>
      {!compact && <p>{result.observation}</p>}
      <p className="meaning">{result.interpretation}</p>
      <small>{result.limitation}</small>
    </div>
  );
}
export function ActionPlan({
  action,
  suggestion,
  commit,
  standalone = false,
}: {
  action?: string;
  suggestion: string;
  commit: (value?: string) => void;
  standalone?: boolean;
}) {
  const [editing, edit] = useState(false);
  const [draft, setDraft] = useState("");
  const [dismissed, hide] = useState(false);
  if (!action && dismissed && !standalone)
    return (
      <button type="button" className="text" onClick={() => hide(false)}>
        Show suggestion
      </button>
    );
  return (
    <section className="intentPlan">
      <h3>
        <Feather size={18} />
        {action ? "My next step" : "One idea to try"}
      </h3>
      {editing ? (
        <>
          <label>
            What would you like to do?
            <textarea
              maxLength={240}
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </label>
          <div className="choices">
            <button
              type="button"
              className="text"
              disabled={!draft.trim()}
              onClick={() => {
                commit(draft.trim());
                edit(false);
              }}
            >
              <Check size={16} />
              Save step
            </button>
            <button
              type="button"
              className="text secondary"
              onClick={() => edit(false)}
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <p>{action || suggestion}</p>
          <div className="choices">
            {!action && (
              <button
                type="button"
                className="text"
                onClick={() => commit(suggestion)}
              >
                Use this idea <ArrowRight size={15} />
              </button>
            )}
            <button
              type="button"
              className="text"
              onClick={() => {
                setDraft((action || suggestion).slice(0, 240));
                edit(true);
              }}
            >
              <PenLine size={15} />
              Edit
            </button>
            <button
              type="button"
              className="text secondary"
              onClick={() => {
                if (action) commit(undefined);
                hide(true);
              }}
            >
              <X size={15} />
              {action ? "Remove" : "Dismiss"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
export function SavedAction({ data, save, notify }: Shared) {
  if (!data.action) return null;
  return (
    <div className="savedAction">
      <ActionPlan
        standalone
        action={data.action}
        suggestion=""
        commit={(action) => {
          save({ action });
          notify(action ? "Next step saved" : "Next step removed");
        }}
      />
    </div>
  );
}
