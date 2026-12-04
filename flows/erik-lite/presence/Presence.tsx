"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Input } from "@/components/form/Input";
import { NumberField } from "@/components/form/NumberField";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { useLoop } from "@/lib/loop-store";
import { GOAL_SIGNALS, PRESENCE_LAYOUT_COPY as L, SIGNAL_DATA_COPY as SD, SIGNAL_SOURCES, type SignalSourceId } from "@/mock/eric";
import { saveAnswer, useCheckIns } from "@/flows/erik-lite/home/check-in-store";
import { useDayBar } from "@/flows/erik-lite/home/day-bar";
import { START, type Day } from "@/flows/erik-lite/home/home-days";
import { saveAspired, saveCurrentRole, saveSignals, setWinDone, useHome } from "@/flows/erik-lite/home/home-store";
import { AGENT_QUESTIONS } from "@/flows/erik-lite/onboarding/deeper-questions";
import { saveNorthStar, useNorthStar } from "@/flows/erik-lite/plan/welcome";
import { addProfileFile, profileFileId, removeProfileFile, useProfileFiles } from "@/flows/erik-lite/profile-files";
import { sectionHref } from "@/flows/erik-lite/sections";

/**
 * Presence & Signal Data on the phone (Erik, 3 Dec), from Eric 12/2's: one column, top to bottom.
 * Her Positioning Statement, with her role today and the role she's aiming for. Where you stand:
 * a win to add, when there is one; her six signals as numbers, which she updates in one form; and
 * ExecEngine's read, with the two things to do next. Who you are: the four questions from her
 * check-in (her obstacle, success in 12 months, growth goals, leadership impact), her answers, each
 * to edit or add, as the check-in says she can here.
 */

const COPY = {
  eyebrow: "Presence & Signal Data",
  heading: "Where you stand",
  since: (date: string) => `Since ${date}`,
  statement: "Your Positioning Statement",
  sampleStatement: "I’m a VP of Marketing, and I’m ready to become a thought leader.",
  sampleRole: "VP of Marketing",
  statementField: "Your Positioning Statement",
  editName: (what: string) => `Edit ${what}`,
  signalsLead: "What you’ve put out there, as numbers you keep up to date.",
  noneYet: "Add your numbers once, and ExecEngine can say where your effort counts most and how your momentum is tracking.",
  addFirst: "Add your numbers",
  whoLead: "From your check-ins. Change anything that’s moved on.",
  notAdded: "Not added",
  files: "Your resume and LinkedIn",
  filesNone: "None added yet.",
  filesUpdate: "Update",
  filesUpdateName: "Update your resume and LinkedIn",
  filesDone: "Done",
  filesAdd: "Add a file",
  filesNote: "A PDF of your resume, or screenshots of your LinkedIn profile.",
  fileOpen: (name: string) => `Open ${name} in your Library`,
  fileRemove: "Remove",
  fileRemoveName: (name: string) => `Remove ${name}`,
  fileAdded: (name: string) => `Added ${name}.`,
  fileRemoved: (name: string) => `Removed ${name}.`,
  viewWho: "View Who You Are",
  hideWho: "Hide Who You Are",
  example: "For example:",
  answerLabel: (topic: string) => topic,
  toward: (role: string) => `To get to ${role}`,
  forNow: "For where you’re going",
};

/** Her numbers on each day, as the prototype has them: none on Day 1 (adding them is one of her
 *  first moves), her starting numbers on Days 3 and 7, and some growth by Day 20. */
const START_NUMBERS: Record<SignalSourceId, number> = { linkedin: 1240, podcast: 1, speaking: 1, writing: 4, events: 2, press: 2 };
const DAY_NUMBERS: Record<Day, Partial<Record<SignalSourceId, number>>> = {
  1: {},
  3: START_NUMBERS,
  7: START_NUMBERS,
  20: { linkedin: 1318, podcast: 1, speaking: 1, writing: 6, events: 3, press: 2 },
};
/** Her answers to the four, as her check-ins left them: none on Day 1, before her first one. */
const SAMPLE_ANSWERS: Record<string, string> = {
  obstacle: "I’m well known inside the company, but almost no one outside it knows my work on campaign measurement.",
  success: "Promoted to VP, Campaigns, with two conference talks and a regular byline in the trade press.",
  growth: "Speak at more industry events, post on LinkedIn every week, and build relationships with AdTech leaders.",
  impact: "I lead a team of 22 across three regions and rebuilt how we measure campaigns, cutting wasted spend by 18%.",
};

