"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { keepTabInside } from "@/components/focus";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { QuickReplies } from "@/components/chat/QuickReplies";
import { ConciergePanel } from "@/components/navigation/ConciergePanel";
import { useViewport } from "@/lib/viewport-context";
import { useDictation } from "@/flows/execengine-mvp/onboarding/shared/useDictation";
import { VOICE } from "@/flows/execengine-mvp/voice-samples";
import { AGENT_QUESTIONS, type OpenQuestion } from "@/flows/execengine-mvp/onboarding/deeper-questions";
import { useNorthStar } from "@/flows/execengine-mvp/north-star";
import { answersOn, saveCheckIn, savePartial, useCheckIns, type Rating } from "./check-in-store";
import { Input } from "@/components/form/Input";
import { Button } from "@/components/primitives/Button";
import { saveSignalReport, useSignalReports } from "@/flows/execengine-mvp/signal-reports";
import { useSignalNumbers } from "@/flows/execengine-mvp/desktop/signal-numbers";
import { SIGNAL_DATA_COPY } from "@/mock/eric";

/**
 * Erik Lite's weekly check-in, from Your Next Moves on Home. A chat, in the drawer
 * the advisor uses elsewhere. ExecEngine says back her Positioning Statement, then asks Eric's four
 * questions, the ones I can't decide asks in onboarding, each with its example. Anything she has
 * answered before comes back as she said it: does she still feel aligned, or has
 * something changed. Then the quick ones (her
 * career, then the best thing she did this week in her words, then whether any of her numbers moved,
 * then ExecEngine) and anything else she wants to say. Every step can be
 * skipped; what she skips of the four, it tells her where to find later. What she says is kept,
 * and steers her next week of moves. It comes round every 7 days.
 */

const RATINGS: Rating[] = ["Good", "Indifferent", "Bad"];

const COPY = {
  label: "ExecEngine: your weekly check-in",
  close: "Close the check-in",
  placeholder: "Answer in your words",
  skip: "Skip",
  stillTrue: "Still aligned",
  update: "Something’s changed",
  done: "Done",
  exampleLabel: "For example:",
  statementLabel: "Your Positioning Statement",
  first: [
    "Welcome to your first weekly check-in. It’s how ExecEngine gets to know you, so your Next Moves start from a solid base.",
    "Here’s your Positioning Statement, as you set it:",
  ],
  firstThen: "A few questions about where you are, then some quick ones about how things are going. Skip anything you like.",
  again: ["Welcome back. It’s been a week, so let’s look at where things stand.", "Your Positioning Statement, as it is now:"],
  againThen: "First, what you said before. For each, say if you still feel aligned with it, or if something’s changed.",
  before: (topic: string, said: string): Asked => ({ topic, said, ask: "Do you still feel aligned with this?" }),
  whatChanged: "What’s changed? Say it in your own words.",
  kept: ["Good. It stays as it is.", "Noted, nothing’s changed there.", "Great, still on track then."],
  updated: "Got it. It’s updated, and your moves will follow it.",
  skipped: ["No problem. We can come back to it.", "That’s fine. Let’s keep going.", "Sure, we’ll leave that one."],
  ratingsIntro: "Now a few quick ones.",
  ratings: [
    {
      id: "career",
      ask: "How are you feeling about your career right now?",
      react: {
        Good: "Good to hear. Let’s use the momentum.",
        Indifferent: "That’s honest, and common. A few small wins usually shift it.",
        Bad: "Thanks for saying so. This week’s moves will be manageable, and aimed at what matters most.",
      },
    },
    {
      id: "execengine",
      ask: "And how are you feeling about ExecEngine so far?",
      react: {
        Good: "Glad it’s helping.",
        Indifferent: "Fair. Say below what would make it more useful.",
        Bad: "Sorry it’s not there yet. Say below what isn’t working, and it’ll change.",
      },
    },
  ] as const,
  /** Between the two ratings, in her words: in place of how her next steps look. */
  win: {
    ask: "What was the best thing you accomplished this week?",
    example: "Posted my first LinkedIn piece, and two people I don’t know reached out",
    thanks: "That’s worth celebrating. Next week’s moves will build on it.",
  },
  /** One quick step a week for her Signal Picture: the numbers only she can give. */
  signals: {
    ask: "Have any of your numbers moved this week? Followers, podcasts, talks, articles, events or press.",
    yes: "Yes, update them",
    no: "No change",
    // Her own words, so "my" is hers.
    said: "Updated my numbers.",
    how: "Type what each one is now. Leave any that haven’t moved.",
    now: (n: number | null) => (n === null ? "Not added yet" : `Was ${n.toLocaleString("en-US")}`),
    formLabel: "Your numbers",
    save: "Save my numbers",
    noChange: "Fine. Your Signal Picture stays as it is.",
    saved: "Saved. Your Signal Picture is up to date.",
  },
  feedback: "Anything else on your mind? Feedback on ExecEngine, or anything about your week. Type it below, or skip.",
  thanksFeedback: "Thank you. That goes straight into how your moves are chosen each week.",
  wrap: "Thanks, Maya. All of this is saved, and it’ll steer your moves for the next week.",
  findLater: (topics: string[]) =>
    `You skipped ${(topics.length > 1 ? `${topics.slice(0, -1).join(", ")} and ${topics[topics.length - 1]}` : topics[0]).toLowerCase()}. No problem: you can add ${topics.length > 1 ? "them" : "it"} any time in Presence & Signal Data.`,
  nextWeek: "The next check-in is in 7 days.",
  /** Closed part way, and opened again the same day. */
  resume: "Welcome back. Let’s pick up where you left off.",
  /** Her statement, until onboarding has saved one. */
  sampleStatement: "I’m a VP of Marketing, and I’m ready to become a thought leader.",
};

