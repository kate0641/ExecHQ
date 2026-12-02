"use client";

import { useCallback, useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { Input } from "@/components/form/Input";
import { GuidePage } from "@/components/onboarding/GuidePage";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { DIRECTION_PROMPTS_C1 } from "@/mock/onboarding";
import { NorthStarAgent } from "./NorthStarAgent";

/**
 * ExecEngine Lite: Your north star. The first thing she does after her account (Kate, 2 Dec):
 * where she is now and where she wants to go.
 *
 * Both questions are open on arrival (Kate, 2 Dec): her role today, which is optional, and where
 * she wants to go, which she must answer to move on. Go deeper opens Eric's questions on the same
 * page. Continue gathers what she said into a card and hands over to the advisor, as a
 * conversation: her resume, now or later, then the card closes up into one sentence, her
 * statement, with what it does. Then ExecEngine asks whether to build her plan from it (step 5):
 * Get started goes to her plan; Go deeper opens the advisor's drawer to sharpen the statement with
 * questions she has not answered yet (step 6); Edit it opens the sentence to change by hand.
 */

type Frame = Pick<ComponentProps<typeof GuidePage>, "headingId" | "progress">;

/** What the plan gives her, said on this page and again when she lands on her plan. */
export const PLAN_GIVES = ["Something to work on each day", "Insights to level up", "A check-in each week"] as const;

export interface NorthStarAnswers {
  /** Her role today; empty when she left it. */
  role: string;
  direction: string;
  /** How she got there: a prompt (or ExecEngine's suggestion), or her own words. */
  source: "prompted" | "free";
  /** Eric's questions, by id, for those she answered. */
  deeper: Record<string, string[]>;
  /** Whether she added her resume, and the statement the card closed up into. */
  resume: boolean;
  statement: string;
}

/** After Continue: what she said, gathered on a card; then her statement ("editing" while she
 *  changes it by hand). */
type Step = "gathered" | "done" | "editing";

interface Turn {
  id: number;
  who: "exec" | "her";
  text: string;
}

/** A sentence for her statement from one answer: her own voice, from the option, or from her words. */
type Clause = (answer: string) => string;

interface DeeperQuestion {
  id: string;
  ask: string;
  /** Its line on the card. */
  label: string;
  options: string[];
  /** How many she can pick; one unless said. */
  max?: number;
  /** What the answer adds to her statement when she goes deeper on it. */
  clause: Clause;
}

const COPY = {
  kicker: "Your north star",
  title: "Where you are, and where you’re going",
  lede: "ExecEngine builds your plan from it: a plan to get you from where you are to where you want to go.",
  /** What the plan gives her, as tags under the lede. */
  planGives: PLAN_GIVES,
  card: {
    label: "Your north star",
    now: "Where you are now",
    toward: "Where you want to go",
    deeper: "Going deeper",
    unsure: "ExecEngine’s suggestion, from going deeper",
  },
  optional: "Optional",
  role: {
    ask: "What’s your role today?",
    options: ["Senior manager", "Director", "Senior director", "Vice president", "Senior vice president"],
    placeholder: "Your title, in your words",
    suggestLabel: "Or tap one to fill it in",
  },
  direction: {
    ask: "Where do you want to go?",
    placeholder: "In your words, or tap one below",
    suggestLabel: "Or tap one to fill it in",
  },
  deeper: {
    open: "I can’t decide: go deeper",
    note: "ExecEngine asks four questions and suggests a direction from your answers.",
    /** Eric's questions (2 Dec). His desired role and current title are the two above. */
    questions: [
      {
        id: "obstacle",
        ask: "What’s your biggest career obstacle right now?",
        label: "In the way",
        clause: (a) =>
          ({
            "Not visible enough to senior leaders": "Right now, I’m not visible enough to senior leaders.",
            "No clear path to the next level": "Right now, I can’t see a clear path to the next level.",
            "Too deep in the day-to-day": "Right now, I’m too deep in the day-to-day.",
            "Hard to show my impact": "Right now, my impact is hard to show.",
            "A restructure has changed the picture": "Right now, a restructure has changed the picture.",
          })[a] ?? `What’s in the way: ${lowerFirst(a)}.`,
        options: [
          "Not visible enough to senior leaders",
          "No clear path to the next level",
          "Too deep in the day-to-day",
          "Hard to show my impact",
          "A restructure has changed the picture",
        ],
      },
      {
        id: "success",
        ask: "What does success look like in 12 months?",
        label: "In 12 months",
        clause: (a) =>
          ({
            "In the bigger role": "In 12 months, I want to be in the bigger role.",
            "Clearly next in line for it": "In 12 months, I want to be clearly next in line.",
            "Known beyond my own team": "In 12 months, I want to be known beyond my own team.",
            "Leading a major initiative": "In 12 months, I want to be leading a major initiative.",
            "Moved to another part of the company": "In 12 months, I want to have moved to another part of the company.",
          })[a] ?? `In 12 months: ${lowerFirst(a)}.`,
        options: [
          "In the bigger role",
          "Clearly next in line for it",
          "Known beyond my own team",
          "Leading a major initiative",
          "Moved to another part of the company",
        ],
      },
      {
        id: "growth",
        ask: "What are your core growth goals? Pick up to three.",
        label: "Growing in",
        max: 3,
        clause: (a) => `I’m working on ${lowerFirst(a)}.`,
        options: [
          "Strategic thinking",
          "Executive presence",
          "Influence without authority",
          "Building a stronger team",
          "Commercial and financial sense",
          "Speaking to the board and C-suite",
        ],
      },
      {
        id: "impact",
        ask: "How would you describe your leadership impact?",
        label: "Your impact",
        clause: (a) => (/^i\s/i.test(a) ? `${a.replace(/[.]$/, "")}.` : `My impact: ${lowerFirst(a)}.`),
        options: [
          "I turn around what isn’t working",
          "I build teams that outgrow me",
          "I deliver results at scale",
          "I connect the business across functions",
          "I bring clarity to complex situations",
        ],
      },
    ] satisfies DeeperQuestion[],
    /** Broader ones, for going deeper once Eric's are answered (on the way to a direction, say). */
    broader: [
      {
        id: "decides",
        ask: "Who decides whether you get there?",
        label: "Who decides",
        clause: (a) =>
          ({
            "My manager": "My manager makes the call.",
            "My manager’s manager": "My manager’s manager makes the call.",
            "The CEO": "The CEO makes the call.",
            "A promotion panel": "A promotion panel makes the call.",
          })[a] ?? `Who decides: ${lowerFirst(a)}.`,
        options: ["My manager", "My manager’s manager", "The CEO", "A promotion panel", "I’m not sure yet"],
      },
      {
        id: "when",
        ask: "When do you want to get there?",
        label: "By when",
        clause: (a) =>
          ({
            "Within a year": "I want to get there within a year.",
            "In one to two years": "I want to get there in one to two years.",
            "In three years or more": "I’m giving it three years or more.",
          })[a] ?? (a === "No set date" ? "" : `By when: ${lowerFirst(a)}.`),
        options: ["Within a year", "In one to two years", "In three years or more", "No set date"],
      },
      {
        id: "known",
        ask: "What are you known for today?",
        label: "Known for",
        clause: (a) => `Today I’m known for ${lowerFirst(a)}.`,
        options: ["Getting things done", "Fixing what’s broken", "Developing people", "Big-picture thinking", "Deep expertise"],
      },
    ] satisfies DeeperQuestion[],
  },
  cta: "Continue",
  /** Under her statement: into her plan. */
  start: "Get started",
  /** Her resume, on the page with the two questions (Kate, 2 Dec), not asked in the conversation. */
  resume: {
    ask: "Add your resume",
    why: "ExecEngine reads it for what you’ve done, so your statement and your plan start from your record, not a blank page.",
    choose: "Choose your resume",
    note: "PDF or Word. Only you and ExecEngine see it.",
    file: "Resume.pdf",
    reading: "Reading your resume",
    read: "Three things stand out:",
    remove: "Remove",
    removeLabel: "Remove your resume",
    label: "From your resume",
    /** What the sample resume gives: a tenure the statement uses, and three lines for the card. */
    tenure: "fourteen years in operations",
    facts: [
      "Fourteen years in operations, the last five leading teams",
      "Led a 40-person team through a merger",
      "Cut delivery times by a third across two regions",
    ],
  },
  /** Continue: ExecEngine gathers it up, then says it in one sentence. */
  handover: {
    withResume: "That’s your north star, in rough, with what your resume says.",
    without: "That’s your north star, in rough. You can add your resume from your profile any time.",
  },
  /** Step 5, under her statement. */
  build: {
    ask: "Want ExecEngine to build your plan from this and get started, or go deeper first?",
    deeper: "Go deeper",
    edit: "Edit it",
    sharpened: "That’s your north star now. Build your plan from it, or keep going?",
    kept: "No change, then. Build your plan from it, or edit it?",
    edited: "Got it, in your words. Build your plan from it?",
    editLabel: "Your north star, in your words",
    save: "Save it",
    cancel: "Cancel",
    saidDeeper: "Go deeper",
    saidEdit: "Edit it",
    saidSaved: "Saved my edit",
  },
  statement: {
    said: "Here’s your north star, in one sentence.",
    label: "Your north star",
    usesLabel: "What it does",
    uses: [
      "Steers your plan: what you work on each day, and what ExecEngine brings you.",
      "Opens your Pitch builder and Situation brief, so they start from it.",
      "Changes when you do. Edit it any time, and ExecEngine adjusts your course to match.",
    ],
  },
} as const;

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** A question as the advisor asks it in the drawer: one answer each. */
const asAgent = (q: DeeperQuestion) => ({ id: q.id, ask: q.ask.replace(" Pick up to three.", ""), options: q.options });

/** Eric's questions, for I can't decide. */
const AGENT_QUESTIONS = COPY.deeper.questions.map(asAgent);

/** Every question going deeper can ask, Eric's first. */
const ALL_DEEPER: DeeperQuestion[] = [...COPY.deeper.questions, ...COPY.deeper.broader];
/** Going deeper asks no more than this at a time. */
const DEEPER_AT_ONCE = 4;

/** Her statement, in her voice: "I'm a director, with fourteen years in operations, and I want to
 *  take on a bigger leadership role." Without a role it starts from her record or her direction.
 *  A typed direction that starts "I want to" is not said twice. */
export function statementFor(role: string, direction: string, tenure?: string): string {
  const toward = lowerFirst(direction.trim().replace(/^i(’d|'d| would)? (want|like) to /i, "").replace(/[.]$/, ""));
  if (role) {
    // A listed role reads in lower case; her own words stay as she wrote them ("VP of Operations").
    const listed = (COPY.role.options as readonly string[]).includes(role);
    const said = listed ? lowerFirst(role) : role;
    const article = /^(a|an|the)\s/i.test(said) ? "" : /^[aeiou]/i.test(said) ? "an " : "a ";
    return `I’m ${article}${said}${tenure ? `, with ${tenure}` : ""}, and I want to ${toward}.`;
  }
  if (tenure) return `With ${tenure}, I want to ${toward}.`;
  return `I want to ${toward}.`;
}

function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** How long ExecEngine "thinks" before its next line: long enough to read as a reply. */
const BEAT_MS = 650;
/** Reading a resume takes a little longer. */
const READ_MS = 1600;

export function NorthStar({ frame, onDone }: { frame: Frame; onDone: (answers: NorthStarAnswers) => void }) {
  // The two questions, open together; then the advisor's conversation.
  const [talking, setTalking] = useState(false);
  // Both answers are her words in a field; the options under each only fill the field in.
  const [roleText, setRoleText] = useState("");
  const [dirText, setDirText] = useState("");
  // I can't decide: go deeper opens the advisor in a drawer; its suggestion fills her direction in.
  const [agentOpen, setAgentOpen] = useState(false);
  const [suggested, setSuggested] = useState("");
  const [deeper, setDeeper] = useState<Record<string, string[]>>({});

  const [step, setStep] = useState<Step>("gathered");
  // While ExecEngine is replying: true, or what it says it is doing ("Reading your resume").
  const [thinking, setThinking] = useState<boolean | string>(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [resume, setResume] = useState(false);
  const [reading, setReading] = useState(false);
  const resumeBox = useRef<HTMLDivElement>(null);
  const dropButton = useRef<HTMLButtonElement>(null);
  // Steps 5 and 6: her statement once she has gone deeper or edited it, the answers going deeper
  // gave, and the drawer that asks them (a new round each time it opens).
  const [shaped, setShaped] = useState<string | null>(null);
  const [sharpened, setSharpened] = useState<Record<string, string[]>>({});
  const [sharpenOpen, setSharpenOpen] = useState(false);
  const [round, setRound] = useState(0);
  // This round's questions, fixed when the drawer opens, so answering doesn't change them under it.
  const [roundQuestions, setRoundQuestions] = useState<DeeperQuestion[]>([]);
  const [draft, setDraft] = useState("");
  const nextId = useRef(0);
  const answers = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);

  const role = roleText.trim();
  const deeperCard = useRef<HTMLButtonElement>(null);
  const dirField = useRef<HTMLDivElement>(null);
  // Closed, focus goes back to the card that opened it.
  const closeAgent = useCallback(() => {
    setAgentOpen(false);
    deeperCard.current?.focus();
  }, []);
  const direction = dirText.trim();
  const promptTexts: readonly string[] = DIRECTION_PROMPTS_C1.map((prompt) => prompt.text);
  const source: NorthStarAnswers["source"] =
    promptTexts.includes(direction) || direction === suggested ? "prompted" : "free";
  // Still ExecEngine's suggestion only while she hasn't changed it.
  const fromSuggestion = Boolean(suggested) && direction === suggested;

  const say = (who: Turn["who"], ...lines: string[]) =>
    setTurns((all) => [...all, ...lines.map((text) => ({ id: nextId.current++, who, text }))]);

  /** Her reply goes into the conversation at once; ExecEngine answers after a beat. */
  function reply({
    text,
    to,
    lines,
    doing,
    ms = BEAT_MS,
    then,
  }: {
    text?: string;
    to: Step;
    lines: readonly string[];
    doing?: string;
    ms?: number;
    then?: () => void;
  }) {
    if (text) say("her", text);
    const land = () => {
      then?.();
      if (lines.length) say("exec", ...lines);
      setStep(to);
      setThinking(false);
    };
    if (reducedMotion()) return land();
    setThinking(doing ?? true);
    window.setTimeout(land, ms);
  }

  function handOver() {
    setTalking(true);
    // Two beats: what she said, gathered on the card; then the card closes up into one sentence.
    reply({ to: "gathered", lines: [resume ? COPY.handover.withResume : COPY.handover.without] });
    window.setTimeout(() => reply({ to: "done", lines: [COPY.statement.said, COPY.build.ask] }), reducedMotion() ? 0 : BEAT_MS + 1600);
  }

  /** A stand-in for the file picker: the prototype reads nothing, so choosing "attaches" a sample. */
  function addResume() {
    setReading(true);
    const done = () => {
      setReading(false);
      setResume(true);
      window.requestAnimationFrame(() => resumeBox.current?.focus());
    };
    if (reducedMotion()) return done();
    window.setTimeout(done, READ_MS);
  }

  function removeResume() {
    setResume(false);
    window.requestAnimationFrame(() => dropButton.current?.focus());
  }

  // In the conversation, each new set of replies takes focus so a keyboard follows it, and the
  // newest line scrolls into view. The statement is the moment: the card comes into view and
  // takes focus, so it is read whole.
  useEffect(() => {
    if (!talking) return;
    const behavior = reducedMotion() ? "auto" : "smooth";
    if (step === "editing") {
      card.current?.querySelector<HTMLElement>("textarea")?.focus();
      return;
    }
    if (!thinking && step === "done") {
      card.current?.scrollIntoView({ behavior, block: "start" });
      card.current?.focus({ preventScroll: true });
      return;
    }
    end.current?.scrollIntoView({ behavior, block: "end" });
    if (!thinking) answers.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  }, [talking, step, thinking]);

  const said = direction ? statementFor(role, direction, resume ? COPY.resume.tenure : undefined) : "";
  const statement = shaped ?? said;
  // Once said, the statement stays on screen while ExecEngine replies; the answers wait for it.
  const stated = talking && (step === "done" || step === "editing");
  const closed = stated && !thinking;
  const deeperRows = COPY.deeper.questions.filter((q) => deeper[q.id]?.length);
  // Going deeper asks what she has not answered yet, on the way to her direction or since.
  const toAsk = ALL_DEEPER.filter((q) => !deeper[q.id]?.length && !sharpened[q.id]?.length).slice(0, DEEPER_AT_ONCE);

  /** Her statement with these answers added, a sentence each. */
  const withAnswers = (answers: Record<string, string[]>) =>
    [statement, ...roundQuestions.map((q) => (answers[q.id]?.[0] ? q.clause(answers[q.id][0]) : ""))].filter(Boolean).join(" ");

  function goDeeper() {
    say("her", COPY.build.saidDeeper);
    setRound((n) => n + 1);
    setRoundQuestions(toAsk);
    setSharpenOpen(true);
  }

  function startEdit() {
    say("her", COPY.build.saidEdit);
    setDraft(statement);
    setStep("editing");
  }

  function saveEdit() {
    const text = draft.trim();
    if (!text) return;
    setShaped(text);
    reply({ text: COPY.build.saidSaved, to: "done", lines: [COPY.build.edited] });
  }

  const actions = !talking
    ? { primaryLabel: COPY.cta, primaryDisabled: !direction, onPrimary: () => direction && handOver() }
    : closed && step === "done"
      ? {
          primaryLabel: COPY.start,
          onPrimary: () => onDone({ role, direction, source, deeper: { ...deeper, ...sharpened }, resume, statement }),
        }
      : {};

  return (
    <GuidePage
      {...frame}
      kicker={COPY.kicker}
      title={COPY.title}
      lede={COPY.lede}
      className="north"
      headFoot={
        <ul className="north__gives" aria-label="What your plan gives you">
          {COPY.planGives.map((give) => (
            <li key={give}>{give}</li>
          ))}
        </ul>
      }
      {...actions}
    >
      {stated ? (
        // The card closes up into her statement, word by word, then says what it does. A new
        // statement (deeper, or edited) builds in again; Edit it opens the sentence in place.
        <section className="north__card north__card--statement" aria-labelledby="north-statement-label" ref={card} tabIndex={-1}>
          <h2 className="north__label" id="north-statement-label">
            {COPY.statement.label}
          </h2>
          {step === "editing" ? (
            <div className="north__edit">
              <Input
                multiline
                label={COPY.build.editLabel}
                className="north__edit-field"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
              <div className="north__edit-actions">
                <Button variant="primary" onClick={saveEdit} disabled={!draft.trim()}>
                  {COPY.build.save}
                </Button>
                <Button variant="secondary" onClick={() => reply({ to: "done", lines: [COPY.build.kept] })}>
                  {COPY.build.cancel}
                </Button>
              </div>
            </div>
          ) : (
            <p className="north__statement" key={statement}>
              {statement.split(" ").map((word, index) => (
                <span key={index} style={{ "--i": index } as CSSProperties}>
                  {word}{" "}
                </span>
              ))}
            </p>
          )}
          <h3 className="north__label">{COPY.statement.usesLabel}</h3>
          <ul className="north__uses">
            {COPY.statement.uses.map((use, index) => (
              <li key={use} style={{ "--i": index } as CSSProperties}>
                {use}
              </li>
            ))}
          </ul>
        </section>
      ) : talking ? (
        // What she said, gathered up once she has answered: the advisor talks under it, and it
        // closes up into her statement. Not shown beside the questions, where the chips already
        // show her answers (Kate, 2 Dec).
        <section className="north__card north__card--sticky north__card--gathered" aria-label={COPY.card.label}>
          {role ? (
            <div className="north__part">
              <h2 className="north__label">{COPY.card.now}</h2>
              <p className="north__line">{role}</p>
            </div>
          ) : null}
          <div className="north__part">
            <h2 className="north__label">{COPY.card.toward}</h2>
            <p className="north__line north__line--toward">{direction}</p>
            {fromSuggestion ? <p className="north__line north__line--quiet">{COPY.card.unsure}</p> : null}
          </div>
          {deeperRows.length ? (
            <div className="north__part">
              <h2 className="north__label">{COPY.card.deeper}</h2>
              <dl className="north__deeper-lines">
                {deeperRows.map((q) => (
                  <div key={q.id + deeper[q.id].join()} className="north__line north__line--quiet">
                    <dt>{q.label}: </dt>
                    <dd>{deeper[q.id].join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
          {resume ? (
            <div className="north__part">
              <h2 className="north__label">{COPY.resume.label}</h2>
              <ul className="north__facts">
                {COPY.resume.facts.map((fact, index) => (
                  <li key={fact} className="north__line north__line--quiet" style={{ "--i": index } as CSSProperties}>
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {talking ? null : (
        <div className="north__questions">
          {/* ExecEngine asks; she answers in her own words, or taps an option to fill them in. */}
          <div className="north__question" style={{ "--i": 0 } as CSSProperties}>
            <Input
              label={COPY.role.ask}
              hint={COPY.optional}
              className="north__field"
              placeholder={COPY.role.placeholder}
              value={roleText}
              onChange={(event) => setRoleText(event.target.value)}
            />
            <fieldset className="north__suggest">
              <legend className="u-visually-hidden">{COPY.role.suggestLabel}</legend>
              {COPY.role.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="choice-pill"
                  aria-pressed={role === option}
                  onClick={() => setRoleText(role === option ? "" : option)}
                >
                  <span className="u-bold-hold" data-label={option}>{option}</span>
                </button>
              ))}
            </fieldset>
          </div>

          <div className="north__question" style={{ "--i": 1 } as CSSProperties} ref={dirField}>
            <Input
              label={COPY.direction.ask}
              className="north__field"
              placeholder={COPY.direction.placeholder}
              value={dirText}
              onChange={(event) => setDirText(event.target.value)}
            />
            <fieldset className="north__suggest">
              <legend className="u-visually-hidden">{COPY.direction.suggestLabel}</legend>
              {DIRECTION_PROMPTS_C1.map((prompt) => (
                <button
                  key={prompt.id}
                  type="button"
                  className="choice-pill"
                  aria-pressed={direction === prompt.text}
                  onClick={() => setDirText(direction === prompt.text ? "" : prompt.text)}
                >
                  <span className="u-bold-hold" data-label={prompt.label}>{prompt.label}</span>
                </button>
              ))}
</fieldset>
          </div>

          {/* I can't decide: go deeper opens the advisor in a drawer, as Ask or go does. */}
          <button
            type="button"
            ref={deeperCard}
            className="north__deeper-card"
            style={{ "--i": 2 } as CSSProperties}
            aria-haspopup="dialog"
            aria-expanded={agentOpen}
            onClick={() => setAgentOpen(true)}
          >
            <span className="north__deeper-text">
              <span className="north__deeper-title">{COPY.deeper.open}</span>
              <span className="north__deeper-note">{COPY.deeper.note}</span>
            </span>
            <Icon name="chevron" className="north__deeper-chevron" />
          </button>
          <NorthStarAgent
            open={agentOpen}
            questions={AGENT_QUESTIONS}
            onClose={closeAgent}
            onUse={(result) => {
              setDeeper(result.answers);
              setSuggested(result.direction);
              setDirText(result.direction);
              setAgentOpen(false);
              // Her direction is filled in: focus goes to it, so she can read or change it.
              window.requestAnimationFrame(() => dirField.current?.querySelector("input")?.focus());
            }}
          />

          {/* Her resume, optional, beside the questions it answers for her. */}
          <section className="north__question north__resume" style={{ "--i": 3 } as CSSProperties} aria-labelledby="north-resume-label">
            <h2 className="field__label" id="north-resume-label">
              {COPY.resume.ask}
            </h2>
            <p className="field__hint">{COPY.optional}</p>
            <p className="north__note north__note--start">{COPY.resume.why}</p>
            <div aria-live="polite">
              {resume ? (
                <div className="north__resume-read" ref={resumeBox} tabIndex={-1}>
                  <div className="north__resume-file">
                    <Icon name="document" />
                    <span className="north__resume-name">{COPY.resume.file}</span>
                    <button type="button" className="link north__resume-remove" onClick={removeResume} aria-label={COPY.resume.removeLabel}>
                      {COPY.resume.remove}
                    </button>
                  </div>
                  <p className="north__resume-lead">{COPY.resume.read}</p>
                  <ul className="north__facts">
                    {COPY.resume.facts.map((fact, index) => (
                      <li key={fact} className="north__line north__line--quiet" style={{ "--i": index } as CSSProperties}>
                        {fact}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : reading ? (
                <p className="north__resume-reading">
                  {COPY.resume.reading}
                  <span aria-hidden="true" className="north__dots">
                    <span />
                    <span />
                    <span />
                  </span>
                </p>
              ) : null}
            </div>
            {resume || reading ? null : (
              <div className="north__upload">
                <button type="button" ref={dropButton} className="north__drop" aria-describedby="north-upload-note" onClick={addResume}>
                  <Icon name="upload" />
                  {COPY.resume.choose}
                </button>
                <p className="north__note" id="north-upload-note">
                  {COPY.resume.note}
                </p>
              </div>
            )}
          </section>
        </div>
      )}

      {talking ? (
        <>
          <div className="north__thread" role="log" aria-live="polite" aria-label="Conversation with ExecEngine">
            {turns.map((turn) => (
              <p key={turn.id} className={`north__turn north__turn--${turn.who}`}>
                {turn.who === "her" ? <span className="u-visually-hidden">You: </span> : null}
                {turn.text}
              </p>
            ))}
            {thinking ? (
              <p className="north__turn north__turn--exec north__thinking">
                {typeof thinking === "string" ? (
                  <span className="north__doing">{thinking}</span>
                ) : (
                  <span className="u-visually-hidden">ExecEngine is replying</span>
                )}
                <span aria-hidden="true" className="north__dots">
                  <span />
                  <span />
                  <span />
                </span>
              </p>
            ) : null}
          </div>

          {closed && step === "done" ? (
            // Step 5: build the plan from it (the button at the foot), go deeper, or edit it.
            <div className="north__answers" ref={answers} key={`build-${turns.length}`}>
              {toAsk.length ? (
                <button type="button" className="north__reply" aria-haspopup="dialog" onClick={goDeeper}>
                  {COPY.build.deeper}
                </button>
              ) : null}
              <button type="button" className="north__reply north__reply--other" onClick={startEdit}>
                {COPY.build.edit}
              </button>
            </div>
          ) : null}
          {/* Step 6: the advisor's drawer, sharpening her statement with what she hasn't said yet. */}
          <NorthStarAgent
            key={`sharpen-${round}`}
            open={sharpenOpen}
            mode="sharpen"
            questions={roundQuestions.map(asAgent)}
            sharpen={withAnswers}
            onClose={() => {
              setSharpenOpen(false);
              reply({ to: "done", lines: [COPY.build.kept] });
            }}
            onUse={(result) => {
              setSharpenOpen(false);
              setSharpened((all) => ({ ...all, ...result.answers }));
              setShaped(result.direction);
              reply({ to: "done", lines: [COPY.build.sharpened] });
            }}
          />
          <div ref={end} aria-hidden="true" />
        </>
      ) : null}
    </GuidePage>
  );
}
