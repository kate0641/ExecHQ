"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { shortCapsDate } from "@/components/dates";
import { Input } from "@/components/form/Input";
import { NumberField } from "@/components/form/NumberField";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { nextRole, useNorthStar, type NorthStarSaved } from "@/flows/execengine/north-star";
import { whenPhrase } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import { noteWins, saveSignalReport, useNotedWins, useSignalReports } from "@/lib/signal-reports";
import { signalRows, withAdded } from "@/lib/presence";
import { useAddedPresence, useBaseline, useCurrent } from "@/lib/presence-store";
import {
  PRESENCE_LAYOUT_COPY as L,
  PRESENCE_PROFILE as P,
  SIGNAL_DATA_COPY as SD,
  GOAL_SIGNALS,
  SIGNAL_SOURCES,
  STORY_SIGNALS,
  type SignalSourceId,
  type WhoBoxId,
} from "@/mock/eric";
import { signalWins, type SignalWin } from "./signal-wins";

const num = (s: string | number) => (typeof s === "number" ? s : Number(String(s).replace(/[^\d.-]/g, "")) || 0);
const fmt = (n: number) => n.toLocaleString("en-US");
/** For the read: not added yet first, then not moved since she started, then grown least. */
const rank = (s: { now: number | null; start: number | null; grew: number }) =>
  s.now === null ? -1 : s.start ? s.grew / s.start : s.grew;
const lines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

export type PresenceGo = (typeof SIGNAL_SOURCES)[number]["goTo"];

/**
 * One box of Who you are: its heading, what she said, and Edit as a text link at the foot, which
 * opens the box to change in place. Empty (she skipped it, or cleared it), the box is dashed and
 * says why it is worth filling in, with an Add button in place of Edit.
 */
function WhoBox({
  id,
  heading,
  navy,
  empty,
  editing,
  onEdit,
  children,
  editor,
}: {
  id: WhoBoxId;
  heading: string;
  navy?: boolean;
  /** Nothing in it yet: the button that opens it, named for what it adds. */
  empty?: { add: string };
  editing: boolean;
  onEdit: () => void;
  children: ReactNode;
  editor: ReactNode;
}) {
  const headingId = `who-${id}-heading`;
  // Closing the editor puts focus back on Edit.
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(editing);
  useEffect(() => {
    if (wasEditing.current && !editing) editButton.current?.focus();
    wasEditing.current = editing;
  }, [editing]);
  return (
    <section
      className={["who-box", navy ? "who-box--navy" : empty && !editing ? "who-box--empty" : "card"].filter(Boolean).join(" ")}
      aria-labelledby={headingId}
    >
      <div className="who-box__top">
        <h4 className="who-box__heading" id={headingId}>
          {heading}
        </h4>
      </div>
      {editing ? (
        editor
      ) : (
        <>
          {children}
          {empty ? (
            // The catalogue's Button takes no ref, and focus comes back here when the editor closes.
            <button type="button" ref={editButton} className="btn btn--secondary btn--sm who-box__add" onClick={onEdit}>
              <Icon name="plus" size={16} />
              {empty.add}
            </button>
          ) : (
            <button type="button" ref={editButton} className="link link--standalone who-box__edit" onClick={onEdit}>
              {L.edit}
              <span className="u-visually-hidden"> {heading}</span>
            </button>
          )}
        </>
      )}
    </section>
  );
}

function Editor({ children, onSave, onCancel, canSave }: { children: ReactNode; onSave: () => void; onCancel: () => void; canSave: boolean }) {
  // Opening, focus goes to the first field.
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    form.current?.querySelector<HTMLElement>("input, textarea")?.focus();
  }, []);
  return (
    <form
      ref={form}
      className="who-box__editor"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSave) onSave();
      }}
    >
      {children}
      <div className="who-box__actions">
        <Button type="submit" variant="primary" size="sm" disabled={!canSave}>
          {L.save}
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
          {L.cancel}
        </Button>
      </div>
    </form>
  );
}

/**
 * Presence & Signal Data, side by side (Eric 2 Dec; option B, Kate 2 Dec). Who you are at the left:
 * her direction and aspired role in navy, then her goals, strengths, impact and obstacles, each box
 * with Edit. No chat in V1 (Kate 3 Dec), so no Go deeper. Where you stand at the right: the
 * Signal Index, her six signals toward their goals or since she started, and ExecEngine's read with
 * buttons that start what it recommends.
 */
export function PresenceTab(props: { headingId: string; onGo: (to: PresenceGo) => void }) {
  // What she told onboarding, once the browser is read; until then, or without it, the sample.
  const saved = useNorthStar();
  return <PresenceTabInner key={saved ? "saved" : "sample"} saved={saved} {...props} />;
}

