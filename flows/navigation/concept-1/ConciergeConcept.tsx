"use client";

import { keepTabInside } from "@/components/focus";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { QuickReplies } from "@/components/chat/QuickReplies";
import { ConciergePanel } from "@/components/navigation/ConciergePanel";
import { ConciergePill } from "@/components/navigation/ConciergePill";
import { IconRow } from "@/components/navigation/IconRow";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { EntryLink } from "@/components/homepage/EntryLink";
import {
  respond,
  suggestions,
  understand,
  type AdvisorTurn,
  type ConciergeAction,
  type ConciergeContext,
  type ConciergeEffect,
  type ConciergeReply,
  type Asked,
} from "@/lib/concierge";
import { nextFollowUp, fullDate } from "@/lib/loop";
import {
  currentSnapshot,
  getLoopState,
  loopActions,
  nextStepAfter,
  useLoop,
} from "@/lib/loop-store";
import { type NavDestination, realPathFor } from "@/lib/manifest";
import { useScopedHref } from "@/lib/link-scope";
import { playbookNow } from "@/lib/playbook-store";
import { doOffer, nextAfterNow } from "@/lib/use-next-after";
import { usePlaybookLinks } from "@/lib/playbook-links";
import { useNewSignals } from "@/lib/new-signals";
import { useViewport } from "@/lib/viewport-context";
import { CONCIERGE_COPY as C } from "@/mock/concierge";
import { TOUR_COPY } from "@/mock/onboarding";
import { FirstVisitTour, type TourRect } from "@/components/navigation/FirstVisitTour";
import type { NavConceptProps } from "../types";

/**
 * Navigation Concept 1 — Concierge.
 *
 * The onboarding advisor on every signed-in page. One pill, "Ask or go",
 * floating above the foot of the screen on phone, tablet and web. On the phone
 * it opens a sheet that rises over the page. On tablet and web the pill grows
 * into a centred card over a soft scrim, so it opens from where it sits and
 * the page never moves.
 *
 * Type a destination and he takes you there. Type anything else and he
 * answers — scripted, from `lib/concierge.ts` — and what he does is real:
 * answering a follow-up, marking something used or taking up a next step
 * changes the Loop, so Home, the statuses and the dot all follow.
 */

const PANEL_ID = "concierge-panel";
const PILL_ID = "concierge-pill";
/** How long he takes to reply. Instant under reduced motion. */
const TYPING_MS = 650;
/** A beat between "Here's your plan." and actually going. */
const GO_MS = 350;

const ICONS: Record<string, IconName> = {
  homepage: "home",
  plan: "flag",
  signals: "trend-up",
  playbook: "pencil",
  "daily-briefing": "calendar",
  profile: "person",
};

/* -----------------------------------------------------------------------------
   The conversation, kept for the tab's life so it survives moving between
   pages. Shared by the pill in the header and the panel in the nav slot.
   -------------------------------------------------------------------------- */

type Message = { id: number; from: "you"; text: string } | { id: number; from: "advisor"; turn: AdvisorTurn };

interface ConciergeState {
  open: boolean;
  messages: Message[];
  typing: boolean;
  asked?: Asked;
}

