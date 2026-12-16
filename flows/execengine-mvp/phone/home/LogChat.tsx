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
import { DONE_TAG, doneWhen, type DoneItem, type DoneKind } from "./home-days";
import { ActionCard } from "@/components/insights/ActionCard";
import { saveLog, useHome, type LogEntry } from "@/flows/execengine-mvp/store";
import { useAddToSignal } from "@/flows/execengine-mvp/add-to-signal";
import { Button } from "@/components/primitives/Button";

/**
 * Log what happened, from Completed on Home: a short chat about something she did.
 * A pitch: did it land, was there feedback. A LinkedIn post: how many replies or comments, and how
 * it was received. An event: one thing she took away, and something that inspired her. Then any
 * other notes. Every question can be skipped. What she says is kept with the piece, in her Library.
 */

/** One question: what ExecEngine asks, the answers she can tap, whether she can type, and its reply. */
interface Question {
  ask: string;
  options?: string[];
  type?: boolean;
  react: (said: string) => string;
}

const COPY = {
  label: "ExecEngine: log what happened",
  close: "Close",
  placeholder: "Answer in your words",
  skip: "Skip",
  done: "Done",
  opening: {
    pitch: "Let’s log how your pitch went. It shows what lands, so your next one is stronger.",
    post: "Log how your post did. It keeps track of what works and guides how future posts can improve.",
    event: "Let’s log the event while it’s fresh. What you took from it shapes your next moves.",
  } as Record<DoneKind, string>,
  /** A pitch she logged as still waiting, logged again when she hears back. */
  again: "Any news on your pitch? Let’s log what happened.",
  skipped: "That’s fine.",
  wrap: "Got it. All of this is logged with it in your Library.",
  /** An event she logs is one she went to: it counts in her Events attended. */
  wrapEvent: "Got it. It’s counted in your Events attended, and all of this is logged with it in your Library.",
};

const NOTES: Question = {
  ask: "Anything else to note about it? Type it below, or skip.",
  type: true,
  react: () => "Noted.",
};

const WAITING = "Not yet, still waiting";
const LANDED = "Yes, it landed";
const OUTCOMES = [LANDED, WAITING, "No, not this time"];

const QUESTIONS: Record<DoneKind, Question[]> = {
  pitch: [
    {
      ask: "Was the pitch successful?",
      options: OUTCOMES,
      react: (said) =>
        said.startsWith("Yes")
          ? "That’s a real win. It’s waiting on Home to add to your Signal Picture."
          : said.startsWith("Not yet")
            ? "If you haven’t heard in a week, a reminder to follow up will be in your Next Moves."
            : "It happens to everyone. Each no tells us something about the fit.",
    },
    {
      ask: "Was there any feedback? Type what they said, or tap below.",
      options: ["No feedback"],
      type: true,
      react: (said) => (said === "No feedback" ? "Understood." : "That’s useful. It’ll shape your next pitch."),
    },
    NOTES,
  ],
  post: [
    {
      ask: "How many replies or comments did it get?",
      options: ["None yet", "1 to 5", "6 to 20", "More than 20"],
      type: true,
      react: (said) => (/none/i.test(said) ? "Early posts often go quiet. Consistency is what builds it." : "Good. Your next ones will be measured against it."),
    },
    {
      ask: "How was it received?",
      options: ["Really well", "Mixed", "Quietly"],
      type: true,
      react: (said) =>
        /\b(well|better|great|good|strong|love|loved|positive)/i.test(said)
          ? "Then that’s a theme to come back to."
          : /\b(quiet|flat|mixed|poor|bad|nothing)/i.test(said)
            ? "Thanks. Next time’s moves will try something different."
            : "Thanks, that’s noted with it.",
    },
    NOTES,
  ],
  event: [
    {
      ask: "What was one thing you took away?",
      type: true,
      react: () => "That’s worth keeping. Your next moves will build on it.",
    },
    {
      ask: "And something that inspired you?",
      type: true,
      react: () => "Love that. It might be the seed of your next post.",
    },
    NOTES,
  ],
};

type Message = { id: number; from: "you" | "advisor"; text: string; question?: boolean };

const TYPING_MS = 650;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Mounted afresh each time it opens. */
/** A pitch whose latest outcome is still waiting: she can log it again when she hears back. */
export function stillWaiting(log?: LogEntry): boolean {
  return outcomeOf(log) === WAITING;
}

/** A pitch whose latest outcome is that it landed: a win to add. */
export function landed(log?: LogEntry): boolean {
  return outcomeOf(log) === LANDED;
}

const outcomeOf = (log?: LogEntry) => (log ? [...log.lines].reverse().find((l) => OUTCOMES.includes(l.said))?.said : undefined);

