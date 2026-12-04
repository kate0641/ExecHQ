"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/primitives/Button";
import { keepTabInside } from "@/components/focus";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { QuickReplies } from "@/components/chat/QuickReplies";
import { ConciergePanel } from "@/components/navigation/ConciergePanel";
import { Icon } from "@/components/primitives/Icon";
import { useViewport } from "@/lib/viewport-context";
import { FIRST_DIRECTIONS, MORE_DIRECTIONS } from "./directions";
import { useDictation } from "./shared/useDictation";

/** Show me the options: every direction the page offers, Show more's included. */
const ALL_DIRECTIONS = [...FIRST_DIRECTIONS, ...MORE_DIRECTIONS];

/**
 * ExecEngine Lite: I can't decide, go deeper. The advisor opens in a drawer, the
 * way the navigation's Ask or go does (a sheet on the phone, a card on tablet and web), and asks
 * Eric's questions one at a time. She answers in her own words or taps an answer. From what she
 * says it suggests a direction; Use this fills in her direction on the page and closes.
 *
 * The same drawer sharpens her north star once it is said (step 6): it asks what she
 * has not answered yet, shows her statement with her answers in it, and Use this keeps that.
 */

export interface AgentQuestion {
  id: string;
  ask: string;
  options: readonly string[];
  /** ExecEngine's reply to her answer, before the next question: what it hears, and why it matters. */
  react?: (answer: string) => string;
  /** How many she can pick; any number unless said. */
  max?: number;
  /** Erik Lite: an open question has no options. ExecEngine gives this example
   *  after asking, and she answers in her own words or skips. */
  example?: string;
}

export interface AgentResult {
  /** Finding a direction: the one suggested or picked. Sharpening: her statement with her answers in it. */
  direction: string;
  answers: Record<string, string[]>;
}

/** Finding a direction (I can't decide), or sharpening the statement she has (Go deeper). */
export type AgentMode = "direction" | "sharpen";

const COUNT = ["", "One question", "Two questions", "Three questions", "Four questions", "Five questions"];

/** A line of the conversation. A statement is her north star, shown as a card in the thread. */
/** Erik Lite: a question, with its example, is set apart in a bordered box. */
type Asked = { ask: string; example?: string };
type Message = { id: number; from: "you" | "advisor"; text: string; statement?: boolean; question?: Asked };
type Line = string | { statement: string } | { question: Asked };

const COPY = {
  label: { direction: "ExecEngine: find your direction", sharpen: "ExecEngine: sharpen your Positioning Statement" },
  close: "Close",
  opening: {
    direction: (n: number) => [
      "Not knowing yet is more common than you’d think at this point in a career. Let’s work it out together.",
      `${COUNT[n]}, and I’ll suggest a direction from what you tell me. Answer in your own words, or skip any of them.`,
    ],
    sharpen: (n: number) => [
      "Good start. A few details will make your Positioning Statement yours, not anyone’s.",
      `${COUNT[n]}. Pick what fits, or say it your way.`,
    ],
  },
  /** Every question can be skipped; ExecEngine lets it go lightly and moves on. */
  skip: "Skip",
  next: "Next",
  pickAny: "Pick all that fit",
  pickUpTo: (n: number) => `Pick up to ${["", "one", "two", "three", "four", "five"][n] ?? n}`,
  skipped: ["No problem. We can come back to it.", "That’s fine. Let’s keep going.", "Sure, we’ll leave that one.", "Fine by me."],
  /** Before the suggestion or the sharpened statement. */
  wrap: "Thanks. That gives me a clear picture.",
  placeholder: "Answer in your words",
  exampleLabel: "For example:",
  suggest: (direction: string) => `From what you’ve said, ExecEngine would point you here: “${direction}”.`,
  suggestAsk: "Want to use it as your direction? You can change it on the page.",
  sharpened: "Here’s your Positioning Statement, rewritten with that in mind:",
  statementLabel: "Your Positioning Statement",
  sharpenedAsk: "Use it? You can edit it after.",
  use: "Use this",
  other: "Show me the options",
  keep: "Keep it as it was",
  otherAsk: "Then pick the one that’s closest. You can edit it on the page after.",
};

