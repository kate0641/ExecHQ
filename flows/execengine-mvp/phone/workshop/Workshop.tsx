"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BuilderStep } from "@/components/playbook/BuilderStep";
import { DraftRing } from "@/components/playbook/DraftRing";
import { CloseButton } from "@/components/primitives/CloseButton";
import { ChipGroup } from "@/components/form/ChipGroup";
import { Input } from "@/components/form/Input";
import { MicButton } from "@/components/form/MicButton";
import { Select } from "@/components/form/Select";
import { Sheet } from "@/components/layout/Sheet";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { OPPORTUNITIES, PITCH_BUILDER as B, PITCH_TARGETS, leadWith, pitchDraft, readNote, revise, type Opportunity, type PitchTarget } from "@/mock/desktop";
import { RowLabel, type RowTag } from "../library/Library";
import { Panel } from "@/components/layout/Panel";
import { ActionCard, type ActionCardKind } from "@/components/insights/ActionCard";
import { FORMATS, KIND_DETAILS, KINDS, kindOf, targetOf, type Kind } from "./kinds";
import { useDayBar } from "@/flows/execengine-mvp/phone/home/day-bar";
import { markDrafted, notify, saveDraft, saveSteps, useHome, useHomeReady, type WorkshopSteps } from "@/flows/execengine-mvp/store";
import { SECTIONS, sectionHref } from "@/flows/execengine-mvp/sections";
import { useDictation } from "@/flows/execengine-mvp/onboarding/shared/useDictation";
import { VOICE } from "@/flows/execengine-mvp/voice-samples";
import { useViewport } from "@/lib/viewport-context";

/**
 * The Workshop, the 12/2 direction's Growth Advisor on the phone, renamed. Four steps, one
 * open at a time; each done step folds to a line she can change. What it's for (where it's going,
 * and what kind). What it's about (a theme in her words, and a source or inspiration if there is
 * one: a call for pitches, an article she's answering). What she wants to say, as long as she
 * likes. Then its tone and audience, and ExecEngine writes it. The draft opens full screen, to
 * read and revise. Every draft is saved to her Library as it is written.
 *
 * What it's for is one of three: a post, a pitch (to a stage or a show) or press. The kind under
 * it says which; a pitch's kind decides whether the draft is for a stage or a show.
 *
 * From an opportunity's Pitch button (`&opp=`), what the listing tells us is filled in and the
 * first two steps are done: she starts at what she wants to say. `&target=` alone chooses where
 * it's going.
 */


const COPY = {
  /** The page's name is its headline, as on Presence; the question it asks is the line under it. */
  heading: "Workshop",
  byline: "What do you want to build today? ExecEngine will help you shape it in your own voice.",
  builder: "Make something",
  stepOf: (n: number) => `Step ${n}`,
  steps: ["What’s it for?", "What’s it about?", "What do you want to say?", "Shape it"],
  kind: "What kind?",
  theme: "Theme",
  themeHint: "In a few words",
  themePlaceholder: "e.g. Growing a team from within",
  source: "Source or inspiration (optional)",
  sourceHint: "Paste the call for pitches, a link, or a post you’re answering.",
  sourcePlaceholder: "Paste a link or some text",
  sourceFrom: "From the listing",
  say: "What do you want to say?",
  sayMissing: "Say what you want to say, in as many words as you like.",
  themeMissing: "Say what it’s about, in a few words.",
  forMissing: "Choose where it’s going.",
  shapeMissing: "Choose a tone and an audience.",
  next: "Continue",
  change: "Change",
  changeName: (step: string) => `Change: ${step}`,
  withSource: "with a source",
  other: "Other",
  ownAudience: "Who’s it for?",
  ownTone: "What tone?",
  ownTonePlaceholder: "e.g. Dry and a little funny",
  ownAudiencePlaceholder: "e.g. Heads of analytics",
  pitching: "Pitching",
  startFresh: "Start fresh",
  build: "Write my draft",
  close: "Close the draft",
  open: "Open",
  openName: (title: string) => `Open your draft: ${title}`,
  draftFor: (name: string) => `For ${name}`,
  /** The draft's label: no version on the first, then which one it is. */
  draftLabel: (n: number) => (n === 1 ? B.draftLabel : `${B.draftLabel} · Version ${n}`),
  copy: "Copy",
  copied: "Copied to your clipboard.",
  share: "Share",
  shareName: (title: string) => `Share your draft: ${title}`,
  /** Where the browser can't open its share menu, the draft is copied instead. */
  shareCopied: "Copied. Paste it wherever you’re sharing it.",
  copyName: (title: string) => `Copy your draft: ${title}`,
  changeNote: "Anything else to change?",
  /** Back to where she came from, when another page sent her here. */
  back: (where: string) => `Back to ${where}`,
  backLabel: "Back",
  /** The desktop's draft pane, before the draft is written. */
  pane: "Your draft",
  paneWait: "It fills as you answer. Your draft appears here.",
  paneReady: "Ready to write.",
  answered: (n: number) => `${n} of 4 steps answered`,
  /** What made a version, for the Library's list of versions. */
  firstWhat: "First draft",
  noteWhat: "Rewritten from your note",
};

