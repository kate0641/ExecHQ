"use client";

import { useRef, useState } from "react";
import { ChipGroup } from "@/components/form/ChipGroup";
import { Input } from "@/components/form/Input";
import { Select } from "@/components/form/Select";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import {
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
 * the right: a preview that takes shape as she chooses, then the written draft, revised in place.
 */
export function GrowthAdvisorTab({ headingId, initialTarget }: { headingId: string; initialTarget?: PitchTarget }) {
  const [target, setTarget] = useState<PitchTarget | "">(initialTarget ?? "");
  const [perspective, setPerspective] = useState("");
  const [theme, setTheme] = useState("");
  const [tone, setTone] = useState("");
  const [format, setFormat] = useState("");
  const [audience, setAudience] = useState("");
  const [tried, setTried] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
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
    setDraft({ ...pitchDraft({ target, theme, tone, format, audience, perspective }), version: 1 });
    setChanges([]);
    setNote("");
    requestAnimationFrame(() => draftHeading.current?.focus());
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
    setTarget(spark.target);
    setTheme(spark.theme);
    setFormat(spark.format);
    setDraft(null);
    setTried(false);
    requestAnimationFrame(() => perspectiveRef.current?.querySelector<HTMLElement>("textarea, input")?.focus());
  };

  // Before the draft is written, the preview fills what she has not chosen with stand-ins.
  const preview = target
    ? pitchDraft({
        target,
        theme: theme || B.preview.theme,
        tone,
        format: format || B.preview.format,
        audience: audience || B.preview.audience,
        perspective: perspective.trim() || B.perspective.placeholder.replace(/^e\.g\. /, ""),
      })
    : null;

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
              hint={B.perspective.hint}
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
            <Button onClick={build}>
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
              <div className="pitch-draft__body studio__doc">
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
                  {B.preview.label}
                </h3>
                <span className="studio__live">
                  <span className="studio__live-dot" aria-hidden="true" />
                  {B.preview.live}
                </span>
              </div>
              <div className="studio__doc studio__doc--preview">
                {preview ? (
                  <>
                    <p className="pitch-draft__title">{preview.title}</p>
                    {preview.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </>
                ) : (
                  <>
                    <p className="studio__empty">{B.preview.empty}</p>
                    <span className="studio__ghost" aria-hidden="true" />
                    <span className="studio__ghost" aria-hidden="true" />
                    <span className="studio__ghost" aria-hidden="true" />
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
