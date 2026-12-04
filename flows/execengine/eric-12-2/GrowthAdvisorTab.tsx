"use client";

import { useEffect, useRef, useState } from "react";
import { ChipGroup } from "@/components/form/ChipGroup";
import { Input } from "@/components/form/Input";
import { Select } from "@/components/form/Select";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import {
  OPPORTUNITIES,
  OPPORTUNITY_BRIEFS,
  PITCH_BUILDER as B,
  PITCH_TARGETS,
  SPARK_IDEAS,
  SPARKS_COPY as S,
  pitchDraft,
  revise,
  type PitchTarget,
} from "@/mock/eric";

const one = (v: string) => (v ? [v] : []);

type Draft = { title: string; paragraphs: string[]; version: number; changed?: string; note?: string };

/**
 * Growth Advisor as a studio (Eric 2 Dec; option A, Kate 2 Dec). Sparks across the top, each of
 * which fills in the builder. Below, the Pitch Builder's choices at the left (where it is going as
 * four tiles, her perspective, then theme, tone, format and audience as drop-downs) and the draft at
 * the right. Nothing is drafted until she has chosen and asked for it (Kate 3 Dec): until then the
 * right says what is still to choose. Then ExecEngine writes a full piece from her perspective and
 * her profile, not a template filled in, and she revises it in place.
 *
 * Opened from an opportunity (Draft my proposal, and the like), the builder says what it is for and
 * fills in every choice from it, so she only adds her perspective (Kate 3 Dec, from the weekly call).
 * The draft is headed with the opportunity and who it goes to.
 */
