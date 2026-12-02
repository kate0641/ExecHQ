"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { keepTabInside } from "@/components/focus";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { QuickReplies } from "@/components/chat/QuickReplies";
import { ConciergePanel } from "@/components/navigation/ConciergePanel";
import { useViewport } from "@/lib/viewport-context";

/**
 * ExecEngine Lite: the advisor on one topic, in a drawer, the way the navigation's Ask or go opens
 * (a sheet on the phone, a card on tablet and web). It opens on what it wants to say about the
 * topic, offers questions to tap, and answers each; she can type her own. Go deeper on Today's
 * Insight opens it (Kate and Eric, 2 Dec: most sections should have a way to talk to the agent).
 */

export interface AgentTopicReply {
  /** What she taps, in her voice: "What does this mean for me?" */
  label: string;
  /** ExecEngine's answer, a line each. */
  answer: readonly string[];
}

export interface AgentTopic {
  /** The drawer's name: "ExecEngine: today's insight". */
  label: string;
  /** What it says first. */
  opening: readonly string[];
  replies: readonly AgentTopicReply[];
  /** Its answer to anything she types. */
  typed: readonly string[];
}

type Message = { id: number; from: "you" | "advisor"; text: string };

const TYPING_MS = 650;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function LiteAgent({ open, topic, onClose }: { open: boolean; topic: AgentTopic; onClose: () => void }) {
  const { viewport } = useViewport();
  const mobile = viewport === "mobile";
  const anchor = useRef<HTMLSpanElement>(null);
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  // Shown a frame after it opens, so it rises in; hidden before it closes, so it slides away.
  const [shown, setShown] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  // The questions she has asked; each is offered once.
  const [asked, setAsked] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const nextId = useRef(0);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setScreen(anchor.current?.closest<HTMLElement>(".device__screen") ?? null);
  }, []);

  /** ExecEngine says something after a beat. */
  function advisor(lines: readonly string[]) {
    const land = () => {
      setMessages((all) => [...all, ...lines.map((text) => ({ id: nextId.current++, from: "advisor" as const, text }))]);
      setTyping(false);
    };
    if (reduced()) return land();
    setTyping(true);
    window.setTimeout(land, TYPING_MS);
  }

  // What opened it, so focus goes back there when it closes.
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const frame = window.requestAnimationFrame(() => setShown(true));
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  function close() {
    setShown(false);
    window.setTimeout(() => {
      onClose();
      opener.current?.focus();
    }, reduced() ? 0 : 380);
  }
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  const started = useRef(false);
  useEffect(() => {
    if (!open || started.current) return;
    started.current = true;
    advisor(topic.opening);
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
    screen.querySelector<HTMLElement>(".lite-agent .chat-composer__field")?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      keepTabInside(event, screen?.querySelector<HTMLElement>(".lite-agent .concierge-panel") ?? null);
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

  function say(text: string) {
    if (!text.trim() || typing) return;
    setMessages((all) => [...all, { id: nextId.current++, from: "you", text: text.trim() }]);
    const reply = topic.replies.find((r) => r.label === text);
    if (reply) setAsked((all) => [...all, reply.label]);
    advisor(reply ? reply.answer : topic.typed);
  }

  const replies = typing ? [] : topic.replies.filter((r) => !asked.includes(r.label)).map((r) => ({ label: r.label }));

  return (
    <>
      <span ref={anchor} hidden />
      {screen && open
        ? createPortal(
            <div className={`concierge-host concierge-host--${mobile ? "mobile" : "card"} lite-agent`}>
              <button type="button" className="concierge-host__scrim" tabIndex={-1} aria-hidden="true" onClick={close} />
              <div className="concierge-host__panel" inert={!shown}>
                <ConciergePanel
                  mode={mobile ? "sheet" : "card"}
                  label={topic.label}
                  closeLabel="Close"
                  onClose={close}
                  footer={
                    <>
                      {replies.length ? <QuickReplies label="Questions" replies={replies} onChoose={say} /> : null}
                      <ChatComposer
                        value={draft}
                        onChange={setDraft}
                        placeholder="Ask ExecEngine"
                        holdSend={typing}
                        onSend={(value) => {
                          setDraft("");
                          say(value);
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
