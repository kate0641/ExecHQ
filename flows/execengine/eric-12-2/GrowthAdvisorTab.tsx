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
  POINT_PROMPTS,
  SPARK_IDEAS,
  SPARKS_COPY as S,
  DEFAULT_AUDIENCE,
  pitchDraft,
  revise,
  themeTitle,
  type PitchTarget,
} from "@/mock/eric";
import type { WrittenItem } from "./written";

const one = (v: string) => (v ? [v] : []);
const THEME_LIST = B.theme.options;
const firstFormat = (t: PitchTarget) => B.format.options[t][0];
/** What she can pitch for: every opportunity with someone to send it to (a reply post is a post). */
const PITCHABLE = OPPORTUNITIES.filter((o) => o.pitch !== "LinkedIn post");
const FIRST_FEW = 3;
const oppLine = (o: (typeof OPPORTUNITIES)[number]) => [B.who.kinds[o.kind], o.deadline, o.contact.person ?? o.contact.route].filter(Boolean).join(" · ");

type Mode = "post" | "pitch";
type Draft = { title: string; paragraphs: string[]; version: number; changed?: string; note?: string };

/**
 * Growth Advisor as a studio (Eric 2 Dec; option A, Kate 2 Dec). One Spark across the top, which
 * fills in the builder and can be put away. Below, the builder at the left and the draft at the right.
 *
 * Post or pitch (option 1, Kate 3 Dec). A post needs only her point. A pitch always starts from who it
 * is for, an opportunity from Insights with its deadline and contact, so no pitch goes to nobody.
 * Under her point, three starting points from her results fill the box and bring their story with
 * them. ExecEngine shows what it will draw on (her story, the result it rests on, who it is for); she
 * can swap the story and take out the rest. Tone and format sit under the draft and rewrite it at
 * once. Every draft ends with Copy and Save to Content Library, and she can go back a version.
 */
