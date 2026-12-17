import { useState } from "react";
import {
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  Check,
  Download,
  Trash2,
} from "lucide-react";
import { type Data, label, total, duration } from "./model";
import { priorities, reasons } from "./insights";
import { Many, Rating } from "./Reflection";
import { Sheet, download, type Shared } from "./ui";
import { type Engine } from "./assistant";

function Consent({
  checked,
  change,
  engine,
}: {
  checked: boolean;
  change: (value: boolean) => void;
  engine: Engine;
}) {
  return (
    <div className="consent">
      <label>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => change(e.target.checked)}
        />
        Allow optional AI analysis
      </label>
      <small>
        {engine === "server"
          ? "Choosing a Gemini action sends the inputs described beside it to Google through the HOURS server."
          : engine === "device"
            ? "Text suggestions use a language model installed in your browser. No uploads are needed."
            : "No generative model is connected. Local tools work without consent. If Gemini becomes available, only an explicit Gemini action sends the listed details to Google."}{" "}
        AI can be wrong. You decide what fits.
      </small>
    </div>
  );
}
function Access({ close }: { close: () => void }) {
  return (
    <Sheet title="Membership concept" close={close}>
      <div className="stack membership">
        <p>
          All features are open in this prototype. There’s no billing or
          sign-up.
        </p>
        <section>
          <div className="spread">
            <h3>HOURS Free</h3>
            <strong>£0</strong>
          </div>
          <p>
            Log your time, set intentions, keep a library, review daily receipts
            and manage your data.
          </p>
        </section>
        <section>
          <div className="spread">
            <h3>HOURS Plus</h3>
            <strong>£4.99 / month</strong>
          </div>
          <p>
            Explore longer-term trends, personalised weekly AI reports and more
            activity ideas.
          </p>
          <small>
            Proposed price only. The price and feature split still need testing
            with users.
          </small>
        </section>
        <section>
          <h3>
            <GraduationCap size={20} /> University access
          </h3>
          <p>
            A university could sponsor Plus for students. Personal entries would
            stay private. Only voluntary, aggregated reporting is proposed. It
            would require separate permission and safeguards for small groups.
          </p>
        </section>
        <small>
          The proposed model relies on subscriptions and sponsorship. There are
          no ads or sales of personal data.
        </small>
      </div>
    </Sheet>
  );
}