/** A win on Day 20 that her numbers don't show yet: the podcast spot Home says is confirmed. */
const WIN = { id: "win-marketing-leaders", signal: "podcast" as SignalSourceId, text: "Your guest spot on The Marketing Leaders podcast is confirmed. Add it to Podcast interviews?" };

const fmt = (n: number) => n.toLocaleString("en-US");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const short = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};
const num = (s: string) => Number(s.replace(/[^\d.-]/g, "")) || 0;

/** Where each signal's next step goes: the Workshop, set to where it's going, or the feed filtered
 *  to events. */
const goHref = (s: (typeof SIGNAL_SOURCES)[number]) =>
  s.goTo.tab === "insights"
    ? `${sectionHref("insights")}&show=attend`
    : `${sectionHref("advisor")}${s.goTo.target ? `&target=${encodeURIComponent(s.goTo.target)}` : ""}`;

export function Presence() {
  const day = useDayBar();
  const home = useHome();
  const checkIns = useCheckIns();
  const loop = useLoop();
  const north = useNorthStar();

  // Her statement: what onboarding saved, changed here if she edits it.
  const [statement, setStatement] = useState<string | null>(null);
  const shownStatement = statement ?? north?.statement ?? COPY.sampleStatement;
  const roleToday = home.current ?? (loop.account.jobTitle || COPY.sampleRole);
  // The role she's aiming for, only once she has said it.
  const aspired = home.aspired ?? "";
  const [whoOpen, setWhoOpen] = useState(false);
  const [editingStatement, setEditingStatement] = useState(false);
  const [draft, setDraft] = useState({ statement: "", today: "", aspired: "" });

  // Her six signals: the day's, with what she has reported over them. Where she started is the
  // day's first number, or her own first report.
  const base = DAY_NUMBERS[day];
  const signals = SIGNAL_SOURCES.map((s) => {
    const own = home.signals[s.id];
    const now = own ?? base[s.id] ?? null;
    const start = START_NUMBERS[s.id] !== undefined && day !== 1 ? START_NUMBERS[s.id] : (own ?? null);
    return { ...s, doMore: s.plain?.doMore ?? s.doMore, action: s.plain?.action ?? s.action, now, start, grew: now !== null && start !== null ? Math.max(0, now - start) : 0 };
  });
  const [updating, setUpdating] = useState(false);
  const [numDraft, setNumDraft] = useState<Partial<Record<SignalSourceId, string>>>({});
  const [news, setNews] = useState("");
  const [justGrew, setJustGrew] = useState<{ label: string; by: string; now: string }[]>([]);
  const [adding, setAdding] = useState<string | null>(null);
  const updateForm = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (updating) updateForm.current?.querySelector("input")?.focus();
  }, [updating]);

  function startUpdating(win?: typeof WIN) {
    setNumDraft(
      Object.fromEntries(signals.map((s) => [s.id, win?.signal === s.id ? String((s.now ?? 0) + 1) : s.now === null ? "" : String(s.now)]))
    );
    setAdding(win?.id ?? null);
    setNews("");
    setUpdating(true);
  }
  function stopUpdating(save: boolean) {
    if (save) {
      const gains: { label: string; by: string; now: string }[] = [];
      const numbers: Partial<Record<string, number>> = {};
      for (const s of signals) {
        const typed = numDraft[s.id] ?? "";
        if (typed === "") continue;
        const now = num(typed);
        if (now === s.now) continue;
        if (s.now !== null && now > s.now) gains.push({ label: s.label, by: fmt(now - s.now), now: fmt(now) });
        numbers[s.id] = now;
      }
      saveSignals(numbers, adding ?? undefined);
      setJustGrew(gains);
      setNews(gains.length ? `${L.updated} ${SD.goodJob} ${SD.justGrew(gains)}` : L.updated);
    }
    setUpdating(false);
  }

  // ExecEngine's read: tied to what success looks like for her (or her statement), it suggests the
  // two signals that most need her, the ones her goal points at and that haven't moved first.
  const answers: Record<string, string | undefined> = { ...(day === 1 ? {} : SAMPLE_ANSWERS), ...checkIns.answers };
  const goalText = answers.success ?? answers.growth ?? shownStatement;
  // Her goal, quoted, when she has said it; otherwise the role she's aiming for, which is short
  // enough to lead with on the phone (her whole statement isn't).
  const lead =
    answers.success || answers.growth ? SD.lead("goal", goalText) : aspired ? COPY.toward(aspired) : COPY.forNow;
  const known = signals.filter((s) => s.now !== null);
  const missing = signals.filter((s) => s.now === null);
  const rank = (s: (typeof signals)[number]) => (s.start ? s.grew / s.start : s.grew);
  const pointsAt = (s: (typeof signals)[number]) => GOAL_SIGNALS[s.id].test(goalText);
  const [first, second] = [...known].sort((a, b) => rank(a) - rank(b) || Number(pointsAt(b)) - Number(pointsAt(a)));
  const still = [first, second].filter((s) => s && s.grew === 0).map((s) => s.label);
  const grown = signals.filter((s) => s.grew > 0);
  const goodJob = justGrew.length
    ? SD.justGrew(justGrew)
    : grown.length
      ? SD.grewSince(
          grown.slice(0, 2).map((s) => s.label),
          Math.max(0, grown.length - 2)
        )
      : null;
  const win = day === 20 && !home.winsDone.includes(WIN.id) ? WIN : null;

  return (
    <div className="ehome epres">
      <header className="ehome__head">
        <p className="ehome__eyebrow">
          <Icon name="trend-up" size={16} />
          {COPY.eyebrow}
        </p>
        <h1 className="ehome__greeting">{COPY.heading}</h1>
        <p className="ehome__on-tap">{COPY.since(short(START))}</p>
      </header>

      {/* Her Positioning Statement, dark, like the insight of the day on Home. */}
      <div className={`epres__card${whoOpen ? " is-open" : ""}`}>
      <section className="ehome__insight epres__statement" aria-labelledby="epres-statement">
        <div className="epres__card-head">
          <h2 className="ehome__eyebrow" id="epres-statement">
            <Icon name="compass" size={16} />
            {COPY.statement}
          </h2>
          {editingStatement ? null : (
            <button
              type="button"
              className="link epres__edit-link"
              aria-label={COPY.editName(COPY.statement)}
              onClick={() => {
                setDraft({ statement: shownStatement, today: roleToday, aspired });
                setEditingStatement(true);
              }}
            >
              <Icon name="pencil" size={16} />
              {L.edit}
            </button>
          )}
        </div>
        {editingStatement ? (
          <form
            className="epres__edit epres__edit--inverse"
            onSubmit={(event) => {
              event.preventDefault();
              const text = draft.statement.trim();
              if (!text) return;
              setStatement(text);
              saveNorthStar({ statement: text, direction: north?.direction ?? "" });
              if (draft.today.trim() && draft.today.trim() !== roleToday) saveCurrentRole(draft.today);
              if (draft.aspired.trim() !== aspired) saveAspired(draft.aspired);
              setEditingStatement(false);
            }}
          >
            <Input multiline label={COPY.statementField} value={draft.statement} onChange={(e) => setDraft((d) => ({ ...d, statement: e.target.value }))} />
            <Input label={L.todayField} value={draft.today} onChange={(e) => setDraft((d) => ({ ...d, today: e.target.value }))} />
            <Input label={L.aspiredRole} value={draft.aspired} onChange={(e) => setDraft((d) => ({ ...d, aspired: e.target.value }))} />
            <div className="who-box__actions">
              <Button type="submit" variant="primary" size="sm" disabled={!draft.statement.trim()}>
                {L.save}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setEditingStatement(false)}>
                {L.cancel}
              </Button>
            </div>
          </form>
        ) : (
          <>
            <blockquote className="epres__quote">“{shownStatement}”</blockquote>
            <dl className="epres__roles">
              <div>
                <dt>{L.today}</dt>
                <dd>{roleToday}</dd>
              </div>
              <div>
                <dt>{L.aspiredRole}</dt>
                <dd className={aspired ? undefined : "is-empty"}>{aspired || COPY.notAdded}</dd>
              </div>
            </dl>
            <ProfileFiles />
          </>
        )}
        {/* Who you are: her four answers from the check-in, folded into the card until she opens them. */}
        <button type="button" className="epres__toggle" aria-expanded={whoOpen} aria-controls="epres-who" onClick={() => setWhoOpen((o) => !o)}>
          {whoOpen ? COPY.hideWho : COPY.viewWho}
          <Icon name={whoOpen ? "chevron-up" : "chevron-down"} size={16} />
        </button>
      </section>
      <div className="epres__who" id="epres-who" hidden={!whoOpen}>
        <p className="epres__who-lead">{COPY.whoLead}</p>
        {AGENT_QUESTIONS.map((q) => (
          <WhoBox key={q.id} topic={q.topic} example={q.example} answer={answers[q.id]} onSave={(text) => saveAnswer(q.id, text)} />
        ))}
      </div>
      </div>

      <section className="epres__where" aria-labelledby="epres-signals">
        <h2 className="ehome__section-title" id="epres-signals">
          {L.signals}
        </h2>
        <p className="ehome__lead">{COPY.signalsLead}</p>

        {win && !updating ? (
          <div className="epres__win">
            <p className="ehome-card__eyebrow">
              <Icon name="bell" size={16} />
              {SD.winLabel}
            </p>
            <p>{win.text}</p>
            <div className="who-box__actions">
              <Button variant="primary" size="sm" onClick={() => startUpdating(win)}>
                {SD.addIt}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setWinDone(win.id)}>
                {SD.notNow}
              </Button>
            </div>
          </div>
        ) : null}

        {updating ? (
          <form
            ref={updateForm}
            className="epres__form card"
            onSubmit={(event) => {
              event.preventDefault();
              stopUpdating(true);
            }}
          >
            <p className="ehome__lead">{L.updateLead}</p>
            {signals.map((s) => (
              <NumberField
                key={s.id}
                label={s.label}
                value={numDraft[s.id] ?? ""}
                onChange={(value) => setNumDraft((d) => ({ ...d, [s.id]: value }))}
                size={s.id === "linkedin" ? "wide" : "compact"}
                placeholder=""
              />
            ))}
            <div className="who-box__actions">
              <Button type="submit" variant="primary" size="sm">
                {L.save}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => stopUpdating(false)}>
                {L.cancel}
              </Button>
            </div>
          </form>
        ) : known.length ? (
          <>
            <ul className="epres__tiles">
              {signals.map((s) => (
                <li key={s.id} className={`epres__tile${s.now === null ? " is-empty" : ""}`}>
                  <span className="epres__value">{s.now === null ? "—" : fmt(s.now)}</span>
                  <span className="epres__label">{s.label}</span>
                  {s.now === null ? (
                    <span className="epres__grew epres__grew--none">{L.notAdded}</span>
                  ) : s.grew ? (
                    <span className="epres__grew">
                      <Icon name="arrow-up" size={12} />
                      {L.grew(fmt(s.grew))}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
            <Button variant="secondary" size="sm" onClick={() => startUpdating()}>
              <Icon name="pencil" size={16} />
              {L.update}
            </Button>
          </>
        ) : (
          <div className="ehome__empty epres__none">
            <p>{COPY.noneYet}</p>
            <Button variant="primary" size="sm" onClick={() => startUpdating()}>
              {COPY.addFirst}
            </Button>
          </div>
        )}
        <output className="u-visually-hidden" aria-live="polite">
          {news}
        </output>

        {known.length && !updating ? (
          <div className="epres__read">
            <p className="ehome-card__eyebrow">
              <Icon name="spark" size={16} />
              {SD.assessmentLabel}
            </p>
            {goodJob ? (
              <p className="epres__good">
                <Icon name="star" size={16} />
                <span>
                  <b>{SD.goodJob}</b> {goodJob}
                </span>
              </p>
            ) : null}
            {second ? (
              <p>
                {SD.advice(lead, first.doMore, second.doMore)}
                {still.length ? ` ${SD.stillAll(still)}` : null}
              </p>
            ) : (
              <p>{SD.needs}</p>
            )}
            {second ? (
              <div className="who-box__actions">
                <Link className="btn btn--primary btn--sm" href={goHref(first)}>
                  {first.action}
                </Link>
                <Link className="btn btn--secondary btn--sm" href={goHref(second)}>
                  {second.action}
                </Link>
              </div>
            ) : null}
            {missing.length ? (
              <p className="epres__missing">
                {SD.missing(missing.map((s) => s.label))}{" "}
                <button type="button" className="link" onClick={() => startUpdating()}>
                  {SD.addMissing}
                </button>
              </p>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}

/** One of the four: her answer with Edit, or, empty, what to add with an example and Add it. */
function WhoBox({ topic, example, answer, onSave }: { topic: string; example?: string; answer?: string; onSave: (text: string) => void }): ReactNode {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const opener = useRef<HTMLButtonElement>(null);
  const was = useRef(editing);
  useEffect(() => {
    if (was.current && !editing) opener.current?.focus();
    was.current = editing;
  }, [editing]);
  const open = () => {
    setDraft(answer ?? "");
    setEditing(true);
  };
  return (
    <section className={`epres__box${answer || editing ? "" : " is-empty"}`} aria-label={topic}>
      <div className="epres__card-head">
        <h3 className="epres__box-title">{topic}</h3>
        {editing ? null : (
          <button type="button" ref={opener} className="link epres__edit-link" aria-label={COPY.editName(topic)} onClick={open}>
            <Icon name="pencil" size={16} />
            {L.edit}
          </button>
        )}
      </div>
      {editing ? (
        <form
          className="epres__edit"
          onSubmit={(event) => {
            event.preventDefault();
            onSave(draft);
            setEditing(false);
          }}
        >
          <Input multiline labelHidden label={COPY.answerLabel(topic)} hint={example ? `${COPY.example} “${example}”` : undefined} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="who-box__actions">
            <Button type="submit" variant="primary" size="sm">
              {L.save}
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(false)}>
              {L.cancel}
            </Button>
          </div>
        </form>
      ) : answer ? (
        <p className="epres__answer">{answer}</p>
      ) : example ? (
        <p className="epres__example">
          {COPY.example} “{example}”
        </p>
      ) : null}
    </section>
  );
}

/** Her resume and LinkedIn screenshots, from onboarding: each a link to it in her Library, and
 *  Update, to add a file or take one out. */
function ProfileFiles() {
  const files = useProfileFiles();
  const [editing, setEditing] = useState(false);
  const [said, setSaid] = useState("");
  const libraryHref = (name: string) => `${sectionHref("library")}&show=own&open=${profileFileId(name)}`;
  return (
    <div className="epres__files">
      <div className="epres__card-head">
        <p className="epres__files-label">{COPY.files}</p>
        <button type="button" className="link epres__edit-link" aria-expanded={editing} aria-label={editing ? undefined : COPY.filesUpdateName} onClick={() => setEditing((e) => !e)}>
          {editing ? null : <Icon name="pencil" size={16} />}
          {editing ? COPY.filesDone : COPY.filesUpdate}
        </button>
      </div>
      {editing ? (
        <div className="epres__edit epres__edit--inverse">
          <p className="epres__files-note">{COPY.filesNote}</p>
          {files.length ? (
            <ul className="epres__file-rows">
              {files.map((name) => (
                <li key={name}>
                  <Icon name={/\.pdf$/i.test(name) ? "document" : "image"} size={16} />
                  <span>{name}</span>
                  <button
                    type="button"
                    className="link"
                    aria-label={COPY.fileRemoveName(name)}
                    onClick={() => {
                      removeProfileFile(name);
                      setSaid(COPY.fileRemoved(name));
                    }}
                  >
                    {COPY.fileRemove}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <Button variant="secondary" size="sm" onClick={() => setSaid(COPY.fileAdded(addProfileFile()))}>
            <Icon name="upload" size={16} />
            {COPY.filesAdd}
          </Button>
        </div>
      ) : files.length ? (
        <ul className="epres__file-links">
          {files.map((name) => (
            <li key={name}>
              <Link href={libraryHref(name)} aria-label={COPY.fileOpen(name)}>
                <Icon name={/\.pdf$/i.test(name) ? "document" : "image"} size={16} />
                {name}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="epres__files-none">{COPY.filesNone}</p>
      )}
      <output className="u-visually-hidden" aria-live="polite">
        {said}
      </output>
    </div>
  );
}