export function GrowthAdvisorTab({
  headingId,
  initialTarget,
  initialSpark,
  initialFrom,
}: {
  headingId: string;
  initialTarget?: PitchTarget;
  /** A Spark she chose elsewhere (Today's moves on Insights): the builder opens filled in from it. */
  initialSpark?: string;
  /** An opportunity she chose to draft for: the builder opens filled in from it. */
  initialFrom?: string;
}) {
  const sparked = SPARK_IDEAS.find((s) => s.id === initialSpark);
  const [forOpp, setForOpp] = useState(() => OPPORTUNITIES.find((o) => o.id === initialFrom) ?? null);
  const brief = forOpp ? OPPORTUNITY_BRIEFS[forOpp.id] : undefined;
  const to = forOpp ? B.forTo(forOpp.contact.person ?? forOpp.contact.route) : "";
  const [target, setTarget] = useState<PitchTarget | "">(forOpp?.pitch ?? sparked?.target ?? initialTarget ?? "");
  const [perspective, setPerspective] = useState("");
  const [theme, setTheme] = useState(brief?.theme ?? sparked?.theme ?? "");
  const [tone, setTone] = useState(brief?.tone ?? "");
  const [format, setFormat] = useState(brief?.format ?? sparked?.format ?? "");
  const [audience, setAudience] = useState(brief?.audience ?? "");
  const [tried, setTried] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  // A moment while ExecEngine writes; then the draft, and focus on its heading.
  const [writing, setWriting] = useState(false);
  const [written, setWritten] = useState(0);
  useEffect(() => {
    if (written) draftHeading.current?.focus();
  }, [written]);
  const [changes, setChanges] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const draftHeading = useRef<HTMLHeadingElement>(null);
  const firstChip = useRef<HTMLDivElement>(null);
  const perspectiveRef = useRef<HTMLDivElement>(null);

  const chosen = Boolean(target && theme && tone && format && audience);
  const missingPerspective = tried && !perspective.trim();
  const missingChoices = tried && !chosen;

  const build = () => {
    setTried(true);
    if (!(chosen && perspective.trim()) || !target) return;
    const next = pitchDraft({ target, theme, tone, format, audience, perspective, outlet: forOpp?.kind === "podcast" ? forOpp.name : undefined });
    setDraft(null);
    setWriting(true);
    setChanges([]);
    setNote("");
    setTimeout(() => {
      setWriting(false);
      setDraft({ ...next, version: 1 });
      setWritten((n) => n + 1);
    }, 1200);
  };

  const reviseDraft = () => {
    if (!draft || (!changes.length && !note.trim())) return;
    setDraft({
      ...draft,
      paragraphs: changes.reduce(revise, draft.paragraphs),
      version: draft.version + 1,
      changed: changes.length ? changes.join(", ").toLowerCase() : undefined,
      note: note.trim() || undefined,
    });
    setChanges([]);
    setNote("");
    requestAnimationFrame(() => draftHeading.current?.focus());
  };

  const startOver = () => {
    setForOpp(null);
    setTarget("");
    setPerspective("");
    setTheme("");
    setTone("");
    setFormat("");
    setAudience("");
    setTried(false);
    setDraft(null);
    requestAnimationFrame(() => firstChip.current?.querySelector<HTMLElement>("input, button")?.focus());
  };

  const fromSpark = (spark: (typeof SPARK_IDEAS)[number]) => {
    setForOpp(null);
    setTone("");
    setAudience("");
    setTarget(spark.target);
    setTheme(spark.theme);
    setFormat(spark.format);
    setDraft(null);
    setTried(false);
    requestAnimationFrame(() => perspectiveRef.current?.querySelector<HTMLElement>("textarea, input")?.focus());
  };

  // Until the draft is written, what is still to choose.
  const W = B.waiting;
  const checklist: [string, boolean][] = [
    [B.target.label, Boolean(target)],
    [W.perspective, Boolean(perspective.trim())],
    [B.theme.label, Boolean(theme)],
    [B.tone.label, Boolean(tone)],
    [B.format.label, Boolean(format)],
    [B.audience.label, Boolean(audience)],
  ];
  const ready = checklist.every(([, done]) => done);

  return (
    <div className="studio">
      <div className="studio__head">
        <h2 className="eric-panel__heading" id={headingId}>
          Growth Advisor
        </h2>
        <p className="eric-section__text">{S.studioLead}</p>
      </div>

      <section className="studio-sparks" aria-labelledby="sparks-heading">
        <h3 className="eric-signal__label studio-sparks__heading" id="sparks-heading">
          <Icon name="spark" size={16} />
          {S.heading}: {S.lead}
        </h3>
        <ul className="studio-sparks__list">
          {SPARK_IDEAS.map((spark) => (
            <li key={spark.id}>
              <button type="button" className="studio-spark" onClick={() => fromSpark(spark)}>
                <span className="eric-signal__label">{spark.target}</span>
                <b className="studio-spark__title">{spark.title}</b>
                <span className="eric-section__text">{spark.why}</span>
                <span className="u-visually-hidden">. {S.build}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="studio__work">
        <section className="eric-section card pitch-builder studio__builder" aria-labelledby="pitch-builder-heading">
          <div className="pitch-builder__intro">
            <h3 className="eric-section__heading" id="pitch-builder-heading">
              {B.heading}
            </h3>
            <p className="eric-section__text">{B.lead}</p>
          </div>

          {forOpp ? (
            // What she is drafting for: its name, its deadline and who it goes to.
            <div className="studio-for">
              <span className="eric-signal__label">{B.forLabel}</span>
              <b className="studio-for__name">{forOpp.name}</b>
              {forOpp.deadline ? <span className="studio-for__line">{forOpp.deadline}</span> : null}
              <span className="studio-for__line">{to}</span>
              <p className="eric-section__text">{B.forFilled}</p>
            </div>
          ) : null}

          <div ref={firstChip}>
            <ChipGroup
              label={B.target.label}
              options={PITCH_TARGETS}
              details={B.target.details}
              value={one(target)}
              onChange={(next) => {
                setTarget((next[0] as PitchTarget) ?? "");
                setFormat("");
              }}
              className="pitch-builder__targets"
            />
          </div>

          <div ref={perspectiveRef}>
            <Input
              label={B.perspective.label}
              hint={brief?.ask ?? B.perspective.hint}
              placeholder={B.perspective.placeholder}
              multiline
              rows={3}
              value={perspective}
              error={missingPerspective ? B.perspective.missing : undefined}
              onChange={(event) => setPerspective(event.target.value)}
            />
          </div>

          <div className="studio__shape">
            <Select label={B.theme.label} placeholder={B.choose} options={B.theme.options} value={theme} onChange={(e) => setTheme(e.target.value)} />
            <Select label={B.tone.label} placeholder={B.choose} options={B.tone.options} value={tone} onChange={(e) => setTone(e.target.value)} />
            <Select
              label={B.format.label}
              placeholder={target ? B.choose : B.format.first}
              options={target ? B.format.options[target] : []}
              disabled={!target}
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            />
            <Select label={B.audience.label} placeholder={B.choose} options={B.audience.options} value={audience} onChange={(e) => setAudience(e.target.value)} />
          </div>

          <div className="pitch-builder__actions studio__actions">
            <output className="pitch-builder__missing">{missingChoices ? B.missingChoices : ""}</output>
            <Button onClick={build} disabled={writing}>
              {draft ? B.rebuild : B.build}
              <Icon name="spark" size={16} />
            </Button>
          </div>
        </section>

        <section className="studio__canvas" aria-labelledby="studio-draft-heading">
          {draft ? (
            <>
              <div className="pitch-draft__top">
                <h3 className="pitch-draft__label" id="studio-draft-heading" ref={draftHeading} tabIndex={-1}>
                  {B.draftLabel} · {B.version(draft.version)}
                </h3>
                <Button variant="ghost" size="sm" onClick={startOver}>
                  {B.startOver}
                </Button>
              </div>
              {draft.changed ? <p className="pitch-draft__changed">{B.changed(draft.changed)}</p> : null}
              {draft.note ? <p className="pitch-draft__changed">{B.feedback.typedNote(draft.note)}</p> : null}
              <p className="studio__used">
                <Icon name="spark" size={16} />
                {B.usedLabel}: {B.used.join(" · ")}
              </p>
              <div className="pitch-draft__body studio__doc">
                {forOpp ? <p className="studio__doc-for">{B.forDraft(forOpp.name, to)}</p> : null}
                <p className="pitch-draft__title">{draft.title}</p>
                {draft.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <div className="pitch-draft__feedback">
                <ChipGroup label={B.feedback.label} note={B.feedback.quick} options={B.feedback.options} value={changes} max={B.feedback.options.length} onChange={setChanges} />
                <Input label={B.feedback.note} placeholder={B.feedback.placeholder} value={note} onChange={(event) => setNote(event.target.value)} />
                <Button variant="secondary" onClick={reviseDraft} disabled={!changes.length && !note.trim()}>
                  {B.feedback.revise}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="pitch-draft__top">
                <h3 className="pitch-draft__label" id="studio-draft-heading">
                  {W.label}
                </h3>
              </div>
              <div className="studio__doc studio__doc--waiting">
                <output className={writing ? "studio__writing" : "u-visually-hidden"}>
                  {writing ? (
                    <>
                      <span className="studio__live-dot" aria-hidden="true" />
                      {B.writing}
                    </>
                  ) : null}
                </output>
                {writing ? null : (
                  <>
                    <p className="studio__waiting-heading">{W.heading}</p>
                    <p className="eric-section__text">{W.body}</p>
                    <p className="eric-signal__label">{ready ? W.ready : W.checklist}</p>
                    <ul className="studio__checklist">
                      {checklist.map(([label, done]) => (
                        <li key={label} className={done ? "is-done" : undefined}>
                          <Icon name={done ? "check" : "minus"} size={16} />
                          {label}
                          <span className="u-visually-hidden">: {done ? W.done : W.todo}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