/** Where her answer about success in 12 months points; anything else, the bigger role. */
const SUCCESS_POINTS: Record<string, string> = {
  "In the bigger role": "Take on a bigger leadership role",
  "Clearly next in line for it": "Take on a bigger leadership role",
  "Known beyond my own team": "Be seen as an executive",
  "Leading a major initiative": "Carry more weight where I am",
  "Moved to another part of the company": "Make a move within my company",
};

/** Erik Lite: her own words, read for where they point, first match wins. Every one is a
 *  direction on the page, so it reads like a tapped one. */
const WORDS_POINT: [RegExp, string][] = [
  [/\b(board|keynote|speak|speaker|conference|content|thought leader|engagement|audience|publish|known for)/i, "Become a thought leader"],
  [/\b(c-suite|ceo|coo|cfo|cmo|cto|chief|top table)\b/i, "Reach the C-suite within three years"],
  [/\b(visible|visibility|seen|presence|noticed|recogni[sz]ed)/i, "Be seen as an executive"],
  [/\b(move|transfer|another (team|function|part|division))/i, "Make a move within my company"],
  [/\b(promot|next (role|level|step)|step up|ready)/i, "Get ready for my next big role"],
  [/\b(influence|say in|weight|seat at)/i, "Carry more weight where I am"],
];

function suggestionFor(answers: Record<string, string[]>): string {
  const picked = SUCCESS_POINTS[answers.success?.[0] ?? ""];
  if (picked) return picked;
  const said = ["success", "obstacle", "growth", "impact"].flatMap((id) => answers[id] ?? []).join(" ");
  return WORDS_POINT.find(([words]) => words.test(said))?.[1] ?? "Take on a bigger leadership role";
}

/** A question as ExecEngine asks it: the question, then its example when it has one. */
const asked = (q: AgentQuestion): Line[] => [{ question: { ask: q.ask, example: q.example } }];

/** A line with **bold** in it: the name ExecEngine gives where she is. */
function withBold(text: string): ReactNode {
  return text.split(/\*\*(.+?)\*\*/).map((part, index) => (index % 2 ? <strong key={index}>{part}</strong> : part));
}

