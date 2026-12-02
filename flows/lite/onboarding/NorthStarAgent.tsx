"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { keepTabInside } from "@/components/focus";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { QuickReplies } from "@/components/chat/QuickReplies";
import { ConciergePanel } from "@/components/navigation/ConciergePanel";
import { useViewport } from "@/lib/viewport-context";
import { DIRECTION_PROMPTS_C1 } from "@/mock/onboarding";

/**
 * ExecEngine Lite: I can't decide, go deeper (Kate, 2 Dec). The advisor opens in a drawer, the
 * way the navigation's Ask or go does (a sheet on the phone, a card on tablet and web), and asks
 * Eric's questions one at a time. She answers in her own words or taps an answer. From what she
 * says it suggests a direction; Use this fills in her direction on the page and closes.
 *
 * The same drawer sharpens her north star once it is said (step 6, Kate, 2 Dec): it asks what she
 * has not answered yet, shows her statement with her answers in it, and Use this keeps that.
 */

export interface AgentQuestion {
  id: string;
  ask: string;
  options: readonly string[];
}

export interface AgentResult {
  /** Finding a direction: the one suggested or picked. Sharpening: her statement with her answers in it. */
  direction: string;
  answers: Record<string, string[]>;
}

/** Finding a direction (I can't decide), or sharpening the statement she has (Go deeper). */
export type AgentMode = "direction" | "sharpen";

const COUNT = ["", "One question", "Two questions", "Three questions", "Four questions", "Five questions"];

type Message = { id: number; from: "you" | "advisor"; text: string };

const COPY = {
  label: { direction: "ExecEngine: find your direction", sharpen: "ExecEngine: sharpen your north star" },
  close: "Close",
  opening: {
    direction: (n: number) => [`Let’s work out where you want to go. ${COUNT[n]}, one at a time.`, "Answer in your own words, or tap one."],
    sharpen: (n: number) => [
      `Let’s make your north star sharper. ${COUNT[n]}, one at a time.`,
      "Answer in your own words, or tap one.",
    ],
  },
  placeholder: "Answer in your words",
  suggest: (direction: string) => `From what you’ve said, ExecEngine would point you here: “${direction}”.`,
  suggestAsk: "Want to use it as your direction? You can change it on the page.",
  sharpened: (statement: string) => `Here’s your north star with that in it: “${statement}”`,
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

function suggestionFor(answers: Record<string, string[]>): string {
  return SUCCESS_POINTS[answers.success?.[0] ?? ""] ?? "Take on a bigger leadership role";
}

const TYPING_MS = 650;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function NorthStarAgent({
  open,
  mode = "direction",
  questions,
  sharpen,
  onClose,
  onUse,
}: {
  open: boolean;
  mode?: AgentMode;
  questions: readonly AgentQuestion[];
  /** Sharpening: her statement with these answers in it. */
  sharpen?: (answers: Record<string, string[]>) => string;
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
  // Which question is being asked; questions.length is the suggestion; -1 is "pick one".
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [draft, setDraft] = useState("");
  const nextId = useRef(0);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setScreen(anchor.current?.closest<HTMLElement>(".device__screen") ?? null);
  }, []);

  /** ExecEngine says something after a beat. */
  function advisor(lines: string[], then?: () => void) {
    const land = () => {
      setMessages((all) => [...all, ...lines.map((text) => ({ id: nextId.current++, from: "advisor" as const, text }))]);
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
    advisor([...COPY.opening[mode](questions.length), questions[0].ask]);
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

  // The newest line comes into view.
  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced() ? "auto" : "smooth" });
  }, [messages, typing]);

  function answer(text: string) {
    if (!text.trim() || typing) return;
    setMessages((all) => [...all, { id: nextId.current++, from: "you", text }]);
    if (at === -1) {
      const prompt = DIRECTION_PROMPTS_C1.find((p) => p.label === text);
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
    const q = questions[at];
    const next = { ...answers, [q.id]: [text.trim()] };
    setAnswers(next);
    const following = at + 1;
    if (following < questions.length) advisor([questions[following].ask], () => setAt(following));
    else if (mode === "sharpen") advisor([COPY.sharpened(sharpen?.(next) ?? ""), COPY.sharpenedAsk], () => setAt(questions.length));
    else advisor([COPY.suggest(suggestionFor(next)), COPY.suggestAsk], () => setAt(questions.length));
  }

  const replies =
    typing
      ? []
      : at === -1
        ? DIRECTION_PROMPTS_C1.map((p) => ({ label: p.label }))
        : at === questions.length
          ? [{ label: COPY.use }, { label: mode === "sharpen" ? COPY.keep : COPY.other, quiet: true }]
          : questions[at].options.map((label) => ({ label }));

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
                      {replies.length ? (
                        <QuickReplies label="Answers" replies={replies} onChoose={answer} />
                      ) : null}
                      <ChatComposer
                        value={draft}
                        onChange={setDraft}
                        placeholder={COPY.placeholder}
                        holdSend={typing}
                        onSend={(value) => {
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
                          {m.from === "advisor" ? <p>{m.text}</p> : m.text}
                        </ChatMessage>
                      ))}
                      {typing ? <ChatMessage from="advisor" lead={messages[messages.length - 1]?.from !== "advisor"} typing /> : null}
                    </div>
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