type RatingId = (typeof COPY.ratings)[number]["id"];

/** A step of the check-in, in the order it is asked. */
type Step =
  | { kind: "open"; question: OpenQuestion }
  | { kind: "confirm"; question: OpenQuestion; said: string }
  | { kind: "rate"; id: RatingId; ask: string }
  | { kind: "win" }
  | { kind: "signals" }
  | { kind: "feedback" };

type Asked = { ask: string; example?: string; topic?: string; said?: string };
type Message = { id: number; from: "you" | "advisor"; text: string; statement?: boolean; question?: Asked };
type Line = string | { statement: string } | { question: Asked };

const TYPING_MS = 650;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The check-in's steps, from what she has said before: anything answered comes back to check. */
function stepsFrom(known: Record<string, string>, first: boolean): Step[] {
  // Her first check-in is too soon to ask how ExecEngine is doing.
  const ratings = first ? COPY.ratings.filter((r) => r.id !== "execengine") : COPY.ratings;
  return [
    ...AGENT_QUESTIONS.map((question): Step =>
      known[question.id] ? { kind: "confirm", question, said: known[question.id] } : { kind: "open", question }
    ),
    // How she feels about her career, the best thing she did this week, her numbers, then ExecEngine.
    ...ratings.flatMap((r): Step[] => [{ kind: "rate", id: r.id, ask: r.ask }, ...(r.id === "career" ? [{ kind: "win" } as Step, { kind: "signals" } as Step] : [])]),
    { kind: "feedback" },
  ];
}

