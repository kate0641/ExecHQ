"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChipGroup } from "@/components/form/ChipGroup";
import { Input } from "@/components/form/Input";
import { Select } from "@/components/form/Select";
import { Sheet } from "@/components/layout/Sheet";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { OPPORTUNITIES, PITCH_BUILDER as B, PITCH_TARGETS, pitchDraft, revise, type Opportunity, type PitchTarget } from "@/mock/eric";
import { useDayBar } from "@/flows/execengine-mvp/phone/home/day-bar";
import { toggleDraft, useHome } from "@/flows/execengine-mvp/store";

/**
 * The Workshop (Erik, 3 Dec), Eric 12/2's Growth Advisor on the phone, renamed. Four steps, one
 * open at a time; each done step folds to a line she can change. What it's for (where it's going,
 * and what kind). What it's about (a theme in her words, and a source or inspiration if there is
 * one: a call for pitches, an article she's answering). What she wants to say, as long as she
 * likes. Then its tone and audience, and ExecEngine writes it. The draft opens full screen, to
 * read, revise and keep in her Library.
 *
 * From an opportunity's Pitch button (`&opp=`), what the listing tells us is filled in and the
 * first two steps are done: she starts at what she wants to say. `&target=` alone chooses where
 * it's going.
 */

const COPY = {
  used: ["Your perspective", "Leadership Impact", "Core Strengths", "Your goals"],
  eyebrow: "Workshop",
  heading: "What will you put out there?",
  byline: "Choose what you want to make, and I’ll help you write it.",
  stepOf: (n: number) => `Step ${n} of 4`,
  steps: ["What’s it for?", "What’s it about?", "What do you want to say?", "Shape it"],
  kind: "What kind?",
  theme: "Theme",
  themeHint: "In a few words.",
  themePlaceholder: "e.g. Growing a team from within",
  source: "Source or inspiration (optional)",
  sourceHint: "Paste the call for pitches, a link, or a post you’re answering.",
  sourcePlaceholder: "Paste a link or some text",
  sourceFrom: "From the listing",
  say: "What do you want to say?",
  sayMissing: "Tell me what you want to say, in as many words as you like.",
  themeMissing: "Say what it’s about, in a few words.",
  forMissing: "Choose where it’s going.",
  shapeMissing: "Choose a tone and an audience.",
  next: "Continue",
  change: "Change",
  changeName: (step: string) => `Change: ${step}`,
  withSource: "with a source",
  other: "Other",
  ownAudience: "Who is it for?",
  ownAudiencePlaceholder: "e.g. Heads of analytics",
  pitching: "Pitching",
  startFresh: "Start fresh",
  build: "Write my draft",
  close: "Close the draft",
  open: "Open",
  openName: (title: string) => `Open your draft: ${title}`,
  draftFor: (name: string) => `For ${name}`,
  usedSource: "Your source",
  keep: "Save to Library",
  kept: "Saved to Library",
  keptNote: "It’s in your Library, ready when you are.",
};