/** Step 3, said for what it's for: a post is her take, a pitch an idea and the story behind it. */
const SAY: Record<Kind, { hint: string; placeholder: string }> = {
  Post: {
    hint: "Your take, in your own words, as much or as little as you like",
    placeholder: "e.g. Most dashboards count what’s easy, not what moves the business…",
  },
  Pitch: {
    hint: "The idea you’d bring to the stage or the show, and the story or results behind it. Notes are fine.",
    placeholder: "e.g. We cut three dashboards and our campaigns got better. Here’s why…",
  },
  Press: {
    hint: "Your expert view, and what you’ve seen that backs it up. Notes are fine.",
    placeholder: "e.g. Teams prove a campaign worked by agreeing the question first…",
  },
};

/** What the prototype knows about each opportunity's call, standing in for ExecEngine reading the
 *  listing: what it's about, the kind of piece it asks for, and who it's for. */
const FROM_LISTING: Record<string, { theme: string; format: string; audience: string }> = {
  "adtech-measurement-forum": { theme: "How campaigns are really measured", format: "Talk abstract", audience: "AdTech peers" },
  "commercial-strategy-summit": { theme: "Planning across brand, demand and sales", format: "Talk abstract", audience: "Senior executives" },
  "planning-leaders-conference": { theme: "Putting brand, demand and sales on one calendar", format: "Talk abstract", audience: "Marketing leaders" },
  "marketing-leaders-podcast": { theme: "Building a marketing team from within", format: "Guest pitch", audience: "Marketing leaders" },
  "signal-and-noise": { theme: "What paid media really delivers", format: "Guest pitch", audience: "AdTech peers" },
  "scope-and-scale": { theme: "Dividing up the work as a team grows", format: "Guest pitch", audience: "Senior executives" },
  "attribution-is-broken": { theme: "Why attribution isn’t the real problem", format: "Short post", audience: "Marketing leaders" },
  "commercial-leader-quarterly": { theme: "Running a commercial team across regions", format: "Op-ed pitch", audience: "Senior executives" },
  "cmo-letter-roundup": { theme: "How we prove a campaign worked", format: "Expert comment", audience: "Senior executives" },
};

const listing = (o: Opportunity) => [o.name, o.description, o.deadline, o.site].filter(Boolean).join("\n");

/** What she typed, as the nearest of the themes the prototype can write about: the stand-in for
 *  the advisor writing about anything. Measurement, unless her words point elsewhere. */
const THEME_WORDS: [RegExp, string][] = [
  [/\b(future|next|trend|heading|ai|adtech|industry|paid media)/i, "Where AdTech is heading"],
  [/\b(change|lead|leading|leadership|transform|regions)/i, "Leading through change"],
  [/\b(team|hire|hiring|talent|mentor|develop|grow)/i, "Building a team from within"],
  [/\b(turnaround|turn around|fix|rescue|recover)/i, "Lessons from a turnaround"],
];
const nearestTheme = (typed: string) => THEME_WORDS.find(([words]) => words.test(typed))?.[1] ?? "Measuring what campaigns really do";

