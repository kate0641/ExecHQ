"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { shortCapsDate } from "@/components/dates";
import { Meter } from "@/components/enterprise/Meter";
import { Input } from "@/components/form/Input";
import { NumberField } from "@/components/form/NumberField";
import { ToggleGroup } from "@/components/form/ToggleGroup";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { nextRole, useNorthStar, type NorthStarSaved, type StoryKind } from "@/flows/execengine/north-star";
import { targetsFor } from "@/flows/execengine/signal-targets";
import { useLoop } from "@/lib/loop-store";
import { saveSignalReport, useSignalReports } from "@/lib/signal-reports";
import { signalRows, withAdded } from "@/lib/presence";
import { useAddedPresence, useBaseline, useCurrent } from "@/lib/presence-store";
import {
  PRESENCE_LAYOUT_COPY as L,
  PRESENCE_PROFILE as P,
  SIGNAL_DATA_COPY as SD,
  SIGNAL_SOURCES,
  STORY_SIGNALS,
  type SignalSourceId,
  type WhoBoxId,
} from "@/mock/eric";

const num = (s: string | number) => (typeof s === "number" ? s : Number(String(s).replace(/[^\d.-]/g, "")) || 0);
const fmt = (n: number) => n.toLocaleString("en-US");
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
  const [view, setView] = useState<"goal" | "start">("goal");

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

  // What she has reported herself, kept in the browser: a signal's number today, her own target
  // for it, and, for one nothing else had a number for, where she started. And the one she is
  // updating.
  const reportsFor = saved ? "onboarded" : "sample";
  const mine = useSignalReports(reportsFor);
  const [updating, setUpdating] = useState<SignalSourceId | null>(null);
  const [numDraft, setNumDraft] = useState({ now: "", goal: "" });
  const updateButtons = useRef<Partial<Record<SignalSourceId, HTMLButtonElement | null>>>({});
  const rowNames = useRef<Partial<Record<SignalSourceId, HTMLSpanElement | null>>>({});
  const updateForm = useRef<HTMLFormElement>(null);

  // Through onboarding, her targets come from her aspired role and her goals as they stand now,
  // so editing either above changes them. The sample keeps its own.
  const targets = saved ? targetsFor(who.role, who.goals) : null;
  // Her six signals. The sample's come from its Signal Picture. Through onboarding, each comes
  // from what she uploaded (LinkedIn or her resume), else it is not known yet, and she started
  // today. Either way, a number she reports replaces the one shown and her starting number stays,
  // and a target she sets replaces the suggested one.
  const signals = SIGNAL_SOURCES.map((s) => {
    const own = mine[s.id] ?? {};
    let base: { now: number | null; start: number | null; suggested: number; from: StoryKind | null };
    if (!saved || !targets) {
      const row = rows.find((r) => r.id === s.id);
      base = { now: row ? num(row.now) : s.fallback, start: row ? num(row.then) : null, suggested: s.goal, from: null };
    } else {
      const kind = saved.story.find((k) => STORY_SIGNALS[k][s.id] !== undefined) ?? null;
      const read = kind ? STORY_SIGNALS[kind][s.id]! : null;
      base = { now: read, start: read, suggested: targets.goal[s.id], from: kind };
    }
    const now = own.now ?? base.now;
    const goal = own.goal ?? base.suggested;
    const from: StoryKind | "added" | "updated" | null =
      own.now === undefined ? base.from : base.now === null ? "added" : "updated";
    return {
      ...s,
      ...(saved ? { doMore: s.plain?.doMore ?? s.doMore, action: s.plain?.action ?? s.action } : null),
      goal,
      suggested: base.suggested,
      ownGoal: own.goal !== undefined,
      now,
      start: base.start ?? own.start ?? (saved ? now : null),
      share: now === null ? null : Math.min(1, now / goal),
      from,
    };
  });
  const known = signals.filter((s): s is typeof s & { now: number; share: number } => s.share !== null && s.now !== null);
  const index = known.length ? Math.round((known.reduce((sum, s) => sum + s.share, 0) / known.length) * 100) : 0;
  const [first, second] = [...known].sort((a, b) => a.share - b.share);
  // What the read ties itself to: the sample's goal, or her first goal, or where she is going.
  const readText = !saved
    ? SD.assessment(SD.goal, first.doMore, second.doMore)
    : !second
      ? L.readNeeds
      : who.goals[0]
        ? L.readFor("goal", who.goals[0], first.doMore, second.doMore)
        : L.readFor("direction", saved.direction, first.doMore, second.doMore);

  function startUpdating(id: SignalSourceId) {
    const signal = signals.find((x) => x.id === id)!;
    setUpdating(id);
    setNumDraft({ now: signal.now === null ? "" : String(signal.now), goal: String(signal.goal) });
    // Opening, focus goes to her number.
    window.requestAnimationFrame(() => updateForm.current?.querySelector("input")?.focus());
  }
  // Saving keeps a target only if it differs from the suggested one, so it goes on following her
  // role and goals otherwise. Closing puts focus on the row: its name once saved, else its button.
  function stopUpdating(id: SignalSourceId, save?: { now: number; goal: number }) {
    if (save) {
      const signal = signals.find((x) => x.id === id)!;
      saveSignalReport(reportsFor, id, {
        now: save.now,
        goal: save.goal === signal.suggested ? undefined : save.goal,
        // A first number for a signal nothing else knew: where she started.
        start: mine[id]?.start ?? (signal.now === null ? save.now : undefined),
      });
    }
    setUpdating(null);
    window.requestAnimationFrame(() => (save ? rowNames.current[id] : updateButtons.current[id])?.focus());
  }
  const ownTargets = signals.filter((x) => x.ownGoal).map((x) => x.label);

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

        <section className="card presence-signals" aria-labelledby="presence-index">
          <div className="eric-signal__index">
            <Meter kind="ring" fraction={index / 100}>
              <span aria-hidden="true">{known.length ? index : "–"}</span>
            </Meter>
            <div className="presence-signals__about">
              <h4 className="who-box__heading" id="presence-index">
                {SD.indexLabel}
                <span className="u-visually-hidden">: {known.length ? `${index} ${SD.outOf}` : L.indexUnknown}</span>
              </h4>
              <p className="eric-section__text">
                {known.length ? (
                  <span aria-hidden="true">
                    {index} {SD.outOf}.{" "}
                  </span>
                ) : null}
                {saved && known.length < signals.length ? L.indexAboutSome(known.length) : L.indexAbout}
              </p>
              <p className="presence-signals__formula">{SD.equation}</p>
              {targets || ownTargets.length ? (
                <p className="presence-signals__formula">
                  {targets ? (targets.level ? L.targetsFor(who.role) : L.targetsTypical) : null}
                  {targets?.raised.length
                    ? L.targetsRaised(targets.raised.map((id) => SIGNAL_SOURCES.find((s) => s.id === id)!.label))
                    : null}
                  {ownTargets.length ? L.targetsOwn(ownTargets) : null}
                </p>
              ) : null}
            </div>
          </div>

          <div className="presence-signals__bar">
            <span className="eric-signal__label">{L.signals}</span>
            <ToggleGroup
              label={L.view}
              labelHidden
              shape="pill"
              size="sm"
              value={view}
              onChange={(v) => setView(v as "goal" | "start")}
              options={[
                { value: "goal", label: L.towardGoal },
                { value: "start", label: L.sinceStart },
              ]}
            />
          </div>
          <ul className="presence-signals__rows">
            {signals.map((s) => {
              const grew = s.start === null || s.now === null ? 0 : Math.max(0, s.now - s.start);
              const name = (
                <span className="presence-signals__name">
                  <span className="eric-signal__name" tabIndex={-1} ref={(el) => void (rowNames.current[s.id] = el)}>
                    {s.label}
                  </span>
                  {s.from ? <span className="presence-signals__from">{L.from[s.from]}</span> : null}
                </span>
              );
              if (updating === s.id) {
                const canSave = numDraft.now !== "" && num(numDraft.goal) > 0;
                return (
                  <li key={s.id} className="presence-signals__row presence-signals__row--adding">
                    <form
                      ref={updateForm}
                      className="presence-signals__add"
                      aria-labelledby={`signal-${s.id}-update`}
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (canSave) stopUpdating(s.id, { now: num(numDraft.now), goal: num(numDraft.goal) });
                      }}
                    >
                      <h5 className="presence-signals__add-heading" id={`signal-${s.id}-update`}>
                        {s.label}
                      </h5>
                      <NumberField
                        label={L.numberToday}
                        hint={L.numberHint}
                        value={numDraft.now}
                        onChange={(now) => setNumDraft((d) => ({ ...d, now }))}
                        size={s.suggested >= 1000 ? "wide" : "compact"}
                      />
                      <NumberField
                        label={L.target}
                        hint={L.targetHint(fmt(s.suggested))}
                        value={numDraft.goal}
                        onChange={(goal) => setNumDraft((d) => ({ ...d, goal }))}
                        size={s.suggested >= 1000 ? "wide" : "compact"}
                      />
                      <div className="who-box__actions">
                        <Button type="submit" variant="primary" size="sm" disabled={!canSave}>
                          {L.save}
                        </Button>
                        <Button type="button" variant="secondary" size="sm" onClick={() => stopUpdating(s.id)}>
                          {L.cancel}
                        </Button>
                      </div>
                    </form>
                  </li>
                );
              }
              if (s.now === null)
                return (
                  <li key={s.id} className="presence-signals__row">
                    {name}
                    <span className="presence-signals__missing">
                      <span className="presence-signals__unknown">{L.notKnown}</span>
                      <button
                        type="button"
                        ref={(el) => void (updateButtons.current[s.id] = el)}
                        className="btn btn--secondary btn--sm"
                        onClick={() => startUpdating(s.id)}
                      >
                        <Icon name="plus" size={16} />
                        {L.add}
                        <span className="u-visually-hidden"> {s.label}</span>
                      </button>
                    </span>
                  </li>
                );
              const update = (
                <button
                  type="button"
                  ref={(el) => void (updateButtons.current[s.id] = el)}
                  className="btn btn--ghost btn--sm presence-signals__update"
                  onClick={() => startUpdating(s.id)}
                >
                  <Icon name="pencil" size={16} />
                  <span className="u-visually-hidden">{L.updateName(s.label)}</span>
                </button>
              );
              return (
                <li key={s.id} className="presence-signals__row">
                  {name}
                  {view === "goal" ? (
                    <>
                      <Meter fraction={s.share ?? 0} className="eric-signal__bar" />
                      <span className="presence-signals__value">
                        {fmt(s.now)} / {fmt(s.goal)}
                        <span className="u-visually-hidden"> {s.unit}, {Math.round((s.share ?? 0) * 100)}%</span>
                      </span>
                    </>
                  ) : (
                    <>
                      <Meter fraction={s.start === null || !s.start ? 0 : Math.min(1, grew / s.start)} className="eric-signal__bar" />
                      <span className="presence-signals__value">
                        {s.start === null ? L.newSignal : `${fmt(s.start)} → ${fmt(s.now)}`}
                      </span>
                    </>
                  )}
                  {update}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="eric-signal__read presence-read" aria-labelledby="presence-read">
          <h4 className="eric-signal__label" id="presence-read">
            <Icon name="spark" size={16} />
            {SD.assessmentLabel}
          </h4>
          <p>{readText}</p>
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
        </section>
      </section>
    </div>
  );
}