let state: ConciergeState = { open: false, messages: [], typing: false };
let nextId = 1;
const listeners = new Set<() => void>();
function update(change: Partial<ConciergeState>) {
  state = { ...state, ...change };
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
const SERVER_STATE: ConciergeState = { open: false, messages: [], typing: false };
const useConcierge = () => useSyncExternalStore(subscribe, () => state, () => SERVER_STATE);

/**
 * Opens the chat on a question, from anywhere on the page: a step's "Why now?", say. The question
 * is queued and the panel's own conversation asks it once it is open, so it is answered the same
 * way as anything she types.
 */
let queued: { label: string; action: ConciergeAction } | null = null;
export function askConcierge(label: string, action: ConciergeAction): void {
  queued = { label, action };
  update({ open: true });
}

/** Whether focus should go back to the pill when the panel closes. */
let returnFocus = false;
function closePanel(focusPill = true) {
  returnFocus = focusPill;
  update({ open: false });
}

/** The Loop as it stands this moment, read fresh when he replies. */
function contextNow(destinations: NavDestination[], playbook?: string): ConciergeContext {
  const snapshot = currentSnapshot(getLoopState());
  return {
    snapshot,
    followUp: nextFollowUp(snapshot.records, snapshot.today),
    nextStep: snapshot.recommendations[0],
    destinations,
    nextStepAfter,
    nextAfter: (record, type) => nextAfterNow(record, type, snapshot.id, snapshot.today),
    playbook,
  };
}

function applyEffect(effect: ConciergeEffect | undefined, go: (href: string) => void) {
  if (!effect) return;
  switch (effect.kind) {
    case "go":
      go(effect.href);
      break;
    case "answer":
      loopActions.answer(effect.recordId, { type: effect.outcome, detail: effect.detail });
      break;
    case "mark-used":
      loopActions.markUsed(effect.recordId, { checkBackDays: effect.days });
      break;
    case "take-next":
      loopActions.takeNextStep(effect.recordId);
      break;
    case "set-aside":
      loopActions.setNextStepAside(effect.recordId);
      break;
    case "offer": {
      const snapshot = currentSnapshot(getLoopState());
      const record = snapshot.records.find((r) => r.id === effect.recordId);
      doOffer(effect.offer, record, playbookNow().drafts[effect.recordId], snapshot.id, snapshot.today);
      break;
    }
    case "note":
      loopActions.noteOutcome(effect.recordId, effect.detail);
      break;
  }
}

/* -----------------------------------------------------------------------------
   The pill
   -------------------------------------------------------------------------- */

function Pill({ destinations, currentFlow }: NavConceptProps) {
  const { open } = useConcierge();
  const loop = useLoop();
  const newSignals = useNewSignals();
  const here = destinations.find((d) => d.flowSlug === currentFlow);
  return (
    <ConciergePill
      id={PILL_ID}
      here={{ label: here?.label ?? "Home", icon: ICONS[currentFlow] ?? "home" }}
      ask={C.pillAsk}
      followUpDue={Boolean(loop.followUp)}
      newSignals={newSignals && currentFlow !== "signals"}
      expanded={open}
      controls={PANEL_ID}
      onClick={() => (open ? closePanel() : update({ open: true }))}
    />
  );
}

/* -----------------------------------------------------------------------------
   The panel
   -------------------------------------------------------------------------- */

/** The floating pill, and what it opens: a sheet on the phone, a card on
 *  tablet and web. Drawn on the device screen, over the page. */
export function ConciergeNav(props: NavConceptProps) {
  const { viewport } = useViewport();
  const concierge = useConcierge();
  const anchor = useRef<HTMLSpanElement>(null);
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  const mobile = viewport === "mobile";

  useEffect(() => {
    setScreen(anchor.current?.closest<HTMLElement>(".device__screen") ?? null);
  }, []);

  // Tell the screen what is showing, so the page can leave room for the
  // floating pill. Open, the sheet or card is modal: the page behind is inert
  // and Escape closes it.
  useEffect(() => {
    if (!screen) return;
    screen.setAttribute("data-concierge", concierge.open ? "open" : "closed");
    const content = screen.querySelector<HTMLElement>(".device__content");
    const modal = concierge.open;
    if (content) content.inert = modal;
    if (!concierge.open) {
      if (returnFocus) document.getElementById(PILL_ID)?.focus();
      returnFocus = false;
      return;
    }
    screen.querySelector<HTMLInputElement>(`#${PANEL_ID} .chat-composer__field`)?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
        return;
      }
      keepTabInside(event, document.getElementById(PANEL_ID));
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (content) content.inert = false;
    };
  }, [screen, concierge.open]);

  useEffect(() => {
    return () => {
      screen?.removeAttribute("data-concierge");
    };
  }, [screen]);

  return (
    <>
      <span ref={anchor} hidden />
      {screen
        ? createPortal(
            <div className={`concierge-host concierge-host--${mobile ? "mobile" : "card"}`}>
              <div className="concierge-host__pill" inert={concierge.open}>
                <Pill {...props} />
              </div>
              <button
                type="button"
                className="concierge-host__scrim"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => closePanel()}
              />
              <div className="concierge-host__panel" inert={!concierge.open}>
                <Conversation {...props} mode={mobile ? "sheet" : "card"} />
              </div>
              <Tour screen={screen} />
            </div>,
            screen
          )
        : null}
    </>
  );
}

/* -----------------------------------------------------------------------------
   The first-visit tour
   -------------------------------------------------------------------------- */

/** What each stop lights (one box around all of them), and its corners. */
const TOUR_STOPS: { selectors: string[]; radius: number; opens: boolean }[] = [
  { selectors: [`#${PILL_ID}`], radius: 26, opens: false },
  { selectors: [`#${PANEL_ID} .icon-row`], radius: 16, opens: true },
  // Chatting: the questions to tap and the field to type in, together.
  { selectors: [`#${PANEL_ID} [aria-labelledby="concierge-ask"]`, `#${PANEL_ID} .chat-composer`], radius: 16, opens: true },
];