export function LogChat({ item, onClose }: { item: DoneItem; onClose: () => void }) {
  const { viewport } = useViewport();
  // The phone and the tablet share one layout: the sheet from the foot. The desktop gets the card.
  const mobile = viewport !== "web";
  const anchor = useRef<HTMLSpanElement>(null);
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  const questions = QUESTIONS[item.kind];
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  // The question being asked; questions.length is the end; -1 is ExecEngine talking.
  const [at, setAt] = useState(-1);
  const [draft, setDraft] = useState("");
  const dictation = useDictation(draft, setDraft, VOICE.log);
  // Logged before as still waiting: what she said then is kept, and this adds to it.
  const home = useHome();
  const day = home.day;
  const earlier = home.logs[item.id];
  const addToSignal = useAddToSignal();
  const again = stillWaiting(earlier);
  const lines = useRef<{ ask: string; said: string }[]>([]);
  const nextId = useRef(0);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setScreen(anchor.current?.closest<HTMLElement>(".device__screen") ?? null);
  }, []);

  function advisor(said: { text: string; question?: boolean }[], then?: () => void) {
    const land = () => {
      setMessages((all) => [...all, ...said.map((m) => ({ id: nextId.current++, from: "advisor" as const, ...m }))]);
      setTyping(false);
      then?.();
    };
    if (reduced()) return land();
    setTyping(true);
    window.setTimeout(land, TYPING_MS);
  }

  function ask(i: number, before: string[] = []) {
    const lead = before.map((text) => ({ text }));
    if (i >= questions.length) return advisor([...lead, { text: item.kind === "event" && !earlier ? COPY.wrapEvent : COPY.wrap }], () => setAt(questions.length));
    advisor([...lead, { text: questions[i].ask, question: true }], () => setAt(i));
  }

  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    ask(0, [again ? COPY.again : COPY.opening[item.kind]]);
    // Started once, when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setShown(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const close = () => {
    setShown(false);
    window.setTimeout(onClose, reduced() ? 0 : 380);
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
    screen.querySelector<HTMLElement>(".log-chat .chat-composer__field")?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      keepTabInside(event, screen?.querySelector<HTMLElement>(".log-chat .concierge-panel") ?? null);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (content) content.inert = false;
    };
  }, [screen, shown]);

  useEffect(() => () => screen?.removeAttribute("data-concierge"), [screen]);

  // The newest line comes into view.
  useEffect(() => {
    const el = body.current?.closest<HTMLElement>(".concierge-panel__body") ?? body.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: reduced() ? "auto" : "smooth" });
  }, [messages, typing, at]);

  const question = at >= 0 && at < questions.length ? questions[at] : undefined;
  const ended = at === questions.length;

  function answer(said: string) {
    if (!question || typing) return;
    setMessages((all) => [...all, { id: nextId.current++, from: "you", text: said }]);
    const i = at;
    setAt(-1);
    if (said === COPY.skip) return ask(i + 1, [COPY.skipped]);
    lines.current.push({ ask: question.ask, said });
    ask(i + 1, [question.react(said)]);
  }

  function finish() {
    saveLog(item.id, { title: item.title, kind: item.kind, lines: [...(again && earlier ? earlier.lines : []), ...lines.current], on: day });
    // The first log of an event counts it in her Events attended.
    if (item.kind === "event" && !earlier) addToSignal("events");
    close();
  }

  const replies = typing
    ? []
    : ended
      ? [{ label: COPY.done }]
      : question
        ? (question.options ?? []).map((label) => ({ label }))
        : [];
  const skippable = Boolean(!typing && !ended && question);

  return (
    <>
      <span ref={anchor} hidden />
      {screen
        ? createPortal(
            <div className={`concierge-host concierge-host--${mobile ? "mobile" : "card"} north-agent log-chat`}>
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
                      holdSend={typing || !question?.type}
                      voice={{ listening: dictation.listening, onToggle: dictation.toggle }}
                      micDisabled={typing || !question?.type}
                      onSend={(value) => {
                        dictation.stop();
                        setDraft("");
                        if (value.trim()) answer(value.trim());
                      }}
                    />
                  }
                >
                  <div className="concierge-body" ref={body}>
                    {/* The same compact card she tapped Log it on (16 Dec). */}
                    <ActionCard size="compact" className="log-chat__about" kind={DONE_TAG[item.kind].kind} label={DONE_TAG[item.kind].word} timeLeft={doneWhen(item.detail)} title={item.title} />
                    <div className="concierge-thread" role="log" aria-label="Conversation">
                      {messages.map((m, i) => (
                        <ChatMessage key={m.id} from={m.from} lead={m.from === "advisor" && messages[i - 1]?.from !== "advisor"}>
                          {m.question ? (
                            <p>{m.text}</p>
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
                      <div className="north-agent__replies" key={`replies-${at}`}>
                        <QuickReplies label="Answers" replies={replies} onChoose={(label) => (ended ? finish() : answer(label))} />
                      </div>
                    ) : null}
                    {skippable ? (
                      <div className="north-agent__pick-actions" key={`skip-${at}`}>
                        <Button variant="ghost" size="sm" className="north-agent__skip" onClick={() => answer(COPY.skip)}>
                          {COPY.skip}
                        </Button>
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