/** Mounted afresh each time it opens, so every check-in starts from the top. */
export function CheckInChat({ day, onClose }: { day: number; onClose: () => void }) {
  const open = true;
  const { viewport } = useViewport();
  // The phone and the tablet share one layout: the sheet from the foot. The desktop gets the card.
  const mobile = viewport !== "web";
  const anchor = useRef<HTMLSpanElement>(null);
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  const north = useNorthStar();
  const record = useCheckIns();
  const statement = north?.statement || COPY.sampleStatement;

  // Her first is on Day 1; by Day 7 she has had one, whether or not this browser kept it.
  const [first] = useState(() => day === 1 && record.doneDays.length === 0);
  // Set when it opens, from what she has said before.
  const [steps] = useState<Step[]>(() => stepsFrom(answersOn(day, record, north ? { goals: north.goals, impact: north.impact, obstacles: north.obstacles } : undefined), first));
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  // The step being asked; steps.length is the end; -1 is ExecEngine talking.
  const [at, setAt] = useState(-1);
  const [updating, setUpdating] = useState(false);
  // Her numbers, open under the question once she says some have moved.
  const [numbersOpen, setNumbersOpen] = useState(false);
  const [numbers, setNumbers] = useState<Record<string, string>>({});
  const reportsFor = north ? "onboarded" : "sample";
  const signals = useSignalNumbers(north);
  const mine = useSignalReports(reportsFor);
  const [draft, setDraft] = useState("");
  const dictation = useDictation(draft, setDraft, VOICE.checkIn);
  // Closed part way today: it picks up on the step she left, with what she had said.
  const [resumed] = useState(() => (record.partial?.day === day ? record.partial : undefined));
  const answers = useRef<Record<string, string>>({});
  const ratings = useRef<Record<string, Rating>>({ ...resumed?.ratings });
  const feedback = useRef<string | undefined>(resumed?.feedback);
  const win = useRef<string | undefined>(resumed?.win);
  // The furthest step asked, kept if she closes part way.
  const reached = useRef(resumed?.at ?? 0);
  const skippedTopics = useRef<string[]>([]);
  const nextId = useRef(0);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setScreen(anchor.current?.closest<HTMLElement>(".device__screen") ?? null);
  }, []);

  /** ExecEngine says something after a beat. */
  function advisor(lines: Line[], then?: () => void) {
    const land = () => {
      setMessages((all) => [
        ...all,
        ...lines.map((line) =>
          typeof line === "string"
            ? { id: nextId.current++, from: "advisor" as const, text: line }
            : "question" in line
              ? { id: nextId.current++, from: "advisor" as const, text: line.question.ask, question: line.question }
              : { id: nextId.current++, from: "advisor" as const, text: line.statement, statement: true }
        ),
      ]);
      setTyping(false);
      then?.();
    };
    if (reduced()) return land();
    setTyping(true);
    window.setTimeout(land, TYPING_MS);
  }

  const you = (text: string) => setMessages((all) => [...all, { id: nextId.current++, from: "you", text }]);

  /** What ExecEngine says to ask a step. */
  function linesFor(step: Step): Line[] {
    if (step.kind === "open") return [{ question: { ask: step.question.ask, example: step.question.example } }];
    if (step.kind === "confirm") return [{ question: COPY.before(step.question.topic, step.said) }];
    if (step.kind === "rate") return [{ question: { ask: step.ask } }];
    if (step.kind === "win") return [{ question: { ask: COPY.win.ask, example: COPY.win.example } }];
    if (step.kind === "signals") return [{ question: { ask: COPY.signals.ask } }];
    return [{ question: { ask: COPY.feedback } }];
  }

  function ask(list: Step[], i: number, before: Line[] = []) {
    if (i >= list.length) {
      const lines: Line[] = [...before, COPY.wrap];
      if (skippedTopics.current.length) lines.push(COPY.findLater(skippedTopics.current));
      lines.push(COPY.nextWeek);
      advisor(lines, () => setAt(list.length));
      return;
    }
    // The ratings start with a line of their own.
    reached.current = i;
    const intro = list[i].kind === "rate" && !["rate", "win", "signals"].includes(list[i - 1]?.kind ?? "") ? [COPY.ratingsIntro] : [];
    advisor([...before, ...intro, ...linesFor(list[i])], () => setAt(i));
  }

  // Opening: ExecEngine starts, and the drawer is shown on the next frame, so it rises in.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const anyKnown = steps.some((s) => s.kind === "confirm");
    const opening: Line[] = resumed ? [COPY.resume] : [...(first ? COPY.first : COPY.again), { statement }, anyKnown ? COPY.againThen : COPY.firstThen];
    ask(steps, resumed?.at ?? 0, opening);
    // Started once, when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setShown(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function leave(then: () => void) {
    setShown(false);
    window.setTimeout(then, reduced() ? 0 : 380);
  }
  // Closed before the end, what she has said is kept, and where she was.
  const finished = useRef(false);
  const close = () => {
    if (!finished.current) savePartial(day, reached.current, { answers: answers.current, ratings: ratings.current, feedback: feedback.current, win: win.current });
    leave(onClose);
  };
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  // Open, the drawer is modal: the page behind is inert, Escape closes it, Tab stays inside.
  useEffect(() => {
    if (!screen) return;
    screen.setAttribute("data-concierge", shown ? "open" : "closed");
    const content = screen.querySelector<HTMLElement>(".device__content");
    if (!shown) return;
    if (content) content.inert = true;
    screen.querySelector<HTMLElement>(".check-in-chat .chat-composer__field")?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      keepTabInside(event, screen?.querySelector<HTMLElement>(".check-in-chat .concierge-panel") ?? null);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (content) content.inert = false;
    };
  }, [screen, shown]);

  // Closed and gone, the screen forgets it was open.
  useEffect(() => () => screen?.removeAttribute("data-concierge"), [screen]);

  // The newest line comes into view, but never so far that the question scrolls off the top.
  useEffect(() => {
    const inner = body.current;
    const el = inner?.closest<HTMLElement>(".concierge-panel__body") ?? inner;
    if (!inner || !el) return;
    const bottom = el.scrollHeight - el.clientHeight;
    const asked = inner.querySelector<HTMLElement>(".concierge-thread > :last-child");
    const askedTop = asked ? asked.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 16 : bottom;
    el.scrollTo({ top: Math.max(0, Math.min(bottom, askedTop)), behavior: reduced() ? "auto" : "smooth" });
  }, [messages, typing, at]);

  const step = at >= 0 && at < steps.length ? steps[at] : undefined;
  const ended = at === steps.length && steps.length > 0;

  /** On to the next step, after ExecEngine's reply. */
  function next(reply: string) {
    const i = at;
    setAt(-1);
    setUpdating(false);
    setNumbersOpen(false);
    ask(steps, i + 1, [reply]);
  }

  function skip() {
    if (!step) return;
    you(COPY.skip);
    if (step.kind === "open" || step.kind === "confirm") {
      if (step.kind === "open") skippedTopics.current.push(step.question.topic);
    }
    next(COPY.skipped[at % COPY.skipped.length]);
  }

  /** A tap on one of the answers under the question. */
  function choose(label: string) {
    if (typing || !step) {
      if (ended && label === COPY.done) finish();
      return;
    }
    if (label === COPY.skip) return skip();
    if (step.kind === "confirm") {
      you(label);
      // Still aligned: the answer stays as it is.
      if (label === COPY.stillTrue) {
        return next(COPY.kept[at % COPY.kept.length]);
      }
      // Update it: she says what's changed in the box below.
      setAt(-1);
      advisor([COPY.whatChanged], () => {
        setUpdating(true);
        setAt(at);
      });
      return;
    }
    if (step.kind === "signals") {
      you(label);
      if (label === COPY.signals.no) return next(COPY.signals.noChange);
      // Some have moved: the fields open under ExecEngine's line.
      setAt(-1);
      advisor([COPY.signals.how], () => {
        setNumbersOpen(true);
        setAt(at);
        // Into the first field, so she can type straight away.
        window.setTimeout(() => document.querySelector<HTMLInputElement>(".check-in-chat__numbers input")?.focus(), 0);
      });
      return;
    }
    if (step.kind === "rate") {
      you(label);
      ratings.current[step.id] = label as Rating;
      const said = COPY.ratings.find((r) => r.id === step.id)!;
      return next(said.react[label as Rating]);
    }
  }

  /** Her own words, sent from the box. */
  function send(text: string) {
    const said = text.trim();
    if (!said || typing || !step) return;
    if (step.kind === "rate" || step.kind === "signals") return;
    you(said);
    if (step.kind === "feedback") {
      feedback.current = said;
      return next(COPY.thanksFeedback);
    }
    if (step.kind === "win") {
      win.current = said;
      return next(COPY.win.thanks);
    }
    answers.current[step.question.id] = said;
    if (step.kind === "confirm") return next(COPY.updated);
    return next(step.question.react?.(said) ?? COPY.kept[0]);
  }

  /** Her numbers, saved as Presence saves them: where she started stays, and what went up is said. */
  function saveNumbers() {
    const gains: { label: string; by: string; now: string }[] = [];
    let changed = 0;
    for (const sig of signals) {
      const typed = (numbers[sig.id] ?? "").replace(/[^\d]/g, "");
      if (!typed) continue;
      const now = Number(typed);
      if (now === sig.now) continue;
      if (sig.now !== null && now > sig.now) gains.push({ label: sig.label, by: (now - sig.now).toLocaleString("en-US"), now: now.toLocaleString("en-US") });
      saveSignalReport(reportsFor, sig.id, { now, start: mine[sig.id]?.start ?? (sig.now === null ? now : undefined) });
      changed++;
    }
    setNumbers({});
    // Saved with nothing new is the same as no change.
    you(changed ? COPY.signals.said : COPY.signals.no);
    if (!changed) next(COPY.signals.noChange);
    else next(gains.length ? `${SIGNAL_DATA_COPY.goodJob} ${SIGNAL_DATA_COPY.justGrew(gains)} ${COPY.signals.saved}` : COPY.signals.saved);
    // The form goes, so focus moves to the next question's answers once they are there.
    window.setTimeout(() => document.querySelector<HTMLElement>(".check-in-chat .north-agent__replies button")?.focus(), reduced() ? 50 : TYPING_MS + 100);
  }

  function finish() {
    finished.current = true;
    saveCheckIn(day, { answers: answers.current, ratings: ratings.current, feedback: feedback.current, win: win.current });
    close();
  }

  const replies = typing
    ? []
    : ended
      ? [{ label: COPY.done }]
      : !step
        ? []
        : step.kind === "rate"
          ? RATINGS.map((label) => ({ label }))
          : step.kind === "confirm" && !updating
            ? [{ label: COPY.stillTrue }, { label: COPY.update }]
            : step.kind === "signals" && !numbersOpen
              ? [{ label: COPY.signals.yes }, { label: COPY.signals.no }]
              : [];
  // Every question can be skipped: a text link under its answers, as in onboarding's Go deeper.
  const skippable = Boolean(!typing && !ended && step);
  // The box takes her words for an open question, an update, or anything else on her mind.
  const typeable = Boolean(step && (step.kind === "open" || step.kind === "win" || step.kind === "feedback" || (step.kind === "confirm" && updating)));

  return (
    <>
      <span ref={anchor} hidden />
      {screen && open
        ? createPortal(
            <div className={`concierge-host concierge-host--${mobile ? "mobile" : "card"} north-agent check-in-chat`}>
              <button type="button" className="concierge-host__scrim" tabIndex={-1} aria-hidden="true" onClick={close} />
              <div className="concierge-host__panel" inert={!shown}>
                <ConciergePanel
                  mode={mobile ? "sheet" : "card"}
                  label={COPY.label}
                  closeLabel={COPY.close}
                  onClose={close}
                  footer={
                    <ChatComposer
                      value={draft}
                      onChange={setDraft}
                      placeholder={COPY.placeholder}
                      holdSend={typing || !typeable}
                      voice={{ listening: dictation.listening, onToggle: dictation.toggle }}
                      micDisabled={typing || !typeable}
                      onSend={(value) => {
                        dictation.stop();
                        setDraft("");
                        send(value);
                      }}
                    />
                  }
                >
                  <div className="concierge-body" ref={body}>
                    <div className="concierge-thread" role="log" aria-label="Conversation">
                      {messages.map((m, i) => (
                        <ChatMessage key={m.id} from={m.from} lead={m.from === "advisor" && messages[i - 1]?.from !== "advisor"}>
                          {m.question ? (
                            <div className="north-agent__question">
                              {m.question.said ? (
                                <figure className="check-in-chat__said">
                                  <figcaption className="check-in-chat__said-topic">{m.question.topic}</figcaption>
                                  <blockquote>“{m.question.said}”</blockquote>
                                </figure>
                              ) : null}
                              <p className="north-agent__question-ask">{m.question.ask}</p>
                              {m.question.example ? (
                                <p className="north-agent__question-example">
                                  <strong>{COPY.exampleLabel}</strong> “{m.question.example}”
                                </p>
                              ) : null}
                            </div>
                          ) : m.statement ? (
                            <figure className="north-agent__statement">
                              <figcaption className="north-agent__statement-label">{COPY.statementLabel}</figcaption>
                              <blockquote>{m.text}</blockquote>
                            </figure>
                          ) : m.from === "advisor" ? (
                            <p>{m.text}</p>
                          ) : (
                            m.text
                          )}
                        </ChatMessage>
                      ))}
                      {typing ? <ChatMessage from="advisor" lead={messages[messages.length - 1]?.from !== "advisor"} typing /> : null}
                    </div>
                    {replies.length ? (
                      <div className="north-agent__replies" key={`replies-${at}-${updating}`}>
                        <QuickReplies label="Answers" replies={replies} onChoose={choose} />
                      </div>
                    ) : null}
                    {step?.kind === "signals" && numbersOpen && !typing ? (
                      <form
                        className="check-in-chat__numbers"
                        aria-label={COPY.signals.formLabel}
                        onSubmit={(event) => {
                          event.preventDefault();
                          saveNumbers();
                        }}
                      >
                        {signals.map((sig) => (
                          <Input
                            key={sig.id}
                            label={sig.label}
                            inputMode="numeric"
                            autoComplete="off"
                            hint={COPY.signals.now(sig.now)}
                            value={numbers[sig.id] ?? ""}
                            onChange={(event) => setNumbers((all) => ({ ...all, [sig.id]: event.target.value }))}
                          />
                        ))}
                        <Button type="submit" size="sm">
                          {COPY.signals.save}
                        </Button>
                      </form>
                    ) : null}
                    {skippable ? (
                      <div className="north-agent__pick-actions" key={`skip-${at}-${updating}-${numbersOpen}`}>
                        <button type="button" className="link north-agent__skip" onClick={() => choose(COPY.skip)}>
                          {COPY.skip}
                        </button>
                      </div>
                    ) : null}
                  </div>
                </ConciergePanel>
              </div>
            </div>,
            screen
          )
        : null}
    </>
  );
}