const TYPING_MS = 650;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function NorthStarAgent({
  open,
  mode = "direction",
  questions,
  sharpen,
  read,
  onClose,
  onUse,
}: {
  open: boolean;
  mode?: AgentMode;
  questions: readonly AgentQuestion[];
  /** Sharpening: her statement with these answers in it. */
  sharpen?: (answers: Record<string, string[]>) => string;
  /** ExecEngine's read on her answers, before its suggestion or her sharpened statement. */
  read?: (answers: Record<string, string[]>) => string[];
  onClose: () => void;
  onUse: (result: AgentResult) => void;
}) {
  const { viewport } = useViewport();
  const mobile = viewport === "mobile";
  const anchor = useRef<HTMLSpanElement>(null);
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  // Shown a frame after it opens, so it rises in; hidden before it closes, so it slides away.
  const [shown, setShown] = useState(false);

  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  // Which question is being asked; questions.length is the suggestion; -1 is "pick one"; -2 is
  // ExecEngine replying between questions.
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [draft, setDraft] = useState("");
  const dictation = useDictation(draft, setDraft);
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

  // Opening: shown on the next frame, so the drawer rises in.
  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => setShown(true));
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  /** Slides away, then tells the page. */
  function leave(then: () => void) {
    setShown(false);
    window.setTimeout(then, reduced() ? 0 : 380);
  }
  const close = () => leave(onClose);
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  const started = useRef(false);
  useEffect(() => {
    if (!open || started.current) return;
    started.current = true;
    advisor([...COPY.opening[mode](questions.length), ...asked(questions[0])]);
    // advisor is stable enough for a one-time start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Open, the drawer is modal: the page behind is inert, Escape closes it, Tab stays inside.
  useEffect(() => {
    if (!screen) return;
    screen.setAttribute("data-concierge", shown ? "open" : "closed");
    const content = screen.querySelector<HTMLElement>(".device__content");
    if (!shown) return;
    if (content) content.inert = true;
    screen.querySelector<HTMLElement>(".north-agent .chat-composer__field")?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      keepTabInside(event, screen?.querySelector<HTMLElement>(".north-agent .concierge-panel") ?? null);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (content) content.inert = false;
    };
  }, [screen, shown]);

  useEffect(() => {
    if (!open) screen?.removeAttribute("data-concierge");
  }, [open, screen]);

  // The newest line comes into view, answers and all, but never so far that the question she is
  // answering scrolls off the top. The panel's body is what scrolls, not the thread inside it.
  useEffect(() => {
    const inner = body.current;
    const el = inner?.closest<HTMLElement>(".concierge-panel__body") ?? inner;
    if (!inner || !el) return;
    const bottom = el.scrollHeight - el.clientHeight;
    const asked = inner.querySelector<HTMLElement>(".concierge-thread > :last-child");
    const askedTop = asked ? asked.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 16 : bottom;
    el.scrollTo({ top: Math.max(0, Math.min(bottom, askedTop)), behavior: reduced() ? "auto" : "smooth" });
  }, [messages, typing, at]);

  // The cards she has picked for the question being asked.
  const [picked, setPicked] = useState<string[]>([]);

  /** Her answer to a question: the cards she picked, or her own words. */
  function answerPicks(picks: string[], said: string) {
    if (typing || at < 0 || at >= questions.length) return;
    setMessages((all) => [...all, { id: nextId.current++, from: "you", text: said }]);
    setPicked([]);
    const q = questions[at];
    const skipped = picks.length === 0;
    const next = skipped ? answers : { ...answers, [q.id]: picks };
    setAnswers(next);
    // Between questions she's waiting on ExecEngine, so no answers show.
    setAt(-2);
    const following = at + 1;
    // ExecEngine answers what she said first, then, after a beat, moves on. With several picked,
    // it answers the first.
    const reaction = skipped ? COPY.skipped[at % COPY.skipped.length] : q.react?.(picks[0]);
    const then = () => {
      if (following < questions.length) advisor(asked(questions[following]), () => setAt(following));
      // ExecEngine's read on what she said, then a beat, then what it makes of it.
      else
        advisor(read ? read(next) : [COPY.wrap], () =>
          mode === "sharpen"
            ? advisor([COPY.sharpened, { statement: sharpen?.(next) ?? "" }, COPY.sharpenedAsk], () => setAt(questions.length))
            : advisor([COPY.suggest(suggestionFor(next)), COPY.suggestAsk], () => setAt(questions.length))
        );
    };
    if (reaction) advisor([reaction], then);
    else then();
  }

  function answer(text: string) {
    if (!text.trim() || typing || at === -2) return;
    if (at >= 0 && at < questions.length) return answerPicks([text.trim()], text.trim());
    setMessages((all) => [...all, { id: nextId.current++, from: "you", text }]);
    if (at === -1) {
      const prompt = ALL_DIRECTIONS.find((p) => p.label === text);
      leave(() => onUse({ direction: prompt?.text ?? text.trim(), answers }));
      return;
    }
    if (at === questions.length) {
      if (mode === "sharpen") {
        if (text === COPY.use) leave(() => onUse({ direction: sharpen?.(answers) ?? "", answers }));
        else leave(onClose);
        return;
      }
      if (text === COPY.use) leave(() => onUse({ direction: suggestionFor(answers), answers }));
      else advisor([COPY.otherAsk], () => setAt(-1));
      return;
    }
  }

  const replies =
    typing || at === -2
      ? []
      : at === -1
        ? ALL_DIRECTIONS.map((p) => ({ label: p.label }))
        : at === questions.length
          ? [{ label: COPY.use }, { label: mode === "sharpen" ? COPY.keep : COPY.other, quiet: true }]
          : [];
  // A question: her answers as cards she can pick several of, then Next, or Skip.
  const asking = !typing && at >= 0 && at < questions.length ? questions[at] : undefined;
  const full = Boolean(asking?.max && picked.length >= asking.max);

  return (
    <>
      <span ref={anchor} hidden />
      {screen && open
        ? createPortal(
            <div className={`concierge-host concierge-host--${mobile ? "mobile" : "card"} north-agent`}>
              <button type="button" className="concierge-host__scrim" tabIndex={-1} aria-hidden="true" onClick={close} />
              <div className="concierge-host__panel" inert={!shown}>
                <ConciergePanel
                  mode={mobile ? "sheet" : "card"}
                  label={COPY.label[mode]}
                  closeLabel={COPY.close}
                  onClose={close}
                  footer={
                    <>
                      <ChatComposer
                        value={draft}
                        onChange={setDraft}
                        placeholder={COPY.placeholder}
                        holdSend={typing}
                        voice={{ listening: dictation.listening, onToggle: dictation.toggle }}
                        micDisabled={typing}
                        onSend={(value) => {
                          dictation.stop();
                          setDraft("");
                          answer(value);
                        }}
                      />
                    </>
                  }
                >
                  <div className="concierge-body" ref={body}>
                    <div className="concierge-thread" role="log" aria-label="Conversation">
                      {messages.map((m, i) => (
                        <ChatMessage key={m.id} from={m.from} lead={m.from === "advisor" && messages[i - 1]?.from !== "advisor"}>
                          {m.question ? (
                            <div className="north-agent__question">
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
                            <p>{withBold(m.text)}</p>
                          ) : (
                            m.text
                          )}
                        </ChatMessage>
                      ))}
                      {typing ? <ChatMessage from="advisor" lead={messages[messages.length - 1]?.from !== "advisor"} typing /> : null}
                    </div>
                    {/* Her answers sit in the conversation, under the question, so the question stays in view. */}
                    {/* An open question: she answers in the box below, or skips. */}
                    {asking && !asking.options.length ? (
                      <div className="north-agent__pick-actions" key={`open-${at}`}>
                        <button type="button" className="choice-pill quick-replies__chip is-quiet" onClick={() => answerPicks([], COPY.skip)}>
                          {COPY.skip}
                        </button>
                      </div>
                    ) : null}
                    {asking && asking.options.length ? (
                      <fieldset className="north-agent__pick" key={`pick-${at}`}>
                        <legend className="north-agent__hint">{asking.max ? COPY.pickUpTo(asking.max) : COPY.pickAny}</legend>
                        <div className="north-agent__cards">
                          {asking.options.map((option) => {
                            const on = picked.includes(option);
                            return (
                              <button
                                key={option}
                                type="button"
                                className="north-agent__card"
                                aria-pressed={on}
                                disabled={!on && full}
                                onClick={() => setPicked((all) => (on ? all.filter((o) => o !== option) : [...all, option]))}
                              >
                                <span className="north-agent__card-text">{option}</span>
                                <span className="north-agent__card-check" aria-hidden="true">
                                  {on ? <Icon name="check" size={14} /> : null}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        <div className="north-agent__pick-actions">
                          <button type="button" className="choice-pill quick-replies__chip is-quiet" onClick={() => answerPicks([], COPY.skip)}>
                            {COPY.skip}
                          </button>
                          <Button
                            disabled={!picked.length}
                            onClick={() => answerPicks(picked, picked.join(", "))}
                          >
                            {COPY.next}
                          </Button>
                        </div>
                      </fieldset>
                    ) : null}
                    {replies.length ? (
                      <div className="north-agent__replies" key={`replies-${at}`}>
                        <QuickReplies label="Answers" replies={replies} onChoose={answer} />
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
