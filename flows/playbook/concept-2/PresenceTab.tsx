"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { shortCapsDate } from "@/components/dates";
import { Meter } from "@/components/enterprise/Meter";
import { Input } from "@/components/form/Input";
import { ToggleGroup } from "@/components/form/ToggleGroup";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { LiteAgent } from "@/flows/lite/LiteAgent";
import { useLoop } from "@/lib/loop-store";
import { signalRows, withAdded } from "@/lib/presence";
import { useAddedPresence, useBaseline, useCurrent } from "@/lib/presence-store";
import {
  PRESENCE_LAYOUT_COPY as L,
  PRESENCE_PROFILE as P,
  SIGNAL_DATA_COPY as SD,
  SIGNAL_SOURCES,
  WHO_TOPICS,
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

/** Go deeper: the gold spark, as on Lite's cards. On the navy box it is the navy version. */
function Deeper({ name, onNavy, onOpen }: { name: string; onNavy?: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      className={["lite-task__icon lite-task__deeper who-box__deeper", onNavy ? null : "lite-insight__spark"].filter(Boolean).join(" ")}
      onClick={onOpen}
    >
      <Icon name="spark" size={20} />
      <span className="lite-task__tip" aria-hidden="true">
        {L.deeper}
      </span>
      <span className="u-visually-hidden">{L.deeperName(name)}</span>
    </button>
  );
}

/**
 * One box of Who you are: its heading with Go deeper at the top right, what she said, and Edit as a
 * text link at the foot, which opens the box to change in place.
 */
function WhoBox({
  id,
  heading,
  navy,
  editing,
  onEdit,
  onDeeper,
  children,
  editor,
}: {
  id: WhoBoxId;
  heading: string;
  navy?: boolean;
  editing: boolean;
  onEdit: () => void;
  onDeeper: () => void;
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
    <section className={["who-box", navy ? "who-box--navy" : "card"].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <div className="who-box__top">
        <h4 className="who-box__heading" id={headingId}>
          {heading}
        </h4>
        <Deeper name={heading} onNavy={navy} onOpen={onDeeper} />
      </div>
      {editing ? (
        editor
      ) : (
        <>
          {children}
          <button type="button" ref={editButton} className="link link--standalone who-box__edit" onClick={onEdit}>
            {L.edit}
            <span className="u-visually-hidden"> {heading}</span>
          </button>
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
 * with Go deeper, which opens ExecEngine on that box, and Edit. Where you stand at the right: the
 * Signal Index, her six signals toward their goals or since she started, and ExecEngine's read with
 * buttons that start what it recommends.
 */
export function PresenceTab({ headingId, onGo, welcome }: { headingId: string; onGo: (to: PresenceGo) => void; welcome?: ReactNode }) {
  const loop = useLoop();
  const added = useAddedPresence();
  const baseline = useBaseline();
  const current = useCurrent();
  const seeded = loop.homeState !== "first-return";
  const rows = signalRows(loop.today, withAdded(added), baseline, seeded, () => "", current);
  const since = shortCapsDate(loop.account.plan.startedOn);

  // What she has said about herself. Edits hold for the visit.
  const [who, setWho] = useState({
    direction: loop.account.direction,
    role: P.aspiredRole.role as string,
    roleDetail: P.aspiredRole.detail as string,
    goals: [...P.goals.items] as string[],
    strengths: [...P.strengths.items] as string[],
    impact: [...P.impact.items] as string[],
    obstacles: [...P.obstacles.items] as string[],
  });
  const [editing, setEditing] = useState<WhoBoxId | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [asking, setAsking] = useState<WhoBoxId | null>(null);
  const [view, setView] = useState<"goal" | "start">("goal");

  function edit(id: WhoBoxId) {
    setEditing(id);
    setDraft(
      id === "direction"
        ? { direction: who.direction, role: who.role, roleDetail: who.roleDetail }
        : { list: who[id].join("\n") }
    );
  }
  function save(id: WhoBoxId) {
    setWho((w) =>
      id === "direction"
        ? { ...w, direction: draft.direction.trim(), role: draft.role.trim(), roleDetail: draft.roleDetail.trim() }
        : { ...w, [id]: lines(draft.list) }
    );
    setEditing(null);
  }
  const cancel = () => setEditing(null);
  const field = (key: string) => ({
    value: draft[key] ?? "",
    onChange: (event: { target: { value: string } }) => setDraft((d) => ({ ...d, [key]: event.target.value })),
  });

  const signals = SIGNAL_SOURCES.map((s) => {
    const row = rows.find((r) => r.id === s.id);
    const now = row ? num(row.now) : s.fallback;
    const start = row ? num(row.then) : null;
    return { ...s, now, start, share: Math.min(1, now / s.goal) };
  });
  const index = Math.round((signals.reduce((sum, s) => sum + s.share, 0) / signals.length) * 100);
  const [first, second] = [...signals].sort((a, b) => a.share - b.share);

  const listBox = (id: "goals" | "strengths" | "impact" | "obstacles", heading: string) => (
    <WhoBox
      id={id}
      heading={heading}
      editing={editing === id}
      onEdit={() => edit(id)}
      onDeeper={() => setAsking(id)}
      editor={
        <Editor onSave={() => save(id)} onCancel={cancel} canSave={lines(draft.list ?? "").length > 0}>
          <Input multiline label={heading} hint={L.perLine} {...field("list")} />
        </Editor>
      }
    >
      {id === "strengths" ? (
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
      {welcome}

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
          onDeeper={() => setAsking("direction")}
          editor={
            <Editor onSave={() => save("direction")} onCancel={cancel} canSave={Boolean(draft.direction?.trim() && draft.role?.trim())}>
              <Input label={L.direction} {...field("direction")} />
              <Input label={L.aspiredRole} {...field("role")} />
              <Input multiline label={L.roleDetail} {...field("roleDetail")} />
            </Editor>
          }
        >
          <q className="who-box__quote">{who.direction}</q>
          <p className="who-box__label">{L.aspiredRole}</p>
          <p className="who-box__role">{who.role}</p>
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
              <span aria-hidden="true">{index}</span>
            </Meter>
            <div className="presence-signals__about">
              <h4 className="who-box__heading" id="presence-index">
                {SD.indexLabel}
                <span className="u-visually-hidden">
                  : {index} {SD.outOf}
                </span>
              </h4>
              <p className="eric-section__text">
                <span aria-hidden="true">
                  {index} {SD.outOf}.{" "}
                </span>
                {L.indexAbout}
              </p>
              <p className="presence-signals__formula">{SD.equation}</p>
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
              const grew = s.start === null ? 0 : Math.max(0, s.now - s.start);
              return (
                <li key={s.id} className="presence-signals__row">
                  <span className="eric-signal__name">{s.label}</span>
                  {view === "goal" ? (
                    <>
                      <Meter fraction={s.share} className="eric-signal__bar" />
                      <span className="presence-signals__value">
                        {fmt(s.now)} / {fmt(s.goal)}
                        <span className="u-visually-hidden"> {s.unit}, {Math.round(s.share * 100)}%</span>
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
          <p>{SD.assessment(SD.goal, first.doMore, second.doMore)}</p>
          <div className="who-box__actions">
            <Button variant="primary" size="sm" onClick={() => onGo(first.goTo)}>
              {first.action}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onGo(second.goTo)}>
              {second.action}
            </Button>
          </div>
        </section>
      </section>

      {asking ? <LiteAgent key={asking} open topic={WHO_TOPICS[asking]} onClose={() => setAsking(null)} /> : null}
    </div>
  );
}