const one = (v: string) => (v ? [v] : []);
const isTarget = (v: string | null): v is PitchTarget => PITCH_TARGETS.some((t) => t === v);
const clip = (text: string, n = 90) => (text.length > n ? `${text.slice(0, n).trimEnd()}…` : text);

type Draft = { id: string; target: PitchTarget; title: string; paragraphs: string[]; version: number; for?: string; source: boolean; changed?: string; note?: string; noteRead?: boolean };
type StepN = 1 | 2 | 3 | 4;

export function Workshop() {
  useDayBar();
  const params = useSearchParams();
  const opp = OPPORTUNITIES.find((o) => o.id === params.get("opp"));
  const known = opp ? FROM_LISTING[opp.id] : undefined;
  const asked = params.get("target");
  // The page that sent her here, when another one did: the way back.
  const fromId = params.get("from");
  const from = fromId && fromId !== "workshop" ? SECTIONS.find((sec) => sec.id === fromId) : undefined;
  // On the desktop the draft sits in a pane beside the builder; on the phone it opens over the page.
  const desk = useViewport().viewport === "web";

  const firstTarget: Kind | "" = opp?.pitch ? kindOf(opp.pitch) : isTarget(asked) ? kindOf(asked) : KINDS.find((k) => k === asked) ?? "";
  const [target, setTarget] = useState<Kind | "">(firstTarget);
  const [format, setFormat] = useState(known?.format ?? (firstTarget ? FORMATS[firstTarget][0] : ""));
  const [theme, setTheme] = useState(known?.theme ?? "");
  const [source, setSource] = useState(opp ? listing(opp) : "");
  const [say, setSay] = useState("");
  const sayDictation = useDictation(say, setSay, VOICE.say);
  const [tone, setTone] = useState("");
  // Other: a tone she names herself.
  const [ownTone, setOwnTone] = useState("");
  const otherTone = tone === COPY.other;
  const toneIs = otherTone ? ownTone.trim() : tone;
  const [audience, setAudience] = useState(known?.audience ?? "");
  // Other: an audience she names herself.
  const [ownAudience, setOwnAudience] = useState("");
  const other = audience === COPY.other;
  const audienceIs = other ? ownAudience.trim() : audience;

  // The step that's open, and the furthest she has reached. From an opportunity, its listing has
  // answered the first two.
  const [active, setActive] = useState<StepN | 0>(opp ? 3 : 1);
  const [reached, setReached] = useState<StepN>(opp ? 3 : 1);
  const [tried, setTried] = useState<Partial<Record<StepN, boolean>>>({});

  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [open, setOpen] = useState(false);
  const [changes, setChanges] = useState<string[]>([]);
  const [note, setNote] = useState("");
  // A draft she kept, picked up again: from the Library's Continue in Workshop or Home's Finish
  // your pitch (`&draft=`), or an opportunity she has already drafted for (Continue my draft). It
  // opens as her draft, ready to revise. The store arrives after the first paint, so it is shown
  // once it has.
  const home = useHome();
  const ready = useHomeReady();
  const draftId = params.get("draft");
  const kept = draftId ? home.drafts.find((d) => d.id === draftId) : opp ? home.drafts.find((d) => d.opp === opp.id) : undefined;
  const [picked, setPicked] = useState<string | null>(null);
  if (kept && picked !== kept.id) {
    setPicked(kept.id);
    const keptFor = OPPORTUNITIES.find((o) => o.id === kept.opp)?.name ?? opp?.name;
    setDraft({ id: kept.id, target: kept.target as PitchTarget, title: kept.title, paragraphs: kept.paragraphs, version: (kept.versions?.length ?? 0) + 1, for: keptFor, source: false });
    if (!desk) setOpen(true);
  }

  // The steps she filled in are kept if she leaves before writing, and are there when she comes
  // back the same way: from the same opportunity, or to a new piece. Not when picking up a draft.
  const stepsKey = draftId ? null : (opp?.id ?? "new");
  const [restored, setRestored] = useState(false);
  const keptSteps = stepsKey ? home.steps[stepsKey] : undefined;
  if (ready && !restored) {
    setRestored(true);
    if (keptSteps) {
      setTarget(keptSteps.target as Kind | "");
      setFormat(keptSteps.format);
      setTheme(keptSteps.theme);
      setSource(keptSteps.source);
      setSay(keptSteps.say);
      setTone(keptSteps.tone);
      setOwnTone(keptSteps.ownTone);
      setAudience(keptSteps.audience);
      setOwnAudience(keptSteps.ownAudience);
      setActive(keptSteps.active as StepN | 0);
      setReached(keptSteps.reached as StepN);
    }
  }
  const noteDictation = useDictation(note, setNote, VOICE.note);
  const builder = useRef<HTMLElement>(null);
  const waiting = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // It grows with what she types or says; emptied, after a revise, it shrinks back to a line.
  const noteBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = noteBox.current?.querySelector("textarea");
    if (!box) return;
    box.style.height = "";
    if (note) box.style.height = `${box.scrollHeight}px`;
  }, [note]);

  // Kept as she goes, once what was kept before has been put back.
  useEffect(() => {
    if (!restored || !stepsKey || draft) return;
    const now: WorkshopSteps = { target, format, theme, source, say, tone, ownTone, audience, ownAudience, active, reached };
    const was = home.steps[stepsKey];
    if (was && JSON.stringify(was) === JSON.stringify(now)) return;
    saveSteps(stepsKey, now);
  }, [restored, stepsKey, draft, target, format, theme, source, say, tone, ownTone, audience, ownAudience, active, reached, home.steps]);

  const done: Record<StepN, boolean> = {
    1: Boolean(target && format),
    2: Boolean(theme.trim()),
    3: Boolean(say.trim()),
    4: Boolean(toneIs && audienceIs),
  };
  const summary: Record<StepN, string> = {
    1: target ? `${target} · ${format}` : "",
    2: `${theme.trim()}${source.trim() ? ` · ${COPY.withSource}` : ""}`,
    3: clip(say.trim()),
    4: [toneIs, audienceIs].filter(Boolean).join(" · "),
  };

  /** Into view in the phone's own scroller, and focus on the step's heading. */
  function show(n: StepN) {
    requestAnimationFrame(() => {
      const el = builder.current?.querySelector<HTMLElement>(`#ework-step-${n}`);
      const scroller = el?.closest<HTMLElement>(".device__content");
      if (el && scroller) {
        const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 24;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        scroller.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
      }
      el?.focus({ preventScroll: true });
    });
  }

  function next(n: StepN) {
    setTried((t) => ({ ...t, [n]: true }));
    if (!done[n]) return;
    if (n === 4) return build();
    // On to the first step still to do.
    const after = ([2, 3, 4] as StepN[]).find((m) => m > n && !(m < reached && done[m])) ?? 4;
    setActive(after);
    setReached((r) => (after > r ? after : r));
    show(after);
  }

  function change(n: StepN) {
    setActive(n);
    show(n);
  }

  function startFresh() {
    setTarget("");
    setFormat("");
    setTheme("");
    setSource("");
    // Everything goes: what she wants to say and the tone too.
    setSay("");
    setTone("");
    setOwnTone("");
    setAudience("");
    setOwnAudience("");
    setActive(1);
    setReached(1);
    setTried({});
    show(1);
  }

  function build() {
    if (!target || !([1, 2, 3, 4] as StepN[]).every((n) => done[n])) return;
    const to = targetOf(target, format);
    const written = pitchDraft({ target: to, theme: nearestTheme(theme), tone: toneIs, format, audience: audienceIs, perspective: say });
    setWriting(true);
    setChanges([]);
    setNote("");
    timer.current = window.setTimeout(() => {
      setWriting(false);
      setActive(0);
      const made: Draft = { id: `draft-${Date.now()}`, target: to, ...written, version: 1, for: opp?.name, source: Boolean(source.trim()) };
      setDraft(made);
      saveDraft({ id: made.id, target: made.target, title: made.title, paragraphs: made.paragraphs, opp: opp?.id, what: COPY.firstWhat });
      // Written: the steps aren't kept any more. Drafting a pitch with a deadline puts it in
      // Upcoming, marked as started, on the phone and the desktop alike.
      if (stepsKey) saveSteps(stepsKey, null);
      if (opp?.deadline) markDrafted(opp.id);
      // Saved to her drafts: the green bar at the top of the screen says so.
      notify("drafts");
      if (!desk) setOpen(true);
    }, 1200);
  }

  function reviseDraft() {
    noteDictation.stop();
    if (!draft || (!changes.length && !note.trim())) return;
    // A typed note shapes the rewrite too: the changes it asks for, and what to lead with.
    const asked = readNote(note);
    const all = [...new Set([...changes, ...asked.changes])];
    const led = asked.lead ? leadWith(all.reduce(revise, draft.paragraphs), asked.lead) : undefined;
    const next: Draft = {
      ...draft,
      paragraphs: led ? led.paragraphs : all.reduce(revise, draft.paragraphs),
      version: draft.version + 1,
      changed: all.length ? all.join(", ").toLowerCase() : undefined,
      note: note.trim() || undefined,
      noteRead: Boolean(asked.changes.length || led?.moved),
    };
    setDraft(next);
    // The Library keeps the latest version, with the earlier ones under it.
    const keptOpp = home.drafts.find((d) => d.id === next.id)?.opp ?? opp?.id;
    saveDraft({ id: next.id, target: next.target, title: next.title, paragraphs: next.paragraphs, opp: keptOpp, what: next.changed ? B.changed(next.changed) : COPY.noteWhat });
    setChanges([]);
    setNote("");
  }

  // Copy: the title and the draft, as text she can paste anywhere.
  const [copied, setCopied] = useState("");
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  function copyDraft(d: Draft, said: string = COPY.copied) {
    void navigator.clipboard?.writeText([d.title, ...d.paragraphs].join("\n\n")).catch(() => undefined);
    setCopied(said);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(""), 4000);
  }
  // Share: the browser's own share menu where there is one (the phone's), so she can send it to
  // LinkedIn, a message or an email; elsewhere it copies the draft.
  function shareDraft(d: Draft) {
    const text = [d.title, ...d.paragraphs].join("\n\n");
    if (typeof navigator.share === "function") {
      navigator.share({ title: d.title, text }).catch(() => undefined);
      return;
    }
    copyDraft(d, COPY.shareCopied);
  }


  // The ring on the desktop counts every step she has answered, the open one too once it is.
  const answeredCount = ([1, 2, 3, 4] as StepN[]).filter((n) => done[n] && (n <= reached || active === 0)).length;

  /** One step: open, folded to what she chose, or still ahead. */
  const step = (n: StepN, body: ReactNode, missing: string) => {
    const state = active === n ? "open" : n > reached ? "ahead" : "done";
    return (
      <BuilderStep
        headingId={`ework-step-${n}`}
        label={COPY.stepOf(n)}
        number={n}
        title={COPY.steps[n - 1]}
        state={state}
        summary={summary[n]}
        change={{ label: COPY.change, name: COPY.changeName(COPY.steps[n - 1]), onChange: () => change(n) }}
        missing={tried[n] && !done[n] ? missing : ""}
        action={
          n === 4 ? (
            <Button onClick={() => next(4)} disabled={writing} className="ework__build">
              {writing ? B.writing : draft ? B.rebuild : COPY.build}
              <Icon name="spark" size={16} />
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => next(n)} className="ework__build">
              {COPY.next}
              <Icon name="arrow-right" size={16} />
            </Button>
          )
        }
      >
        {body}
      </BuilderStep>
    );
  };

  /** The draft and what she can do with it: in the sheet on the phone, in the pane on the desktop. */
  // The kind as the cards and the Library say it: the action card's label row (16 Dec; was its own dotted badge).
  const kindLabel = (draft: Draft) => <RowLabel tag={{ kind: kindOf(draft.target).toLowerCase() as RowTag["kind"], word: kindOf(draft.target) }} />;
  const draftParts = (draft: Draft, Title: "h2" | "h3", kindInBody = true) => (
    <>
      <div className="ehome-takeover__body">
        {kindInBody ? kindLabel(draft) : null}
        <Title className="ehome-takeover__title">{draft.title}</Title>
        {draft.for ? <p className="ework-draft__for">{COPY.draftFor(draft.for)}</p> : null}
        {draft.changed ? <p className="ework-draft__changed">{B.changed(draft.changed)}</p> : null}
        {draft.note ? <p className="ework-draft__changed">{draft.noteRead ? B.feedback.noteUsed(draft.note) : B.feedback.noteNotRead(draft.note)}</p> : null}
        <div className="ework-draft__doc">
          {draft.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="ework-draft__revise">
          <ChipGroup label={B.feedback.label} note={B.feedback.quick} options={B.feedback.options} value={changes} max={B.feedback.options.length} onChange={setChanges} />
          <div className="ework-draft__note" ref={noteBox}>
            <Input
              label={COPY.changeNote}
              placeholder={B.feedback.placeholder}
              multiline
              rows={1}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              adornment={<MicButton listening={noteDictation.listening} onToggle={noteDictation.toggle} />}
            />
          </div>
          <Button variant="secondary" size="sm" onClick={reviseDraft} disabled={!changes.length && !note.trim()}>
            {B.feedback.revise}
          </Button>
        </div>
      </div>
      <div className="ehome-takeover__foot ework-draft__foot">
        <Button variant="secondary" aria-label={COPY.copyName(draft.title)} onClick={() => copyDraft(draft)}>
          <Icon name="copy" size={16} />
          {COPY.copy}
        </Button>
        <Button variant="secondary" aria-label={COPY.shareName(draft.title)} onClick={() => shareDraft(draft)}>
          <Icon name="share" size={16} />
          {COPY.share}
        </Button>
        <output className="ework-draft__kept">{copied}</output>
      </div>
    </>
  );


  return (
    <div className="ehome ework ework--mvp">
      {from ? (
        <nav className="ework__back" aria-label={COPY.backLabel}>
          <Link className="link" href={sectionHref(from.id)}>
            <Icon name="chevron-left" size={16} />
            {COPY.back(from.label)}
          </Link>
        </nav>
      ) : null}
      <header className="ehome__head">
        <h1 className="ehome__greeting" id="ework-heading" tabIndex={-1}>
          {COPY.heading}
        </h1>
        <p className="ehome__on-tap">{COPY.byline}</p>
      </header>

      <div className={desk ? `ework__split${draft ? " has-draft" : ""}` : "ework__single"}>
      {(() => {
        const steps = (
          <>
            {step(
              1,
              <>
                <ChipGroup
                  label={B.target.label}
                  labelHidden
                  options={KINDS}
                  details={KIND_DETAILS}
                  equalWidth
                  value={one(target)}
                  onChange={(chosen) => {
                    const t = (chosen[0] as Kind) ?? "";
                    setTarget(t);
                    setFormat(t ? FORMATS[t][0] : "");
                  }}
                  className="ework__targets"
                />
                {target ? <ChipGroup label={COPY.kind} options={FORMATS[target]} equalWidth value={one(format)} onChange={(chosen) => setFormat(chosen[0] ?? "")} className="ework__formats" /> : null}
              </>,
              COPY.forMissing
            )}

            {step(
              2,
              <>
                <Input label={COPY.theme} hint={COPY.themeHint} placeholder={COPY.themePlaceholder} value={theme} onChange={(event) => setTheme(event.target.value)} />
                <Input
                  label={COPY.source}
                  hint={opp ? `${COPY.sourceFrom}. ${COPY.sourceHint}` : COPY.sourceHint}
                  placeholder={COPY.sourcePlaceholder}
                  multiline
                  rows={3}
                  value={source}
                  onChange={(event) => setSource(event.target.value)}
                />
              </>,
              COPY.themeMissing
            )}

            {step(
              3,
              <Input
                label={COPY.say}
                labelHidden
                hint={SAY[target || "Post"].hint}
                placeholder={SAY[target || "Post"].placeholder}
                multiline
                rows={6}
                value={say}
                onChange={(event) => setSay(event.target.value)}
                adornment={<MicButton listening={sayDictation.listening} onToggle={sayDictation.toggle} />}
              />,
              COPY.sayMissing
            )}

            {step(
              4,
              <>
                <Select label={B.tone.label} placeholder={B.choose} options={[...B.tone.options, COPY.other]} value={tone} onChange={(e) => setTone(e.target.value)} />
                {otherTone ? <Input label={COPY.ownTone} placeholder={COPY.ownTonePlaceholder} value={ownTone} onChange={(event) => setOwnTone(event.target.value)} /> : null}
                <Select label={B.audience.label} placeholder={B.choose} options={[...B.audience.options, COPY.other]} value={audience} onChange={(e) => setAudience(e.target.value)} />
                {other ? <Input label={COPY.ownAudience} placeholder={COPY.ownAudiencePlaceholder} value={ownAudience} onChange={(event) => setOwnAudience(event.target.value)} /> : null}
              </>,
              COPY.shapeMissing
            )}
          </>
        );
        // Came from an opportunity: one panel, the opportunity in its navy head and the steps in its
        // body (16 Dec; was a card above the builder). Otherwise the builder card alone.
        return opp ? (
          <Panel
            ref={builder}
            tone="strip"
            className="ework__builder ework__builder--from"
            headingLevel={2}
            headingId="ework-builder"
            title={opp.name}
            titleSize="large"
            eyebrow={<RowLabel tag={{ kind: (opp.pitch ? kindOf(opp.pitch).toLowerCase() : "pitch") as RowTag["kind"], word: opp.pitch ? kindOf(opp.pitch) : "Pitch" }} />}
            lead={opp.deadline}
            action={
              <button type="button" className="link ework__fresh" onClick={startFresh}>
                {COPY.startFresh}
              </button>
            }
          >
            {steps}
          </Panel>
        ) : (
          <section className="ework__builder card" aria-labelledby="ework-builder" ref={builder}>
            {/* The page's headline already names it; the builder's heading is for screen readers. */}
            <h2 className="u-visually-hidden" id="ework-builder">
              {COPY.builder}
            </h2>
            {steps}
          </section>
        );
      })()}

      {desk ? (
        <aside className="ework__pane" aria-labelledby="ework-pane-heading">
          <h2 className="ework__pane-heading" id="ework-pane-heading">
            {draft ? COPY.draftLabel(draft.version) : COPY.pane}
          </h2>
          {draft ? (
            <div className="ework__pane-draft">{draftParts(draft, "h3")}</div>
          ) : (
            <div className="ework__pane-wait">
              {writing ? (
                <output className="studio__writing">
                  <span className="studio__live-dot" aria-hidden="true" />
                  {B.writing}
                </output>
              ) : (
                <>
                  <DraftRing value={answeredCount / 4} label={COPY.answered(answeredCount)} />
                  <p>{answeredCount === 4 ? COPY.paneReady : COPY.paneWait}</p>
                </>
              )}
            </div>
          )}
        </aside>
      ) : null}
      </div>

      {draft && !open && !desk ? (
        <section className="ework__waiting-section" aria-labelledby="ework-draft">
          <h2 className="ehome__section-title" id="ework-draft">
            {COPY.draftLabel(draft.version)}
          </h2>
          {/* The compact action card, as Upcoming's (16 Dec; was its own card with a line down the left). */}
          <div ref={waiting}>
            <ActionCard
              size="compact"
              className="ework__waiting"
              kind={kindOf(draft.target).toLowerCase() as ActionCardKind}
              title={draft.title}
              details={draft.for ? [{ icon: "calendar", text: COPY.draftFor(draft.for) }] : undefined}
              action={{ label: COPY.open, name: COPY.openName(draft.title), onClick: () => setOpen(true), hasPopup: true }}
            />
          </div>
        </section>
      ) : null}

      <Sheet open={open && draft !== null && !desk} onClose={() => setOpen(false)} label={B.draftLabel} size="full" className="ework-draft ework--mvp" returnFocusTo={() => waiting.current?.querySelector("button") ?? builder.current}>
        {draft ? (
          <>
            <div className="ehome-takeover__bar ework-draft__bar">
              <p className="ehome-card__eyebrow">{COPY.draftLabel(draft.version)}</p>
              {kindLabel(draft)}
              <CloseButton className="ehome-sheet__close" label={COPY.close} onClick={() => setOpen(false)} />
            </div>
            {draftParts(draft, "h2", false)}
          </>
        ) : null}
      </Sheet>
    </div>
  );
}
