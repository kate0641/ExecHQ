"use client";

import { useEffect, useRef, useState } from "react";
import { ChipGroup } from "@/components/form/ChipGroup";
import { Input } from "@/components/form/Input";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import {
  OPPORTUNITIES,
  OPPORTUNITY_BRIEFS,
  PITCH_BUILDER as B,
  PITCH_TARGETS,
  SPARK_IDEAS,
  SPARKS_COPY as S,
  DEFAULT_AUDIENCE,
  pitchDraft,
  revise,
  themeTitle,
  type PitchTarget,
} from "@/mock/eric";

const one = (v: string) => (v ? [v] : []);
const THEME_LIST = B.theme.options;
const firstFormat = (t: PitchTarget) => B.format.options[t][0];

type Draft = { title: string; paragraphs: string[]; version: number; changed?: string; note?: string };

/**
 * Growth Advisor as a studio (Eric 2 Dec; option A, Kate 2 Dec). One Spark across the top, which
 * fills in the builder and can be put away. Below, the Pitch Builder at the left and the draft at the right.
 *
 * Say it, then shape it (option 1, Kate 3 Dec): before the draft she gives two things, where it is
 * going (a Spark or an opportunity chooses it) and her point in a sentence. ExecEngine shows what it
 * will draw on from Who you are, her story, her result and who it is for: she can swap the story and
 * take out the others. Tone and format are no longer slots to fill before a word is written: they sit
 * under the draft and rewrite it at once, with the quick changes and her own note.
 *
 * Opened from an opportunity (Draft my proposal, and the like), the builder says what it is for and
 * sets itself up from it, so she only adds her point (Kate 3 Dec, from the weekly call).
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
  const [spark, setSpark] = useState(() => SPARK_IDEAS.find((s) => s.id === initialSpark) ?? null);
  // The Spark at the top, until she puts it away.
  const [sparkShown, setSparkShown] = useState(true);
  const shown = sparkShown ? SPARK_IDEAS[0] : null;
  const [forOpp, setForOpp] = useState(() => OPPORTUNITIES.find((o) => o.id === initialFrom) ?? null);
  const brief = forOpp ? OPPORTUNITY_BRIEFS[forOpp.id] : undefined;
  const to = forOpp ? B.forTo(forOpp.contact.person ?? forOpp.contact.route) : "";
  const startTarget = forOpp?.pitch ?? spark?.target ?? initialTarget ?? "";
  const [target, setTarget] = useState<PitchTarget | "">(startTarget);
  const [perspective, setPerspective] = useState("");
  const [theme, setTheme] = useState(brief?.theme ?? spark?.theme ?? THEME_LIST[0]);
  const [tone, setTone] = useState(brief?.tone ?? "Plain");
  const [format, setFormat] = useState(brief?.format ?? spark?.format ?? (startTarget ? firstFormat(startTarget) : ""));
  // Who it is for: the opportunity's audience, else the usual one for where it is going. "" = taken out.
  const [audience, setAudience] = useState<string | null>(brief?.audience ?? null);
  const [proof, setProof] = useState(true);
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
  const drawOnRef = useRef<HTMLDivElement>(null);

  const who = audience ?? (target ? DEFAULT_AUDIENCE[target] : "");
  const missingPerspective = tried && !perspective.trim();
  const missingChoices = tried && !target;
  const D = B.drawOn;

  const inputs = (over: Partial<{ tone: string; format: string; theme: string; audience: string; proof: boolean }> = {}) => ({
    target: target as PitchTarget,
    theme,
    tone,
    format,
    audience: who,
    perspective,
    proof,
    outlet: forOpp?.kind === "podcast" ? forOpp.name : undefined,
    ...over,
  });

  const build = () => {
    setTried(true);
    if (!perspective.trim() || !target) return;
    const next = pitchDraft(inputs());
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

  /** Tone or format under the draft: rewritten at once, as a new version. */
  const reshape = (what: "tone" | "format", value: string) => {
    if (!value || !draft) return;
    if (what === "tone") setTone(value);
    else setFormat(value);
    const next = pitchDraft(inputs({ [what]: value }));
    setDraft({ ...next, version: draft.version + 1, changed: B.shape.rewritten(`${value.toLowerCase()} ${what === "tone" ? "tone" : ""}`.trim()) });
  };

  const reviseDraft = () => {
    if (!draft || (!changes.length && !note.trim())) return;
    setDraft({
      ...draft,
      paragraphs: changes.reduce(revise, draft.paragraphs),
      version: draft.version + 1,
      changed: changes.length ? B.changed(changes.join(", ").toLowerCase()) : undefined,
      note: note.trim() || undefined,
    });
    setChanges([]);
    setNote("");
    requestAnimationFrame(() => draftHeading.current?.focus());
  };

  const startOver = () => {
    setForOpp(null);
    setSpark(null);
    setTarget("");
    setPerspective("");
    setTheme(THEME_LIST[0]);
    setTone("Plain");
    setFormat("");
    setAudience(null);
    setProof(true);
    setTried(false);
    setDraft(null);
    requestAnimationFrame(() => firstChip.current?.querySelector<HTMLElement>("input, button")?.focus());
  };

  const fromSpark = (next: (typeof SPARK_IDEAS)[number]) => {
    setForOpp(null);
    setSpark(next);
    setTone("Plain");
    setAudience(null);
    setProof(true);
    setTarget(next.target);
    setTheme(next.theme);
    setFormat(next.format);
    setDraft(null);
    setTried(false);
    requestAnimationFrame(() => perspectiveRef.current?.querySelector<HTMLElement>("textarea, input")?.focus());
  };

  // Putting the Spark away sends focus to the builder's first choice, so it is never lost.
  const putSparkAway = () => {
    setSparkShown(false);
    requestAnimationFrame(() => firstChip.current?.querySelector<HTMLElement>("input, button")?.focus());
  };

  const swapStory = () => setTheme((t) => THEME_LIST[(THEME_LIST.indexOf(t) + 1) % THEME_LIST.length]);
  // Taking a chip out moves focus to what is left of the list, so it is never lost.
  const takeOut = (fn: () => void) => {
    fn();
    requestAnimationFrame(() => drawOnRef.current?.querySelector<HTMLElement>("button")?.focus());
  };

  // Until the draft is written, what is still to give.
  const W = B.waiting;
  const checklist: [string, boolean][] = [
    [W.where, Boolean(target)],
    [W.perspective, Boolean(perspective.trim())],
  ];
  // How full the ring is: choosing where it is going is the first part, her point fills the rest as she types.
  const fill = (target ? 0.4 : 0) + Math.min(perspective.trim().length / 40, 1) * 0.6;
  const used = [B.usedPoint, themeTitle(theme), ...(proof ? [D.result] : []), ...(who ? [D.audience(who)] : [])];

  return (
    <div className="studio">
      <div className="studio__head">
        <h2 className="eric-panel__heading" id={headingId}>
          Growth Advisor
        </h2>
        <p className="eric-section__text">{S.studioLead}</p>
      </div>

      {shown ? (
        // One Spark at a time (option 2, Kate 3 Dec): the idea, why it matters to her, what it is built
        // on and moves, and its first line. × puts it away.
        <section className="studio-spark" aria-labelledby="spark-heading">
          <div className="studio-spark__idea">
            <p className="studio-spark__kicker">
              <Icon name="spark" size={16} />
              {S.label} · {shown.kind}
            </p>
            <h3 className="studio-spark__title" id="spark-heading">
              {shown.title}
            </h3>
            <p className="studio-spark__why">{shown.why}</p>
            <dl className="studio-spark__meta">
              <div>
                <dt>{S.builtOn}</dt>
                <dd>
                  <span className="studio-spark__chip">{shown.builtOn}</span>
                </dd>
              </div>
              <div>
                <dt>{shown.moves.label}</dt>
                <dd>{shown.moves.text}</dd>
              </div>
            </dl>
          </div>
          <figure className="studio-spark__opener">
            <figcaption>{S.opener}</figcaption>
            <blockquote>“{shown.opener}”</blockquote>
          </figure>
          <Button className="studio-spark__build" onClick={() => fromSpark(shown)}>
            {S.build}
            <Icon name="spark" size={16} />
          </Button>
          <button type="button" className="studio-spark__close" onClick={putSparkAway}>
            <Icon name="close" size={20} />
            <span className="u-visually-hidden">{S.dismiss(shown.title)}</span>
          </button>
        </section>
      ) : null}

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
                const t = (next[0] as PitchTarget) ?? "";
                setTarget(t);
                setFormat(t ? firstFormat(t) : "");
              }}
              className="pitch-builder__targets"
            />
          </div>

          <div ref={perspectiveRef}>
            <Input
              label={B.perspective.label}
              hint={brief?.ask ?? (spark ? B.perspective.fromSpark(spark.title) : B.perspective.hint)}
              placeholder={B.perspective.placeholder}
              multiline
              rows={3}
              value={perspective}
              error={missingPerspective ? B.perspective.missing : undefined}
              onChange={(event) => setPerspective(event.target.value)}
            />
          </div>

          <div className="studio-draw" ref={drawOnRef}>
            <p className="studio-draw__label">{D.label}</p>
            <ul className="studio-draw__list">
              <li>
                {D.story(themeTitle(theme))}
                <button type="button" className="studio-draw__act studio-draw__act--text" onClick={swapStory}>
                  {D.swap}
                  <span className="u-visually-hidden">{D.swapRest}</span>
                </button>
              </li>
              {proof ? (
                <li>
                  {D.result}
                  <button type="button" className="studio-draw__act" onClick={() => takeOut(() => setProof(false))}>
                    <Icon name="close" size={16} />
                    <span className="u-visually-hidden">{D.remove(D.result)}</span>
                  </button>
                </li>
              ) : null}
              {who ? (
                <li>
                  {D.audience(who)}
                  <button type="button" className="studio-draw__act" onClick={() => takeOut(() => setAudience(""))}>
                    <Icon name="close" size={16} />
                    <span className="u-visually-hidden">{D.remove(D.audience(who).toLowerCase())}</span>
                  </button>
                </li>
              ) : null}
            </ul>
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
              <output className="pitch-draft__changed">{draft.changed ?? ""}</output>
              {draft.note ? <p className="pitch-draft__changed">{B.feedback.typedNote(draft.note)}</p> : null}
              <p className="studio__used">
                <Icon name="spark" size={16} />
                {B.usedLabel}: {used.join(" · ")}
              </p>
              <div className="pitch-draft__body studio__doc">
                {forOpp ? <p className="studio__doc-for">{B.forDraft(forOpp.name, to)}</p> : null}
                <p className="pitch-draft__title">{draft.title}</p>
                {draft.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <div className="pitch-draft__feedback">
                <ChipGroup label={B.shape.tone} options={B.tone.options} value={one(tone)} onChange={(next) => reshape("tone", next[0] ?? "")} />
                {target ? (
                  <ChipGroup label={B.shape.format} options={B.format.options[target]} value={one(format)} onChange={(next) => reshape("format", next[0] ?? "")} />
                ) : null}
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
                    {/* A ring that fills as she fills in the builder: where it is going, then her point. */}
                    <div className={`studio-fill${fill >= 1 ? " is-ready" : ""}`}>
                      <p className="u-visually-hidden">
                        {W.progress(checklist.filter(([, d]) => d).length, checklist.length, checklist.filter(([, d]) => !d).map(([l]) => l))}
                      </p>
                      <svg className="studio-fill__ring" viewBox="0 0 120 120" aria-hidden="true">
                        <circle className="studio-fill__track" cx="60" cy="60" r="52" />
                        <circle className="studio-fill__bar" cx="60" cy="60" r="52" pathLength={100} style={{ strokeDashoffset: 100 - fill * 100 }} />
                      </svg>
                      <Icon name={fill >= 1 ? "check" : "spark"} size={28} />
                    </div>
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