export function Profile({
  data,
  save,
  available,
  demoMode,
  swap,
  reset,
  notify,
  setDate,
  sub,
  close,
}: Shared & {
  available: Engine;
  swap: () => void;
  reset: () => void;
  sub: string;
  close: () => void;
}) {
  const [name, setName] = useState(data.name);
  const [hours, setHours] = useState(String(Math.floor(data.intent / 60)));
  const [mins, setMins] = useState(String(data.intent % 60));
  const [focus, setFocus] = useState(data.priorities ?? []);
  const [purposes, setPurposes] = useState(data.reasons ?? []);
  const [control, setControl] = useState(data.usualControl);
  const [consent, setConsent] = useState(data.allowAI ?? false);
  const [confirm, setConfirm] = useState(false);
  const days = Object.keys(data.reports).sort().reverse();
  const setup = sub === "setup";
  const preferencesForm = (
    <form
      className="card stack"
      onSubmit={(e) => {
        e.preventDefault();
        const patch: Partial<Data> = {
          name: name.trim(),
          intent: Number(hours) * 60 + Number(mins),
          priorities: focus,
          reasons: purposes,
          usualControl: control,
          setupDone: true,
        };
        if (setup) patch.allowAI = consent;
        save(patch);
        notify("Preferences saved");
        if (setup) location.replace("#home");
      }}
    >
      <h2>{setup ? "What matters to you?" : "Your intentions"}</h2>
      <label>
        First name (optional)
        <input
          value={name}
          autoComplete="given-name"
          maxLength={32}
          placeholder="Your name…"
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <fieldset>
        <legend>Daily time for social media</legend>
        <div className="duo">
          <label>
            Hours
            <input
              type="number"
              required
              min="0"
              max="24"
              inputMode="numeric"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
            />
          </label>
          <label>
            Minutes
            <input
              type="number"
              required
              min="0"
              max={Number(hours) === 24 ? 0 : 59}
              inputMode="numeric"
              value={mins}
              onChange={(e) => setMins(e.target.value)}
            />
          </label>
        </div>
      </fieldset>
      <small>
        This is a flexible intention. It sets the starting time for new reports.
        You can change it on any day.
      </small>
      <Many
        title="What would you like to make time for?"
        options={priorities}
        values={focus}
        update={setFocus}
      />
      <Many
        title="Why do you usually open social apps?"
        options={reasons}
        values={purposes}
        update={setPurposes}
      />
      <Rating
        title="How much control do you usually feel?"
        value={control}
        onChange={setControl}
        low="Very little"
        high="Complete"
      />
      {setup && (
        <Consent checked={consent} change={setConsent} engine={available} />
      )}
      <div className="choices">
        <button className="btn">
          <Check size={16} />
          {setup ? "Save and start" : "Save preferences"}
        </button>
        {setup && (
          <a className="text" href="#home">
            Skip for now
          </a>
        )}
      </div>
    </form>
  );
  if (setup)
    return (
      <div className="setup">
        <div className="intro pagehead">
          <h1>Make time for what matters.</h1>
          <p>
            Tell HOURS what you want from social media. Log a day, decide which
            moments felt useful and try an idea you saved.
          </p>
        </div>
        {preferencesForm}
        <button
          className="text"
          onClick={demoMode ? () => location.replace("#home") : swap}
        >
          Explore demo <ArrowRight size={17} />
        </button>
      </div>
    );
  return (
    <>
      <div className="intro pagehead">
        <h1>Profile</h1>
        <p>Consume less. Utilise more.</p>
      </div>
      <div className="split settingsLayout">
        <div className="stack">
          <div className="card sage stack">
            <h2>{demoMode ? "Demo mode" : "My data"}</h2>
            <p>
              {demoMode
                ? `Explore ${data.name ? data.name + "’s " : ""}fictional reports and saved ideas. Sample data is separate from your own entries.`
                : "Your entries stay in this browser, separate from the demo."}
            </p>
            <button className="btn" onClick={swap}>
              {demoMode ? "Use my own data" : "Switch to demo"}
              <ArrowRight size={18} />
            </button>
          </div>
          <div className="card stack">
            <h2>
              <ShieldCheck size={20} /> Privacy and AI
            </h2>
            <p>
              We keep reports, saved content and notes in this browser so you
              can revisit them. Anyone using this browser profile can see them.
            </p>
            <Consent
              checked={!!data.allowAI}
              engine={available}
              change={(allowAI) => {
                save({ allowAI });
                notify(allowAI ? "AI preference saved" : "AI tools turned off");
              }}
            />
            <a className="rowlink line" href="#profile/privacy">
              How your data is used <ArrowRight size={16} />
            </a>
            <div className="choices">
              <button
                className="text"
                onClick={() =>
                  download(
                    "hours-" + (demoMode ? "demo" : "personal") + ".json",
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
          <a className="card spread conceptLink" href="#profile/membership">
            <div>
              <h2>Membership</h2>
              <small>Explore the proposed Free and Plus plans</small>
            </div>
            <ArrowRight size={19} />
          </a>
        </div>
        {preferencesForm}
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
              <small>{duration(total(data.reports[d].apps))}</small>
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
              This can’t be undone. It won’t delete information already sent to
              an AI provider.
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
      {sub === "membership" && <Access close={close} />}
      {sub === "privacy" && (
        <Sheet title="Your data and choices" close={close}>
          <div className="stack membership">
            <section>
              <h3>On this device</h3>
              <p>
                HOURS doesn’t track your phone or connect to social accounts.
                Local reading uses an English text recognition model. Confirm
                the minutes before you save. Report images are discarded when
                you close the editor. New Library images are kept only if you
                choose to save a compressed copy. Check the extracted text for
                personal details.
              </p>
            </section>
            <section>
              <h3>Optional analysis</h3>
              <p>
                AI tools require your permission and a separate action each
                time. Device AI works locally when supported. With Gemini, the
                selected image or the details named near the button travel
                through the HOURS server to Google. Weekly analysis leaves out
                your name, images and written notes.
              </p>
              <p>
                Numbers are calculated locally. Suggestions can be incomplete or
                wrong. You can edit or remove an AI interpretation in its
                receipt. Editing that day’s answers clears the old
                interpretation. Changes to your preferences apply to future
                analyses.
              </p>
            </section>
            <section>
              <h3>Change your mind</h3>
              <p>
                Turn off AI at any time. Delete individual reports in the screen
                time editor, or export and clear this space in Profile. Local
                deletion doesn’t erase copies you downloaded or data an AI
                provider may retain. Avoid identifying details.
              </p>
            </section>
          </div>
        </Sheet>
      )}
    </>
  );
}