/** Whether this visit should start the tour: onboarding's last button arrives
 *  with ?tour=1, and the hub's First-visit tour page always starts it. */
function tourAsked(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("tour") === "1" || realPathFor(window.location.pathname).startsWith("/first-visit-tour/");
}

/** Takes ?tour=1 off the address once the tour ends, so a reload shows Home as it is. */
function forgetTour() {
  const url = new URL(window.location.href);
  url.searchParams.delete("tour");
  window.history.replaceState(window.history.state, "", url.toString());
}

/**
 * Her first visit to Home, after onboarding (Kate, 2026-11-12): the pill, then
 * Go to, then chatting with ExecEngine, one lit at a time. The panel opens for
 * the second stop and stays open at the end, the cursor in its field, so she
 * can type straight away. Skipping closes it. In production it shows once per
 * account; in the prototype, whenever Home is opened with ?tour=1.
 */
function Tour({ screen }: { screen: HTMLElement }) {
  // Mounted only on the client, after the screen is found, so reading the
  // address here can't disagree with the server's render.
  const [step, setStep] = useState<number | null>(() => (tourAsked() ? 0 : null));
  const [rect, setRect] = useState<TourRect | null>(null);

  useEffect(() => {
    if (step === null) return;
    const stop = TOUR_STOPS[step];
    function measure() {
      const targets = stop.selectors.map((selector) => screen.querySelector<HTMLElement>(selector)).filter((el): el is HTMLElement => Boolean(el));
      if (!targets.length) return;
      const frame = screen.getBoundingClientRect();
      const boxes = targets.map((el) => el.getBoundingClientRect());
      const box = {
        top: Math.min(...boxes.map((b) => b.top)),
        left: Math.min(...boxes.map((b) => b.left)),
        width: Math.max(...boxes.map((b) => b.right)) - Math.min(...boxes.map((b) => b.left)),
        height: Math.max(...boxes.map((b) => b.bottom)) - Math.min(...boxes.map((b) => b.top)),
      };
      const next = { top: box.top - frame.top, left: box.left - frame.left, width: box.width, height: box.height, radius: stop.radius };
      // Only a real move re-renders.
      setRect((was) =>
        was && Math.abs(was.top - next.top) < 0.5 && Math.abs(was.left - next.left) < 0.5 && Math.abs(was.width - next.width) < 0.5 && Math.abs(was.height - next.height) < 0.5
          ? was
          : next
      );
    }
    // Measured every frame while the panel slides in, for up to two seconds,
    // then again whenever the window changes.
    let frame = 0;
    const until = performance.now() + 2000;
    function follow() {
      measure();
      if (performance.now() < until) frame = window.requestAnimationFrame(follow);
    }
    frame = window.requestAnimationFrame(follow);
    window.addEventListener("resize", measure);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
    };
  }, [step, screen]);

  if (step === null) return null;
  const copy = TOUR_COPY.steps[step];
  const last = step === TOUR_STOPS.length - 1;
  const frameHeight = screen.getBoundingClientRect().height;
  const placement = rect && rect.top + rect.height / 2 > frameHeight / 2 ? "above" : "below";

  function end(keepOpen: boolean) {
    setStep(null);
    setRect(null);
    forgetTour();
    if (keepOpen) screen.querySelector<HTMLInputElement>(`#${PANEL_ID} .chat-composer__field`)?.focus();
    else closePanel();
  }

  return (
    <FirstVisitTour
      rect={rect}
      placement={placement}
      counter={TOUR_COPY.counter(step + 1, TOUR_STOPS.length)}
      title={copy.title}
      body={copy.body}
      nextLabel={last ? TOUR_COPY.done : TOUR_COPY.next}
      skipLabel={TOUR_COPY.skip}
      label={TOUR_COPY.label}
      onSkip={() => end(false)}
      onNext={() => {
        if (last) return end(true);
        if (TOUR_STOPS[step + 1].opens) update({ open: true });
        setRect(null);
        setStep(step + 1);
      }}
    />
  );
}

