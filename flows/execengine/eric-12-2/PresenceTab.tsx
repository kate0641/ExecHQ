"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { shortCapsDate } from "@/components/dates";
import { Input } from "@/components/form/Input";
import { NumberField } from "@/components/form/NumberField";
import { Sheet } from "@/components/layout/Sheet";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { nextRole, saveRoleToday, updateNorthStar, useNorthStar, useRoleToday, type NorthStarSaved } from "@/flows/execengine/north-star";
import { whenPhrase } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import { noteWins, saveSignalReport, useSignalReports } from "@/lib/signal-reports";
import {
  PRESENCE_LAYOUT_COPY as L,
  PRESENCE_PROFILE as P,
  SIGNAL_DATA_COPY as SD,
  GOAL_SIGNALS,
  SAMPLE_WIN,
  SIGNAL_SOURCES,
  type SignalSourceId,
  type WhoBoxId,
} from "@/mock/eric";
import { useOpenWin } from "./open-win";
import { useSignalNumbers } from "./signal-numbers";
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
  empty,
  editing,
  onEdit,
  children,
  editor,
}: {
  id: WhoBoxId;
  heading: string;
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
      className={`who-box ${empty && !editing ? "who-box--empty" : "card"}`}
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
 * Presence & Signal Data. Her north star across the top in navy: her role today at the left, the
 * role she is aiming for at the right, the road between them with a marker for how far she has
 * come, and her latest step under it. Edit opens it in a modal. Under it, Where you stand in the wide column: her six
 * signals as numbers she updates, then ExecEngine's read with buttons that start what it
 * recommends. Who you are in the narrow column: her goals, strengths, impact and obstacles, each
 * box with Edit. No chat in V1, so no Go deeper.
 */
export function PresenceTab(props: { headingId: string; onGo: (to: PresenceGo) => void; openWin?: string | null; onOpenedWin?: () => void }) {
  // What she told onboarding, once the browser is read; until then, or without it, the sample.
  const saved = useNorthStar();
  return <PresenceTabInner key={saved ? "saved" : "sample"} saved={saved} {...props} />;
}

function PresenceTabInner({
  headingId,
  onGo,
  openWin,
  onOpenedWin,
  saved,
}: {
  headingId: string;
  onGo: (to: PresenceGo) => void;
  /** A win she chose to add from the box on Insights: the form opens with it, once. */
  openWin?: string | null;
  onOpenedWin?: () => void;
  saved: NorthStarSaved | null;
}) {
  const loop = useLoop();
  // Through onboarding, she started the day she first finished it (never later than the dock's
  // today, so a state set earlier still reads).
  const startedOn = saved
    ? saved.startedOn && saved.startedOn <= loop.today
      ? saved.startedOn
      : loop.today
    : loop.account.plan.startedOn;
  const since = shortCapsDate(startedOn);

  // What she has said about herself. Her role today is the one Profile shows, her job title. From
  // onboarding when she went through it (her north star, the aspired role she set here or else the
  // next level up from her role today as a suggestion, Refine It's answers in the four boxes), kept
  // in the browser so edits here stick and onboarding's edit mode starts from them. Else the
  // sample, whose edits hold for the visit.
  const today = useRoleToday();
  const [sample, setSample] = useState({
    direction: loop.account.direction,
    role: P.aspiredRole.role as string,
    roleDetail: P.aspiredRole.detail as string,
    goals: [...P.goals.items] as string[],
    strengths: [...P.strengths.items] as string[],
    impact: [...P.impact.items] as string[],
    obstacles: [...P.obstacles.items] as string[],
  });
  const suggestion = saved && saved.aspiredRole === undefined ? nextRole(today) : null;
  const who = saved
    ? {
        direction: saved.statement,
        today,
        role: saved.aspiredRole ?? suggestion ?? "",
        suggested: Boolean(suggestion),
        roleDetail: saved.roleDetail ?? "",
        goals: saved.goals,
        strengths: saved.strengths,
        impact: saved.impact,
        obstacles: saved.obstacles,
      }
    : { ...sample, today, suggested: false };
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
    if (id === "direction") {
      const role = draft.role.trim();
      const roleDetail = draft.roleDetail.trim();
      const jobTitle = draft.today.trim();
      // One role today, shared with Profile.
      saveRoleToday(jobTitle);
      if (saved)
        updateNorthStar({
          statement: draft.direction.trim(),
          // Left as ExecEngine suggested it, it keeps following her role today.
          aspiredRole: who.suggested && role === who.role ? undefined : role,
          roleDetail,
        });
      else setSample((w) => ({ ...w, direction: draft.direction.trim(), role, roleDetail }));
    } else if (saved) updateNorthStar({ [id]: lines(draft.list) });
    else setSample((w) => ({ ...w, [id]: lines(draft.list) }));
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

  // Her six signals, as counts (read with the box on Insights), in her words when she came
  // through onboarding.
  const signals = useSignalNumbers(saved).map((s) => ({
    ...s,
    ...(saved ? { doMore: s.plain?.doMore ?? s.doMore, action: s.plain?.action ?? s.action } : null),
  }));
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
  // Read with the box on Insights, which can lead with the same one.
  const { win } = useOpenWin();
  const winSignal = win ? signals.find((s) => s.id === win.signal)! : null;
  const [adding, setAdding] = useState<string | null>(null);

  // Her latest step, under the road on her north star: the newest win since she started (the
  // prototype's sample stands in, as it does for the reminder), else a signal that has grown, else
  // the day she started. The marker moves along the road a step for each win and each signal that
  // has grown, and never reaches the end: getting the role is hers to say, not ExecEngine's.
  const wins = [...signalWins(loop.records, startedOn), { ...SAMPLE_WIN, on: loop.today }].sort((a, b) =>
    a.on < b.on ? 1 : -1
  );
  const newest = wins[0];
  const latestStep = newest
    ? newest.kind === "post"
      ? L.latestPost(newest.name, whenPhrase(newest.on, loop.today))
      : L.latestPitch(newest.name, whenPhrase(newest.on, loop.today))
    : grown[0]
      ? L.latestGrew(grown[0].label, fmt(grown[0].grew), since)
      : L.latestStart(since);
  const along = Math.min(6 + (wins.length + grown.length) * 10, 85);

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

  // Sent from the box on Insights with a win: open the form with it, as Add it does here.
  const openedWin = useRef(false);
  useEffect(() => {
    if (openedWin.current || !openWin || win?.id !== openWin) return;
    openedWin.current = true;
    startUpdating(win);
    onOpenedWin?.();
  });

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
    <div className="eric-presence eric-presence--banner">
      <h2 className="eric-panel__heading" id={headingId}>
        Presence & Signal Data
      </h2>

      {/* Her north star across the top, Where you stand in the wide column under it, the four
          boxes of Who you are in the narrow one. */}
      <section className="who-box who-box--navy north-star" aria-labelledby="who-direction-heading">
        <div className="north-star__top">
          <h3 className="who-box__heading" id="who-direction-heading">
            {L.direction}
          </h3>
          <button type="button" className="link link--standalone" onClick={() => edit("direction")}>
            {L.edit}
            <span className="u-visually-hidden"> {L.direction}</span>
          </button>
        </div>
        {/* Where she is at the left, where she is going at the right, and the road between. */}
        <div className="north-star__ends">
          <p className="north-star__end">
            <span className="who-box__label">{L.today}</span>
            <span className="north-star__role">{who.today || L.noToday}</span>
          </p>
          <p className="north-star__end north-star__end--to">
            <span className="who-box__label">{L.headed}</span>
            {who.role ? (
              <span className="north-star__role north-star__role--to">{who.role}</span>
            ) : (
              <span className="who-box__detail">{L.noAspired}</span>
            )}
          </p>
        </div>
        <div className="north-star__track" aria-hidden="true" style={{ "--north-star-at": `${along}%` } as CSSProperties}>
          <span className="north-star__fill" />
          <span className="north-star__marker" />
        </div>
        <p className="north-star__latest">
          <b>{L.latest}</b> {latestStep}
        </p>
        {who.suggested ? (
          <p className="who-box__detail who-box__suggested">
            <Icon name="spark" size={16} />
            {L.suggested}
          </p>
        ) : null}
      </section>

      <Sheet open={editing === "direction"} onClose={cancel} label={L.direction} className="sheet--modal north-star-edit"
        // Closing, focus goes back to Edit.
        returnFocusTo={() => document.querySelector<HTMLElement>(".north-star__top .link")}
      >
        <button type="button" className="lite-modal__close" title={L.cancel} onClick={cancel}>
          <Icon name="close" size={20} />
          <span className="u-visually-hidden">{L.cancel}</span>
        </button>
        <h2 className="lite-modal__title">{L.direction}</h2>
        <p className="lite-modal__lede">{L.editLede}</p>
        <Editor onSave={() => save("direction")} onCancel={cancel} canSave={Boolean(draft.direction?.trim())}>
          <Input label={L.todayField} {...field("today")} />
          <Input label={L.headed} {...field("role")} />
          <Input multiline label={L.roleDetail} {...field("roleDetail")} />
          <Input multiline label={L.statement} {...field("direction")} />
        </Editor>
      </Sheet>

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

      <section className="presence-col presence-col--who" aria-labelledby="presence-who">
        <div className="presence-col__head">
          <h3 className="presence-col__heading" id="presence-who">
            {L.who}
          </h3>
        </div>
        {listBox("goals", P.goals.heading)}
        {listBox("strengths", P.strengths.heading)}
        {listBox("impact", P.impact.heading)}
        {listBox("obstacles", P.obstacles.heading)}
      </section>
    </div>
  );
}