function PresenceTabInner({
  headingId,
  onGo,
  saved,
}: {
  headingId: string;
  onGo: (to: PresenceGo) => void;
  saved: NorthStarSaved | null;
}) {
  const loop = useLoop();
  const added = useAddedPresence();
  const baseline = useBaseline();
  const current = useCurrent();
  const seeded = loop.homeState !== "first-return";
  const rows = signalRows(loop.today, withAdded(added), baseline, seeded, () => "", current);
  // Through onboarding, she started the day she finished it: the snapshot's today.
  const since = shortCapsDate(saved ? loop.today : loop.account.plan.startedOn);

  // What she has said about herself: from onboarding when she went through it (her north star as
  // her direction, her role today, the next level up from it as a suggested aspired role, Refine
  // It's answers in the four boxes), else the sample. Edits hold for the visit.
  const suggestion = saved ? nextRole(saved.role) : null;
  const [who, setWho] = useState(
    saved
      ? {
          direction: saved.statement,
          today: saved.role,
          role: suggestion ?? "",
          suggested: Boolean(suggestion),
          roleDetail: "",
          goals: saved.goals,
          strengths: saved.strengths,
          impact: saved.impact,
          obstacles: saved.obstacles,
        }
      : {
          direction: loop.account.direction,
          today: loop.account.jobTitle ?? "",
          role: P.aspiredRole.role as string,
          suggested: false,
          roleDetail: P.aspiredRole.detail as string,
          goals: [...P.goals.items] as string[],
          strengths: [...P.strengths.items] as string[],
          impact: [...P.impact.items] as string[],
          obstacles: [...P.obstacles.items] as string[],
        }
  );
  const [editing, setEditing] = useState<WhoBoxId | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});

  function edit(id: WhoBoxId) {
    setEditing(id);
    setDraft(
      id === "direction"
        ? { direction: who.direction, today: who.today, role: who.role, roleDetail: who.roleDetail }
        : { list: who[id].join("\n") }
    );
  }
  function save(id: WhoBoxId) {
    setWho((w) =>
      id === "direction"
        ? {
            ...w,
            direction: draft.direction.trim(),
            today: draft.today.trim(),
            role: draft.role.trim(),
            // Still ExecEngine's suggestion only if she left it as it was.
            suggested: w.suggested && draft.role.trim() === w.role,
            roleDetail: draft.roleDetail.trim(),
          }
        : { ...w, [id]: lines(draft.list) }
    );
    setEditing(null);
  }
  const cancel = () => setEditing(null);
  const field = (key: string) => ({
    value: draft[key] ?? "",
    onChange: (event: { target: { value: string } }) => setDraft((d) => ({ ...d, [key]: event.target.value })),
  });

  // What she has reported herself, kept in the browser: each signal's number today, and where she
  // started for one nothing else had a number for. And the form for all six, while it is open.
  const reportsFor = saved ? "onboarded" : "sample";
  const mine = useSignalReports(reportsFor);
  const [updating, setUpdating] = useState(false);
  const [numDraft, setNumDraft] = useState<Partial<Record<SignalSourceId, string>>>({});
  const [news, setNews] = useState("");
  const updateButton = useRef<HTMLButtonElement>(null);
  const updateForm = useRef<HTMLFormElement>(null);
  // Opening the form puts focus on the first number; closing it, back on Update your numbers.
  const wasUpdating = useRef(updating);
  useEffect(() => {
    if (updating && !wasUpdating.current) updateForm.current?.querySelector("input")?.focus();
    if (!updating && wasUpdating.current) updateButton.current?.focus();
    wasUpdating.current = updating;
  }, [updating]);

  // Her six signals, as counts. The sample's come from its Signal Picture. Through onboarding, each
  // comes from what she uploaded (LinkedIn or her resume), else it is not added yet, and she
  // started today. Either way, a number she reports replaces the one shown and her starting number
  // stays, so what she has gained shows.
  const signals = SIGNAL_SOURCES.map((s) => {
    const own = mine[s.id] ?? {};
    let base: { now: number | null; start: number | null };
    if (!saved) {
      const row = rows.find((r) => r.id === s.id);
      base = { now: row ? num(row.now) : s.fallback, start: row ? num(row.then) : null };
    } else {
      const kind = saved.story.find((k) => STORY_SIGNALS[k][s.id] !== undefined);
      const read = kind ? STORY_SIGNALS[kind][s.id]! : null;
      base = { now: read, start: read };
    }
    const now = own.now ?? base.now;
    const start = base.start ?? own.start ?? null;
    return {
      ...s,
      ...(saved ? { doMore: s.plain?.doMore ?? s.doMore, action: s.plain?.action ?? s.action } : null),
      now,
      start,
      grew: now !== null && start !== null ? Math.max(0, now - start) : 0,
    };
  });
  // ExecEngine's read. It ties itself to her first goal (the sample's is set), or where she is
  // going if she skipped Goals, and suggests the two signals that most need her: first those her
  // goal points at that haven't moved since she started, then any that haven't moved, then those
  // that have grown least. A signal she hasn't added is asked for, not suggested.
  const goalText = saved ? (who.goals[0] ?? saved.direction) : SD.goal;
  const lead = SD.lead(saved && !who.goals[0] ? "direction" : "goal", goalText);
  const known = signals.filter((s): s is typeof s & { now: number } => s.now !== null);
  const missing = signals.filter((s) => s.now === null);
  const pointsAt = (s: (typeof signals)[number]) => GOAL_SIGNALS[s.id].test(goalText);
  const [first, second] = [...known].sort(
    (a, b) => rank(a) - rank(b) || Number(pointsAt(b)) - Number(pointsAt(a))
  );
  const still = [first, second].filter((s) => s && s.grew === 0).map((s) => s.label);
  // Good work: what went up in the save she just made, else what has grown since she started.
  const [justGrew, setJustGrew] = useState<{ label: string; by: string; now: string }[]>([]);
  const grown = signals.filter((s) => s.grew > 0);
  const goodJob = justGrew.length
    ? SD.justGrew(justGrew)
    : grown.length
      ? SD.grewSince(
          grown.slice(0, 2).map((s) => s.label),
          Math.max(0, grown.length - 2)
        )
      : null;

  // A win she logged elsewhere (a pitch that went well, a post she published) that her signals
  // don't show yet: one reminder at a time, newest first, until she adds it or sets it aside.
  const noted = useNotedWins(reportsFor);
  const startedOn = saved ? loop.today : loop.account.plan.startedOn;
  const win = signalWins(loop.records, startedOn).find((w) => !noted.includes(w.id));
  const winSignal = win ? signals.find((s) => s.id === win.signal)! : null;
  const [adding, setAdding] = useState<string | null>(null);

  // Opening the form for a win raises that signal by one, ready to save.
  function startUpdating(from?: SignalWin) {
    setNumDraft(
      Object.fromEntries(
        signals.map((s) => [s.id, from?.signal === s.id ? String((s.now ?? 0) + 1) : s.now === null ? "" : String(s.now)])
      )
    );
    setAdding(from?.id ?? null);
    setNews("");
    setUpdating(true);
  }
  // Saving keeps where she started; a first number for a signal nothing else knew is where she
  // started.
  function stopUpdating(save: boolean) {
    if (save) {
      const gains: { label: string; by: string; now: string }[] = [];
      for (const s of signals) {
        const typed = numDraft[s.id] ?? "";
        if (typed === "") continue;
        const now = num(typed);
        if (now === s.now) continue;
        if (s.now !== null && now > s.now) gains.push({ label: s.label, by: fmt(now - s.now), now: fmt(now) });
        saveSignalReport(reportsFor, s.id, { now, start: mine[s.id]?.start ?? (s.now === null ? now : undefined) });
      }
      setJustGrew(gains);
      if (adding) noteWins(reportsFor, [adding]);
      setNews(gains.length ? `${L.updated} ${SD.goodJob} ${SD.justGrew(gains)}` : L.updated);
    }
    setUpdating(false);
  }

  const listBox = (id: "goals" | "strengths" | "impact" | "obstacles", heading: string) => (
    <WhoBox
      id={id}
      heading={heading}
      empty={who[id].length === 0 ? L.empty[id] : undefined}
      editing={editing === id}
      onEdit={() => edit(id)}
      editor={
        <Editor onSave={() => save(id)} onCancel={cancel} canSave={lines(draft.list ?? "").length > 0}>
          <Input multiline label={heading} hint={L.perLine} {...field("list")} />
        </Editor>
      }
    >
      {who[id].length === 0 ? (
        <p className="eric-section__text">{L.empty[id].why}</p>
      ) : id === "strengths" ? (
        <ul className="eric-section__chips">
          {who.strengths.map((s) => (
            <li key={s} className="eric-section__chip">
              {s}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="eric-section__list">
          {who[id].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </WhoBox>
  );

  return (
    <div className="eric-presence eric-presence--sides">
      <h2 className="eric-panel__heading" id={headingId}>
        Presence & Signal Data
      </h2>

      <section className="presence-col" aria-labelledby="presence-who">
        <div className="presence-col__head">
          <h3 className="presence-col__heading" id="presence-who">
            {L.who}
          </h3>
        </div>
        <WhoBox
          id="direction"
          heading={L.direction}
          navy
          editing={editing === "direction"}
          onEdit={() => edit("direction")}
          editor={
            <Editor onSave={() => save("direction")} onCancel={cancel} canSave={Boolean(draft.direction?.trim())}>
              <Input label={L.direction} {...field("direction")} />
              <Input label={L.todayField} {...field("today")} />
              <Input label={L.aspiredRole} {...field("role")} />
              <Input multiline label={L.roleDetail} {...field("roleDetail")} />
            </Editor>
          }
        >
          <q className="who-box__quote">{who.direction}</q>
          {who.today ? (
            <p className="who-box__today">
              <span className="who-box__label">{L.today}</span> {who.today}
            </p>
          ) : null}
          <p className="who-box__label">{L.aspiredRole}</p>
          {who.role ? (
            <>
              <p className="who-box__role">{who.role}</p>
              {who.suggested ? (
                <p className="who-box__detail who-box__suggested">
                  <Icon name="spark" size={16} />
                  {L.suggested}
                </p>
              ) : null}
            </>
          ) : (
            <p className="who-box__detail">{L.noAspired}</p>
          )}
          {who.roleDetail ? <p className="who-box__detail">{who.roleDetail}</p> : null}
        </WhoBox>
        {listBox("goals", P.goals.heading)}
        {listBox("strengths", P.strengths.heading)}
        {listBox("impact", P.impact.heading)}
        {listBox("obstacles", P.obstacles.heading)}
      </section>

      <section className="presence-col" aria-labelledby="presence-where">
        <div className="presence-col__head">
          <h3 className="presence-col__heading" id="presence-where">
            {L.where}
          </h3>
          <span className="eric-section__text">{L.since(since)}</span>
        </div>

        {win && winSignal && !updating ? (
          <section className="presence-win" aria-labelledby="presence-win">
            <h4 className="eric-signal__label" id="presence-win">
              <Icon name="bell" size={16} />
              {SD.winLabel}
            </h4>
            <p>
              {win.kind === "post"
                ? SD.winPost(win.name, whenPhrase(win.on, loop.today))
                : SD.winPitch(win.name, whenPhrase(win.on, loop.today), winSignal.label)}
            </p>
            <div className="who-box__actions">
              <Button variant="primary" size="sm" onClick={() => startUpdating(win)}>
                {SD.addIt}
                <span className="u-visually-hidden">{SD.addItName(winSignal.label).slice(SD.addIt.length)}</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  noteWins(reportsFor, [win.id]);
                  updateButton.current?.focus();
                }}
              >
                {SD.notNow}
                <span className="u-visually-hidden">{SD.notNowName(winSignal.label).slice(SD.notNow.length)}</span>
              </Button>
            </div>
          </section>
        ) : null}
        <section className="card presence-signals" aria-labelledby="presence-signals">
          <h4 className="who-box__heading" id="presence-signals">
            {L.signals}
          </h4>
          {updating ? (
            <form
              ref={updateForm}
              className="presence-signals__form"
              onSubmit={(event) => {
                event.preventDefault();
                stopUpdating(true);
              }}
            >
              <p className="eric-section__text">{L.updateLead}</p>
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
          ) : (
            <>
              <ul className="presence-signals__rows">
                {signals.map((s) => (
                  <li key={s.id} className="presence-signals__row">
                    <span className="eric-signal__name">{s.label}</span>
                    {s.now === null ? (
                      <span className="presence-signals__unknown">{L.notAdded}</span>
                    ) : (
                      <>
                        {s.grew ? <span className="presence-signals__grew">{L.grew(fmt(s.grew))}</span> : null}
                        <span className="presence-signals__value">{fmt(s.now)}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
              <div>
                <button type="button" ref={updateButton} className="btn btn--secondary btn--sm" onClick={() => startUpdating()}>
                  <Icon name="pencil" size={16} />
                  {L.update}
                </button>
              </div>
            </>
          )}
          <output className="u-visually-hidden" aria-live="polite">
            {news}
          </output>
        </section>

        <section className="eric-signal__read presence-read" aria-labelledby="presence-read">
          <h4 className="eric-signal__label" id="presence-read">
            <Icon name="spark" size={16} />
            {SD.assessmentLabel}
          </h4>
          {goodJob ? (
            <p className="presence-read__good">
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
              <Button variant="primary" size="sm" onClick={() => onGo(first.goTo)}>
                {first.action}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onGo(second.goTo)}>
                {second.action}
              </Button>
            </div>
          ) : null}
          {missing.length ? (
            <p className="presence-read__missing">
              {SD.missing(missing.map((s) => s.label))}{" "}
              <button type="button" className="link link--standalone" onClick={() => startUpdating()}>
                {SD.addMissing}
              </button>
            </p>
          ) : null}
        </section>
      </section>
    </div>
  );
}