function Conversation({ destinations, currentFlow, mode }: NavConceptProps & { mode: "sheet" | "card" }) {
  const router = useRouter();
  const scope = useScopedHref();
  const concierge = useConcierge();
  const loop = useLoop();
  const [draft, setDraft] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);
  const chatting = concierge.messages.length > 0;
  // On a Playbook page, the concept she is on: he offers to suggest a tool.
  const playbook = realPathFor(usePathname()).match(/^\/playbook\/(concept-\d+)/)?.[1];
  const ctx: ConciergeContext = {
    snapshot: loop,
    followUp: loop.followUp,
    nextStep: loop.nextStep,
    destinations,
    nextStepAfter,
    nextAfter: (record, type) => nextAfterNow(record, type, loop.id, loop.today),
    playbook,
  };

  // Keep the latest message in view. The panel's body is what scrolls.
  useEffect(() => {
    const scroller = bodyRef.current?.parentElement;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [concierge.messages.length, concierge.typing]);

  function go(href: string) {
    // The sheet or card makes way for the page he is taking you to.
    closePanel(false);
    router.push(scope(href));
  }

  /** How many of his last turns, in a row, were misses. */
  function recentMisses(): number {
    let count = 0;
    for (let i = state.messages.length - 1; i >= 0; i--) {
      const m = state.messages[i];
      if (m.from === "you") continue;
      if (!m.turn.miss) break;
      count++;
    }
    return count;
  }

  function send(text: string, chosen?: ConciergeAction) {
    if (state.typing) return;
    const action = chosen ?? understand(text, contextNow(destinations, playbook), state.asked, recentMisses());
    const you: Message = { id: nextId++, from: "you", text };
    // Going somewhere is said and done at once, with no typing pause.
    if (action.kind === "go" || action.kind === "start-tool") {
      const { turn, effect } = respond(action, contextNow(destinations, playbook));
      update({ messages: [...state.messages, you, { id: nextId++, from: "advisor", turn }], asked: undefined });
      setTimeout(() => applyEffect(effect, go), GO_MS);
      return;
    }
    update({ messages: [...state.messages, you], typing: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => {
      // Read the Loop now, not when the message was sent.
      const { turn, effect } = respond(action, contextNow(destinations, playbook));
      applyEffect(effect, go);
      update({
        messages: [...state.messages, { id: nextId++, from: "advisor", turn }],
        typing: false,
        asked: turn.asked,
      });
    }, reduce ? 0 : TYPING_MS);
  }

  function choose(reply: ConciergeReply) {
    send(reply.label, reply.action);
  }

  // A question asked from the page: put it to him once the panel is open.
  useEffect(() => {
    if (!concierge.open || !queued) return;
    const { label, action } = queued;
    queued = null;
    send(label, action);
    // send reads the live conversation, so it is not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [concierge.open]);

  // Typing a place offers to go straight there.
  const typed = draft.trim().toLowerCase().replace(/^(go to|open)\s+/, "");
  const goTo =
    typed.length > 1 ? destinations.find((d) => d.label.toLowerCase().startsWith(typed)) : undefined;

  const last = concierge.messages[concierge.messages.length - 1];
  const replies = !concierge.typing && last?.from === "advisor" ? last.turn.replies ?? [] : [];

  return (
    <ConciergePanel
      id={PANEL_ID}
      mode={mode}
      name={C.name}
      role={C.role}
      whoInHead={chatting}
      newLabel={C.newConversation}
      closeLabel={C.close}
      onNew={chatting ? () => update({ messages: [], asked: undefined }) : undefined}
      onClose={() => closePanel()}
      className={chatting ? "is-chatting" : undefined}
      // Talking, the way to the product's places sits above the advisor's head, then the chat.
      top={
        chatting ? (
          <nav aria-label={C.goTo}>
            <Places destinations={destinations} currentFlow={currentFlow} />
          </nav>
        ) : undefined
      }
      footer={
        <>
          {replies.length ? (
            <QuickReplies
              label="Answers"
              replies={replies.map((r) => ({ label: r.label }))}
              onChoose={(label) => {
                const reply = replies.find((r) => r.label === label);
                if (reply) choose(reply);
              }}
            />
          ) : null}
          {goTo ? (
            <button
              type="button"
              className="concierge-go"
              onClick={() => {
                setDraft("");
                send(draft.trim(), { kind: "go", flow: goTo.flowSlug });
              }}
            >
              <Icon name={ICONS[goTo.flowSlug] ?? "home"} size={20} />
              {C.goHint(goTo.label)}
              <Icon name="chevron" size={16} className="concierge-go__go" />
            </button>
          ) : null}
          <ChatComposer
            value={draft}
            onChange={setDraft}
            placeholder={C.placeholder}
            holdSend={concierge.typing}
            onSend={(value) => {
              setDraft("");
              send(value, goTo ? { kind: "go", flow: goTo.flowSlug } : undefined);
            }}
        />
        </>
      }
    >
      <div className="concierge-body" ref={bodyRef}>
        {chatting ? (
          <>
            <div className="concierge-thread" role="log" aria-label="Conversation">
              {concierge.messages.map((m, i) => {
                const prev = concierge.messages[i - 1];
                if (m.from === "you") return <ChatMessage key={m.id} from="you">{m.text}</ChatMessage>;
                return (
                  <ChatMessage key={m.id} from="advisor" lead={prev?.from !== "advisor"} card={Boolean(m.turn.card)}>
                    <Turn turn={m.turn} />
                  </ChatMessage>
                );
              })}
              {concierge.typing ? <ChatMessage from="advisor" lead typing /> : null}
            </div>
          </>
        ) : (
          <Start destinations={destinations} currentFlow={currentFlow} ctx={ctx} onAsk={choose} />
        )}
      </div>
    </ConciergePanel>
  );
}

function Turn({ turn }: { turn: AdvisorTurn }) {
  return (
    <>
      {turn.paragraphs.map((p, i) => (
        <p key={`p${i}`}>{p}</p>
      ))}
      {turn.list ? (
        <ol className="concierge-list">
          {turn.list.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      ) : null}
      {turn.after?.map((p, i) => (
        <p key={`a${i}`}>{p}</p>
      ))}
      {turn.card ? (
        <div className="concierge-card">
          <b>{turn.card.title}</b>
          <span>{turn.card.body}</span>
        </div>
      ) : null}
      {turn.afterCard?.map((p, i) => (
        <p key={`c${i}`}>{p}</p>
      ))}
    </>
  );
}

/** Before anything is asked: where to go, the draft in hand, then the advisor and what to ask. */
/** The product's places, with their icons, in one row however many there are. A dot says something waits. */
function Places({ destinations, currentFlow }: { destinations: NavDestination[]; currentFlow: string }) {
  const loop = useLoop();
  // The Playbook concept the reviewer last opened, so moving about never
  // swaps the concept under review.
  const playbookHref = usePlaybookLinks().playbook;
  const newSignals = useNewSignals();
  return (
    <IconRow
      items={destinations.map((d) => {
        const followUp = d.flowSlug === "homepage" && Boolean(loop.followUp);
        const signals = d.flowSlug === "signals" && newSignals && currentFlow !== "signals";
        return {
          id: d.flowSlug,
          href: d.flowSlug === "playbook" ? playbookHref : d.href,
          label: d.label,
          icon: ICONS[d.flowSlug] ?? "home",
          current: d.flowSlug === currentFlow,
          dot: followUp || signals,
          note: followUp ? ", a follow-up is waiting" : signals ? ", new in your Signal Picture" : undefined,
          onClick: () => closePanel(false),
        };
      })}
    />
  );
}

function Start({
  destinations,
  currentFlow,
  ctx,
  onAsk,
}: {
  destinations: NavDestination[];
  currentFlow: string;
  ctx: ConciergeContext;
  onAsk: (reply: ConciergeReply) => void;
}) {
  const loop = useLoop();
  const links = usePlaybookLinks();
  const resume = [...loop.records]
    .filter((r) => r.state === "drafted" || r.state === "in-progress")
    .sort((a, b) => (a.history.at(-1)!.on < b.history.at(-1)!.on ? 1 : -1))[0];
  const resumeLast = resume?.history.at(-1);
  return (
    <div className="concierge-start">
      <section aria-labelledby="concierge-goto">
        <h2 id="concierge-goto" className="u-visually-hidden">{C.goTo}</h2>
        <Places destinations={destinations} currentFlow={currentFlow} />
      </section>

      {resume && resumeLast ? (
        <EntryLink
          href={links.forRecord(resume.id)}
          icon="draft"
          eyebrow={C.resumeEyebrow}
          title={resume.title}
          detail={`${resumeLast.type === "drafted" ? "Drafted" : "Edited"} ${fullDate(resumeLast.on)}`}
          onClick={() => closePanel(false)}
        />
      ) : null}

      <section aria-labelledby="concierge-ask">
        <h2 id="concierge-ask" className="concierge-start__title concierge-start__title--lead">{C.askMe}</h2>
        <ul className="concierge-suggest">
          {suggestions(ctx).map((s) => (
            <li key={s.label}>
              <button type="button" className="concierge-suggest__item" onClick={() => onAsk(s)}>
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