export function GrowthAdvisorTab({
  headingId,
  initialTarget,
  initialSpark,
  initialFrom,
  today,
  onSave,
}: {
  headingId: string;
  initialTarget?: PitchTarget;
  /** A Spark she chose elsewhere (Today's moves on Insights): the builder opens filled in from it. */
  initialSpark?: string;
  /** An opportunity she chose to draft for: the builder opens filled in from it. */
  initialFrom?: string;
  /** The prototype's today, for the date a draft is saved. */
  today: string;
  /** Keeps a draft in her Content Library. */
  onSave: (item: WrittenItem) => void;
}) {
  const [spark, setSpark] = useState(() => SPARK_IDEAS.find((s) => s.id === initialSpark) ?? null);
  // The Spark at the top, until she puts it away.
  const [sparkShown, setSparkShown] = useState(true);
  const shown = sparkShown ? SPARK_IDEAS[0] : null;
  const [forOpp, setForOpp] = useState(() => OPPORTUNITIES.find((o) => o.id === initialFrom) ?? null);
  const startTarget = forOpp?.pitch ?? spark?.target ?? initialTarget;
  const [mode, setMode] = useState<Mode>(!startTarget || startTarget === "LinkedIn post" ? "post" : "pitch");
  const brief = forOpp ? OPPORTUNITY_BRIEFS[forOpp.id] : undefined;
  const to = forOpp ? B.forTo(forOpp.contact.person ?? forOpp.contact.route) : "";
  const target: PitchTarget | "" = mode === "post" ? "LinkedIn post" : forOpp && forOpp.pitch !== "LinkedIn post" ? forOpp.pitch : "";
  const [showAll, setShowAll] = useState(false);
  const [perspective, setPerspective] = useState("");
  const [theme, setTheme] = useState(brief?.theme ?? spark?.theme ?? THEME_LIST[0]);
  const [tone, setTone] = useState(brief?.tone ?? "Plain");
  const [format, setFormat] = useState(brief?.format ?? spark?.format ?? (startTarget ? firstFormat(startTarget) : firstFormat("LinkedIn post")));
  // Who it is for: the opportunity's audience, else the usual one for where it is going. "" = taken out.
  const [audience, setAudience] = useState<string | null>(brief?.audience ?? null);
  const [proof, setProof] = useState(true);
  const [tried, setTried] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  // Earlier versions, newest last, so she can go back one.
  const [earlier, setEarlier] = useState<Draft[]>([]);
  const [savedVersion, setSavedVersion] = useState(0);
  const [said, setSaid] = useState("");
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
  const missingWho = tried && mode === "pitch" && !target;
  const D = B.drawOn;
  const result = D.result(theme);
  // The prompt whose words are in the box, if she hasn't changed them.
  const prompt = POINT_PROMPTS.find((p) => p.text === perspective.trim());
  // The first few, and the one she chose if it is further down.
  const few = PITCHABLE.slice(0, FIRST_FEW);
  const chosenLater = forOpp && forOpp.pitch !== "LinkedIn post" && !few.some((o) => o.id === forOpp.id) ? [forOpp] : [];
  const opps = showAll ? PITCHABLE : [...few, ...chosenLater];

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

  /** A new version: the one before is kept, and Saved resets. */
  const showVersion = (next: Draft) => {
    if (draft) setEarlier((all) => [...all, draft]);
    setDraft(next);
    setSaid("");
  };

  const build = () => {
    setTried(true);
    if (!perspective.trim() || !target) return;
    const next = pitchDraft(inputs());
    setDraft(null);
    setEarlier([]);
    setSavedVersion(0);
    setSaid("");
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
    showVersion({ ...next, version: draft.version + 1, changed: B.shape.rewritten(`${value.toLowerCase()} ${what === "tone" ? "tone" : ""}`.trim()) });
  };

  const reviseDraft = () => {
    if (!draft || (!changes.length && !note.trim())) return;
    showVersion({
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

  const goBack = () => {
    const previous = earlier[earlier.length - 1];
    if (!previous) return;
    setEarlier((all) => all.slice(0, -1));
    setDraft(previous);
    setSaid("");
    requestAnimationFrame(() => draftHeading.current?.focus());
  };

  const draftText = (d: Draft) => [...(forOpp ? [B.forDraft(forOpp.name, to)] : []), d.title, ...d.paragraphs].join("\n\n");

  const copy = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draftText(draft));
    } catch {
      // A prototype: where the clipboard is refused, it still says what would happen.
    }
    setSaid(B.finish.copied);
  };

  const save = () => {
    if (!draft) return;
    onSave({
      id: `written-${Date.now()}`,
      kind: mode === "pitch" ? "pitch" : "thought-leadership",
      title: draft.title,
      forLine: forOpp ? `${forOpp.name} · ${to}` : undefined,
      paragraphs: draft.paragraphs,
      savedOn: today,
    });
    setSavedVersion(draft.version);
    setSaid(B.finish.saved);
  };

  const clearDraft = () => {
    setDraft(null);
    setEarlier([]);
    setTried(false);
  };

  const startOver = () => {
    setForOpp(null);
    setSpark(null);
    setMode("post");
    setPerspective("");
    setTheme(THEME_LIST[0]);
    setTone("Plain");
    setFormat(firstFormat("LinkedIn post"));
    setAudience(null);
    setProof(true);
    clearDraft();
    requestAnimationFrame(() => firstChip.current?.querySelector<HTMLElement>("input, button")?.focus());
  };

  const chooseMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    // A reply post stays with its article; switching to a pitch starts from who it is for.
    if (forOpp && (next === "post") !== (forOpp.pitch === "LinkedIn post")) setForOpp(null);
    setFormat(next === "post" ? firstFormat("LinkedIn post") : "");
    setAudience(null);
    clearDraft();
  };

  const chooseOpp = (name: string) => {
    const o = PITCHABLE.find((x) => x.name === name) ?? null;
    setForOpp(o);
    const b = o ? OPPORTUNITY_BRIEFS[o.id] : undefined;
    setFormat(b?.format ?? (o ? firstFormat(o.pitch) : ""));
    if (b) {
      setTone(b.tone);
      setAudience(b.audience);
      if (!prompt) setTheme(b.theme);
    } else setAudience(null);
    clearDraft();
  };

  const choosePrompt = (id: string) => {
    const p = POINT_PROMPTS.find((x) => x.id === id);
    if (!p) {
      setPerspective("");
      requestAnimationFrame(() => perspectiveRef.current?.querySelector<HTMLElement>("textarea")?.focus());
      return;
    }
    setPerspective(p.text);
    setTheme(p.theme);
    setProof(true);
  };

  const fromSpark = (next: (typeof SPARK_IDEAS)[number]) => {
    setForOpp(null);
    setSpark(next);
    setMode(next.target === "LinkedIn post" ? "post" : "pitch");
    setTone("Plain");
    setAudience(null);
    setProof(true);
    setTheme(next.theme);
    setFormat(next.format);
    clearDraft();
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

  // Until the draft is written, what is still to give: a pitch needs who it is for, then her point.
  const W = B.waiting;
  const checklist: [string, boolean][] = [...(mode === "pitch" ? [[W.where, Boolean(target)] as [string, boolean]] : []), [W.perspective, Boolean(perspective.trim())]];
  // How full the ring is: who it is for is the first part of a pitch; her point fills the rest as she types.
  const pointPart = Math.min(perspective.trim().length / 40, 1);
  const fill = mode === "pitch" ? (target ? 0.4 : 0) + pointPart * 0.6 : pointPart;
  const used = [B.usedPoint, themeTitle(theme), ...(proof ? [result] : []), ...(who ? [D.audience(who)] : [])];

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

          <div ref={firstChip}>
            <ChipGroup
              label={B.mode.label}
              labelHidden
              options={[B.mode.post, B.mode.pitch]}
              value={[mode === "post" ? B.mode.post : B.mode.pitch]}
              onChange={(next) => next[0] && chooseMode(next[0] === B.mode.post ? "post" : "pitch")}
              className="studio-mode"
            />
          </div>

          {mode === "post" && forOpp ? (
            // A reply post opened from an article on Insights: what it answers and who wrote it.
            <div className="studio-for">
              <span className="eric-signal__label">{B.forLabel}</span>
              <b className="studio-for__name">{forOpp.name}</b>
              <span className="studio-for__line">{to}</span>
              <p className="eric-section__text">{B.forFilled}</p>
            </div>
          ) : null}

          {mode === "pitch" ? (
            <div className="studio-who">
              <ChipGroup
                label={B.who.label}
                note={B.who.hint}
                options={opps.map((o) => o.name)}
                details={Object.fromEntries(opps.map((o) => [o.name, oppLine(o)]))}
                value={one(forOpp?.name ?? "")}
                onChange={(next) => chooseOpp(next[0] ?? "")}
              />
              <button type="button" className="studio-who__more" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
                {showAll ? B.who.fewer : B.who.more(PITCHABLE.length)}
              </button>
              <output className="pitch-builder__missing">{missingWho ? B.who.missing : ""}</output>
            </div>
          ) : null}

          <div ref={perspectiveRef} className="studio-point">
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
            <ChipGroup
              label={B.prompts.label}
              options={[B.prompts.own, ...POINT_PROMPTS.map((p) => p.label)]}
              details={Object.fromEntries(POINT_PROMPTS.map((p) => [p.label, B.prompts.from(p.result)]))}
              value={prompt ? [prompt.label] : perspective.trim() ? [B.prompts.own] : []}
              onChange={(next) => choosePrompt(POINT_PROMPTS.find((p) => p.label === next[0])?.id ?? "")}
              className="studio-prompts"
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
                  {result}
                  <button type="button" className="studio-draw__act" onClick={() => takeOut(() => setProof(false))}>
                    <Icon name="close" size={16} />
                    <span className="u-visually-hidden">{D.remove(result)}</span>
                  </button>
                </li>
              ) : null}
              {who ? (
                <li>
                  {D.audience(who)}
                  <button type="button" className="studio-draw__act" onClick={() => takeOut(() => setAudience(""))}>
                    <Icon name="close" size={16} />
                    <span className="u-visually-hidden">{D.remove(D.audience(who).replace(/^For/, "for"))}</span>
                  </button>
                </li>
              ) : null}
            </ul>
          </div>

          <div className="pitch-builder__actions studio__actions">
            <output className="pitch-builder__missing" />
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
              <div className="studio-finish">
                <Button onClick={copy}>
                  <Icon name="copy" size={16} />
                  {B.finish.copy}
                </Button>
                <Button variant="secondary" onClick={save} disabled={savedVersion === draft.version}>
                  <Icon name={savedVersion === draft.version ? "check" : "folder"} size={16} />
                  {savedVersion === draft.version ? B.finish.savedButton : B.finish.save}
                </Button>
                {earlier.length ? (
                  <Button variant="ghost" size="sm" onClick={goBack} className="studio-finish__back">
                    {B.finish.back(earlier[earlier.length - 1].version)}
                  </Button>
                ) : null}
                <output className="studio-finish__said">{said}</output>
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