/** Step 3, said for where it's going: a talk argues something, a guest brings an angle. */
const SAY: Record<PitchTarget, { hint: string; placeholder: string }> = {
  "LinkedIn post": {
    hint: "Your take, in your own words. As much or as little as you like.",
    placeholder: "e.g. Most dashboards count what’s easy, not what moves the business…",
  },
  Stages: {
    hint: "The idea your talk would argue, and the story or results behind it. Notes are fine.",
    placeholder: "e.g. We cut three dashboards and our campaigns got better. Here’s why…",
  },
  Shows: {
    hint: "The angle you’d bring as a guest, and the stories you could tell. Notes are fine.",
    placeholder: "e.g. How I grew two managers into senior roles in a year…",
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

type Draft = { id: string; target: PitchTarget; title: string; paragraphs: string[]; version: number; for?: string; source: boolean; changed?: string; note?: string };
type StepN = 1 | 2 | 3 | 4;

export function Workshop() {
  useDayBar();
  const params = useSearchParams();
  const opp = OPPORTUNITIES.find((o) => o.id === params.get("opp"));
  const known = opp ? FROM_LISTING[opp.id] : undefined;
  const asked = params.get("target");
  const home = useHome();

  const firstTarget: PitchTarget | "" = opp?.pitch ?? (isTarget(asked) ? asked : "");
  const [target, setTarget] = useState<PitchTarget | "">(firstTarget);
  const [format, setFormat] = useState(known?.format ?? (firstTarget ? B.format.options[firstTarget][0] : ""));
  const [theme, setTheme] = useState(known?.theme ?? "");
  const [source, setSource] = useState(opp ? listing(opp) : "");
  const [say, setSay] = useState("");
  const [tone, setTone] = useState("");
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
  const builder = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Emptied, after a revise, the note shrinks back to a line.
  const noteBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = noteBox.current?.querySelector("textarea");
    if (box && !note) box.style.height = "";
  }, [note]);

  const done: Record<StepN, boolean> = {
    1: Boolean(target && format),
    2: Boolean(theme.trim()),
    3: Boolean(say.trim()),
    4: Boolean(tone && audienceIs),
  };
  const summary: Record<StepN, string> = {
    1: target ? `${target} · ${format}` : "",
    2: `${theme.trim()}${source.trim() ? ` · ${COPY.withSource}` : ""}`,
    3: clip(say.trim()),
    4: [tone, audienceIs].filter(Boolean).join(" · "),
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
    setAudience("");
    setActive(1);
    setReached(1);
    setTried({});
    show(1);
  }

  function build() {
    if (!target || !([1, 2, 3, 4] as StepN[]).every((n) => done[n])) return;
    const written = pitchDraft({ target, theme: nearestTheme(theme), tone, format, audience: audienceIs, perspective: say });
    setWriting(true);
    setChanges([]);
    setNote("");
    timer.current = window.setTimeout(() => {
      setWriting(false);
      setActive(0);
      setDraft({ id: `draft-${Date.now()}`, target, ...written, version: 1, for: opp?.name, source: Boolean(source.trim()) });
      setOpen(true);
    }, 1200);
  }

  function reviseDraft() {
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
  }

  const kept = draft ? home.drafts.find((d) => d.id === draft.id) : undefined;
  const isKept = Boolean(draft && kept && kept.paragraphs.join() === draft.paragraphs.join());

  /** One step: open, folded to what she chose, or still ahead. */
  const step = (n: StepN, body: ReactNode, missing: string) => {
    const isOpen = active === n;
    const ahead = n > reached;
    return (
      <section className={`ework__step${isOpen ? " is-open" : ahead ? " is-ahead" : " is-done"}`} aria-labelledby={`ework-step-${n}`}>
        <div className="ework__step-head">
          <h3 className="ework__step-title" id={`ework-step-${n}`} tabIndex={-1}>
            <span className="ework__step-label">{COPY.stepOf(n)}</span>
            {COPY.steps[n - 1]}
          </h3>
          {!isOpen && !ahead ? (
            <button type="button" className="link ework__change" aria-label={COPY.changeName(COPY.steps[n - 1])} onClick={() => change(n)}>
              {COPY.change}
            </button>
          ) : null}
        </div>
        {isOpen ? (
          <>
            {body}
            <div className="ework__go">
              <output className="ework__missing">{tried[n] && !done[n] ? missing : ""}</output>
              {n === 4 ? (
                <Button onClick={() => next(4)} disabled={writing} className="ework__build">
                  {writing ? B.writing : draft ? B.rebuild : COPY.build}
                  <Icon name="spark" size={16} />
                </Button>
              ) : (
                <Button variant="secondary" onClick={() => next(n)} className="ework__build">
                  {COPY.next}
                  <Icon name="arrow-right" size={16} />
                </Button>
              )}
            </div>
          </>
        ) : !ahead && summary[n] ? (
          <p className="ework__summary">{summary[n]}</p>
        ) : null}
      </section>
    );
  };

  return (
    <div className="ehome ework">
      <header className="ehome__head">
        <p className="ehome__eyebrow">
          <Icon name="spark" size={16} />
          {COPY.eyebrow}
        </p>
        <h1 className="ehome__greeting" id="ework-heading" tabIndex={-1}>
          {COPY.heading}
        </h1>
        <p className="ehome__on-tap">{COPY.byline}</p>
      </header>

      <section className="ework__builder card" aria-labelledby="ework-builder" ref={builder}>
        <h2 className="ehome__section-title" id="ework-builder">
          {B.heading}
        </h2>
        {opp ? (
          <p className="ework__from">
            <Icon name="send" size={16} />
            <span>
              {COPY.pitching} <b>{opp.name}</b>
              {opp.deadline ? <span className="ework__from-due">{opp.deadline}</span> : null}
            </span>
            <button type="button" className="link" onClick={startFresh}>
              {COPY.startFresh}
            </button>
          </p>
        ) : null}

        {step(
          1,
          <>
            <ChipGroup
              label={B.target.label}
              labelHidden
              options={PITCH_TARGETS}
              details={B.target.details}
              value={one(target)}
              onChange={(chosen) => {
                const t = (chosen[0] as PitchTarget) ?? "";
                setTarget(t);
                setFormat(t ? B.format.options[t][0] : "");
              }}
              className="ework__targets"
            />
            {target ? <ChipGroup label={COPY.kind} options={B.format.options[target]} value={one(format)} onChange={(chosen) => setFormat(chosen[0] ?? "")} /> : null}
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
            hint={SAY[target || "LinkedIn post"].hint}
            placeholder={SAY[target || "LinkedIn post"].placeholder}
            multiline
            rows={6}
            value={say}
            onChange={(event) => setSay(event.target.value)}
          />,
          COPY.sayMissing
        )}

        {step(
          4,
          <>
            <Select label={B.tone.label} placeholder={B.choose} options={B.tone.options} value={tone} onChange={(e) => setTone(e.target.value)} />
            <Select label={B.audience.label} placeholder={B.choose} options={[...B.audience.options, COPY.other]} value={audience} onChange={(e) => setAudience(e.target.value)} />
            {other ? <Input label={COPY.ownAudience} placeholder={COPY.ownAudiencePlaceholder} value={ownAudience} onChange={(event) => setOwnAudience(event.target.value)} /> : null}
          </>,
          COPY.shapeMissing
        )}
      </section>

      {draft && !open ? (
        <section className="ework__waiting card" aria-labelledby="ework-draft">
          <p className="ehome-card__eyebrow" id="ework-draft">
            <Icon name="document" size={16} />
            {B.draftLabel} · {B.version(draft.version)}
          </p>
          <p className="ework__waiting-title">{draft.title}</p>
          <button type="button" ref={opener} className="btn btn--secondary btn--sm" aria-label={COPY.openName(draft.title)} onClick={() => setOpen(true)}>
            {COPY.open}
          </button>
        </section>
      ) : null}

      <Sheet open={open && draft !== null} onClose={() => setOpen(false)} label={B.draftLabel} className="ehome-takeover ework-draft" returnFocusTo={() => opener.current ?? builder.current}>
        {draft ? (
          <>
            <div className="ehome-takeover__bar ework-draft__bar">
              <p className="ehome-card__eyebrow">
                {B.draftLabel} · {B.version(draft.version)}
              </p>
              <button type="button" className="ehome-sheet__close" onClick={() => setOpen(false)}>
                <Icon name="close" size={20} />
                <span className="u-visually-hidden">{COPY.close}</span>
              </button>
            </div>
            <div className="ehome-takeover__body">
              <span className="feed-card__tag">{draft.target}</span>
              <h2 className="ehome-takeover__title">{draft.title}</h2>
              {draft.for ? <p className="ework-draft__for">{COPY.draftFor(draft.for)}</p> : null}
              {draft.changed ? <p className="ework-draft__changed">{B.changed(draft.changed)}</p> : null}
              {draft.note ? <p className="ework-draft__changed">{B.feedback.typedNote(draft.note)}</p> : null}
              <div className="ework-draft__doc">
                {draft.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <p className="ework-draft__used">
                <Icon name="spark" size={16} />
                {B.usedLabel}: {[...(draft.source ? [COPY.usedSource] : []), ...COPY.used].join(" · ")}
              </p>
              <div className="ework-draft__revise">
                <ChipGroup label={B.feedback.label} note={B.feedback.quick} options={B.feedback.options} value={changes} max={B.feedback.options.length} onChange={setChanges} />
                <div className="ework-draft__note" ref={noteBox}>
                  <Input
                    label={B.feedback.note}
                    placeholder={B.feedback.placeholder}
                    multiline
                    rows={1}
                    value={note}
                    onChange={(event) => {
                      // It grows with what she types.
                      const box = event.currentTarget;
                      box.style.height = "auto";
                      box.style.height = `${box.scrollHeight}px`;
                      setNote(event.target.value);
                    }}
                  />
                </div>
                <Button variant="secondary" onClick={reviseDraft} disabled={!changes.length && !note.trim()}>
                  {B.feedback.revise}
                </Button>
              </div>
            </div>
            <div className="ehome-takeover__foot ework-draft__foot">
              <Button
                variant={isKept ? "secondary" : "primary"}
                aria-pressed={isKept}
                onClick={() => toggleDraft({ id: draft.id, target: draft.target, title: draft.title, paragraphs: draft.paragraphs })}
              >
                <Icon name={isKept ? "check" : "bookmark"} size={16} />
                {isKept ? COPY.kept : COPY.keep}
              </Button>
              <output className="ework-draft__kept">{isKept ? COPY.keptNote : ""}</output>
            </div>
          </>
        ) : null}
      </Sheet>
    </div>
  );
}
