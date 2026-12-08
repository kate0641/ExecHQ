"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSky } from "@/components/hub/SnapshotPicker/use-sky";
import { DeadlineList } from "@/components/insights/DeadlineList";
import { FeedCard } from "@/components/insights/FeedCard";
import { InsightOfDay } from "@/components/homepage/InsightOfDay";
import { CardCarousel } from "@/components/layout/CardCarousel";
import { SidePanel } from "@/components/homepage/SidePanel";
import { GameplanWelcome } from "@/components/homepage/GameplanWelcome";
import { PageNote } from "@/components/layout/PageNote";
import { markWelcomeSeen, useWelcomeSeen } from "./welcome-seen";
import { Button } from "@/components/primitives/Button";
import { CloseButton } from "@/components/primitives/CloseButton";
import { Sheet } from "@/components/layout/Sheet";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { daysBetween } from "@/lib/loop";
import { useViewport } from "@/lib/viewport-context";
import { GAMEPLAN_WELCOME, INSIGHTS_COPY, PAGE_NOTE_COPY, OPPORTUNITIES, type Opportunity } from "@/mock/eric";
import { sectionHref } from "@/flows/execengine-mvp/sections";
import { CheckInChat } from "./CheckInChat";
import { useCheckIns } from "./check-in-store";
import { useAwaiting } from "./awaiting";
import { useDayBar } from "./day-bar";
import { dayDate, HOME_COPY as C, HOME_DAYS, type DoneItem, type DoneKind, type Move } from "./home-days";
import { notify, seeWin, setSubmitted, setWinDone, toggleDeadline, useHome } from "@/flows/execengine-mvp/store";
import { useNorthStar } from "@/flows/execengine-mvp/north-star";
import { noteWins, saveSignalReport, useSignalReports } from "@/flows/execengine-mvp/signal-reports";
import { useSignalNumbers } from "@/flows/execengine-mvp/desktop/signal-numbers";
import { InsightsFeed } from "@/flows/execengine-mvp/phone/insights/InsightsFeed";
import { PhonePresence } from "@/flows/execengine-mvp/phone/presence/PhonePresence";
import { Workshop } from "@/flows/execengine-mvp/phone/workshop/Workshop";
import { Library } from "@/flows/execengine-mvp/phone/library/Library";
import { Profile } from "@/flows/execengine-mvp/phone/profile/Profile";
import { LogChat } from "./LogChat";
import { WeekReview } from "./WeekReview";
import { OpportunityCard, OpportunityTakeover } from "./OpportunityCard";

/**
 * ExecEngine MVP's Home, Erik Lite's: mobile first, and where she lands after onboarding. A greeting,
 * the insight of the day, and Your Next Moves, four cards in a carousel she swipes through (two by two on the desktop). The
 * reviewer picks Day 1, 3, 7 or 20 from the bar at the top of the window. Picking Day 1 starts
 * her check-ins again, so Day 7 can be seen after a fresh Day 1.
 *
 * The other sections live on the same page under `?tab=`. On the desktop, Home sits in the
 * Main Hub's rail until it has a desktop layout of its own.
 */

const F = INSIGHTS_COPY.feed;
const DONE_ICON: Record<DoneKind, IconName> = { pitch: "send", post: "linkedin", event: "people" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const oppById = (id: string) => OPPORTUNITIES.find((o) => o.id === id);

export function HomeToday() {
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [details, setDetails] = useState<{ o: Opportunity; top: boolean } | null>(null);
  const [logging, setLogging] = useState<DoneItem | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const record = useCheckIns();
  const day = useDayBar();
  const today = HOME_DAYS[day];
  const date = dayDate(day);
  const awaiting = useAwaiting();
  const home = useHome();
  const addWin = useAddWin();
  // On the desktop: the moves two across, with Upcoming and Awaiting Feedback in a panel beside them.
  const desk = useViewport().viewport === "web";
  const sky = useSky();
  const homeRef = useSkyScroll(!desk);
  const deadlines = useMyDeadlines();
  const moveCards = today.moves.map((move, i) => (
    <MoveCard
      key={i}
      move={move}
      date={date}
      done={(move.kind === "check-in" && record.doneDays.includes(day)) || (move.kind === "win" && home.winsDone.includes(move.id))}
      onCheckIn={() => setCheckInOpen(true)}
      onAddWin={addWin}
      onReview={() => setReviewOpen(true)}
      onDetails={(o, top) => setDetails({ o, top })}
    />
  ));

  return (
    <div className={desk ? "ehome ehome--mvp ehome--desk" : "ehome ehome--mvp sky-home"} key={day} ref={homeRef}>
      <WinNote moves={today.moves} onAdd={addWin} />
      <header className={desk ? "ehome__head" : "ehome__head map-home__greeting"} data-sky={desk ? undefined : sky}>
        <h1 className="ehome__greeting">{today.greeting}</h1>
        <p className="ehome__on-tap">{today.note ?? C.onTap}</p>
      </header>

      <InsightOfDay
        {...today.insight}
        why={{ label: C.insightWhy, text: today.insight.fit }}
        headingId="ehome-insight"
        labels={{
          eyebrow: C.insightLabel,
          take: C.take[today.insight.medium],
          takeName: C.takeAll(C.takeName[today.insight.medium], today.insight.title, today.insight.length),
        }}
      />
      <Link className="link ehome__more ehome__insight-more" href={`${sectionHref("insights")}&show=read`}>
        {C.moreInsights}
        <Icon name="chevron" size={16} />
      </Link>

      {desk ? (
        <div className="ehome-desk-body">
          <section className="ehome__moves" aria-labelledby="ehome-moves">
            <h2 className="ehome__section-title" id="ehome-moves">
              {C.movesHeading}
            </h2>
            <ul className="ehome-desk-moves" aria-label={C.movesLabel}>
              {moveCards.map((card, i) => (
                <li key={i}>{card}</li>
              ))}
            </ul>
          </section>
          <SidePanel
            className="ehome-desk-side"
            sections={[
              {
                id: "ehome-upcoming",
                heading: C.upcoming,
                count: deadlines.length,
                children: <Deadlines date={date} desk />,
              },
              {
                id: "ehome-completed",
                heading: C.completed,
                count: awaiting.length,
                children: awaiting.length ? (
                  <ul className="ehome-done">
                    {awaiting.slice(0, 3).map((item) => (
                      <DoneRow key={item.id} item={item} onLog={setLogging} />
                    ))}
                  </ul>
                ) : (
                  <p className="ehome__empty">{C.completedEmpty}</p>
                ),
                footer: awaiting.length ? (
                  <Link className="link ehome__more ehome-done__all" href={`${sectionHref("library")}&show=awaiting`} aria-label={C.viewAllName(awaiting.length)}>
                    {C.viewAll}
                    <Icon name="chevron" size={16} />
                  </Link>
                ) : undefined,
              },
            ]}
          />
        </div>
      ) : (
        <>
          <section className="ehome__moves" aria-labelledby="ehome-moves">
            <h2 className="ehome__section-title" id="ehome-moves">
              {C.movesHeading}
            </h2>
            <CardCarousel label={C.movesLabel} items={moveCards.map((node, i) => ({ id: `${day}-${i}`, node }))} />
          </section>

          <section className="ehome__upcoming" aria-labelledby="ehome-upcoming">
            <h2 className="ehome__section-title" id="ehome-upcoming">
              {C.upcoming}
            </h2>
            <Deadlines date={date} desk={false} />
          </section>

          <section className="ehome__completed" aria-labelledby="ehome-completed">
            <h2 className="ehome__section-title" id="ehome-completed">
              {C.completed}
            </h2>
            {awaiting.length ? (
              <>
                <ul className="ehome-done">
                  {awaiting.slice(0, 3).map((item) => (
                    <DoneRow key={item.id} item={item} onLog={setLogging} />
                  ))}
                </ul>
                <Link className="link ehome__more ehome-done__all" href={`${sectionHref("library")}&show=awaiting`} aria-label={C.viewAllName(awaiting.length)}>
                  {C.viewAll}
                  <Icon name="chevron" size={16} />
                </Link>
              </>
            ) : (
              <p className="ehome__empty">{C.completedEmpty}</p>
            )}
          </section>
        </>
      )}

      <OpportunityTakeover o={details?.o ?? null} top={details?.top} onClose={() => setDetails(null)} />

      <WeekReview open={reviewOpen} onClose={() => setReviewOpen(false)} />

      {checkInOpen ? <CheckInChat day={day} onClose={() => setCheckInOpen(false)} /> : null}
      {logging ? <LogChat item={logging} onClose={() => setLogging(null)} /> : null}

      <WelcomePopUp day={day} />
    </div>
  );
}

/** Home's sky on the phone and tablet: as she scrolls, the status bar's and the menu bar's slices
 *  of sky move with the page, so they stay one sky with the greeting, and hold once the sky's
 *  middle colour reaches them, about when the insight of the day does (as on the earlier Home). */
function useSkyScroll(on: boolean) {
  const homeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const home = homeRef.current;
    const screen = home?.closest<HTMLElement>(".device__display");
    const scroller = home?.closest<HTMLElement>(".device__content");
    if (!on || !home || !screen || !scroller) return;
    const update = () => {
      const insight = home.querySelector<HTMLElement>(".insight-card");
      const reach = Math.max(60, (insight?.getBoundingClientRect().top ?? 0) - scroller.getBoundingClientRect().top + scroller.scrollTop);
      screen.style.setProperty("--sky-scrolled", `${Math.min(reach, Math.max(0, scroller.scrollTop))}px`);
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", update);
      screen.style.removeProperty("--sky-scrolled");
    };
  }, [on]);
  return homeRef;
}

/** What ExecEngine is, over Home the first time she arrives, on Day 1. Get started, the cross or
 *  Escape closes it, and it stays closed. */
function WelcomePopUp({ day }: { day: number }) {
  const seen = useWelcomeSeen();
  return (
    <Sheet open={day === 1 && !seen} onClose={markWelcomeSeen} label={GAMEPLAN_WELCOME.heading} size="modal" className="welcome-pop">
      <CloseButton className="win-pop__close" label={GAMEPLAN_WELCOME.close} onClick={markWelcomeSeen} />
      <GameplanWelcome headingId="welcome-pop-heading" copy={GAMEPLAN_WELCOME} onStart={markWelcomeSeen} />
    </Sheet>
  );
}

type WinMove = Extract<Move, { kind: "win" }>;

/** Add the win: one more on the signal it counts towards, in her Signal Picture, with nothing
 *  for her to fill in. It then shows there, the win is done on Home, and the green bar says so. */
function useAddWin() {
  const saved = useNorthStar();
  const who = saved ? "onboarded" : "sample";
  const signals = useSignalNumbers(saved);
  const mine = useSignalReports(who);
  return (win: WinMove) => {
    const s = signals.find((x) => x.id === win.signal);
    if (s) saveSignalReport(who, s.id, { now: (s.now ?? 0) + 1, start: mine[s.id]?.start ?? (s.now === null ? 0 : undefined) });
    noteWins(who, win.reminder ? [win.id, win.reminder] : [win.id]);
    setWinDone(win.id);
    seeWin(win.id);
    notify("win");
  };
}

/** A win she hasn't answered, as a note that flies in at the foot of the screen. Add the win
 *  adds it to her Signal Picture and takes her there to see it; the X, or letting it go on its own,
 *  leaves it as a card in Your Next Moves. Either way the note doesn't come back. */
function WinNote({ moves, onAdd }: { moves: readonly Move[]; onAdd: (win: WinMove) => void }) {
  const home = useHome();
  const router = useRouter();
  const win = moves.find((m): m is WinMove => m.kind === "win" && !home.winsSeen.includes(m.id) && !home.winsDone.includes(m.id));
  if (!win) return null;
  return (
    <PageNote
      className="ehome__note"
      tone="win"
      icon={MOVE_LOOK.win.icon}
      title={win.title}
      body={win.body}
      action={{
        label: win.action,
        onClick: () => {
          onAdd(win);
          router.push(sectionHref("presence"));
        },
      }}
      dismissLabel={PAGE_NOTE_COPY.dismiss}
      onDismiss={() => seeWin(win.id)}
    />
  );
}

/** Upcoming: the pitches she saved that have a deadline, as a list of dates, soonest first. She
 *  marks one submitted when it's sent, or takes it off. Side by side on the desktop. */
function useMyDeadlines() {
  const home = useHome();
  return home.deadlines
    .map((d) => ({ ...d, o: oppById(d.id) }))
    .filter((d): d is { id: string; submitted: boolean; o: Opportunity } => !d.submitted && Boolean(d.o?.dueOn))
    .sort((a, b) => a.o.dueOn!.localeCompare(b.o.dueOn!));
}

function Deadlines({ date, desk }: { date: string; desk: boolean }) {
  // On the desktop's Home they sit in the side panel.
  const mine = useMyDeadlines();
  return (
    <div className="ehome-deadlines">
      <DeadlineList
        layout={desk ? "panel" : "column"}
        items={mine.map(({ id, o }) => {
          const due = new Date(`${o.dueOn}T00:00:00Z`);
          return { id, month: MONTHS[due.getUTCMonth()], day: due.getUTCDate(), name: o.name, what: o.deadline ?? "", left: C.daysLeft(daysBetween(date, o.dueOn!)) };
        })}
        onSubmitted={(id) => setSubmitted(id, true)}
        onRemove={toggleDeadline}
        labels={{ submitted: C.markSubmitted, submittedName: C.markSubmittedName, remove: C.remove, removeName: C.removeName, empty: C.deadlinesEmpty }}
      />
    </div>
  );
}

/** Awaiting Feedback: pitches she just marked submitted, newest first, then what came before. */
/** Something awaiting feedback: what it was, when, and Log what happened, or that it's logged.
 *  A pitch she just marked submitted can go back to Upcoming if it wasn't sent after all. */
function DoneRow({ item, onLog }: { item: DoneItem; onLog: (item: DoneItem) => void }) {
  const home = useHome();
  const logged = Boolean(home.logs[item.id]);
  const deadlineId = item.id.startsWith("submitted-") ? item.id.slice("submitted-".length) : null;
  return (
    <li className={`ehome-done__item${logged ? " is-logged" : ""}`}>
      <span className={`ehome-done__icon ehome-done__icon--${item.kind}`} aria-hidden="true">
        <Icon name={DONE_ICON[item.kind]} size={20} />
      </span>
      <div className="ehome-done__text">
        <p className="ehome-done__title">{item.title}</p>
        <p className="ehome-done__detail">{item.detail}</p>
        {logged ? (
          <p className="ehome-done__logged">
            <span className="north__file-check" aria-hidden="true">
              <Icon name="check" />
            </span>
            <Link className="link" href={`${sectionHref("library")}&show=logged`}>
              {C.logged}
            </Link>
          </p>
        ) : (
          <div className="ehome-deadline__actions">
            {deadlineId ? (
              <button type="button" className="link" onClick={() => setSubmitted(deadlineId, false)} aria-label={C.moveBackName(oppById(deadlineId)?.name ?? item.title)}>
                {C.moveBack}
              </button>
            ) : null}
            <Button variant="secondary" size="sm" aria-label={C.logItName(item.title)} aria-haspopup="dialog" onClick={() => onLog(item)}>
              {C.logIt}
            </Button>
          </div>
        )}
      </div>
    </li>
  );
}

const MOVE_LOOK: Record<"check-in" | "signals" | "review" | "deadline" | "win", { icon: IconName; tag: string }> = {
  "check-in": { icon: "message", tag: "Weekly check-in" },
  signals: { icon: "trend-up", tag: "Signal Picture" },
  review: { icon: "chart-bar", tag: "Week in review" },
  deadline: { icon: "clock", tag: "Deadline coming up" },
  win: { icon: "star", tag: "Momentum" },
};

function MoveCard({
  move,
  date,
  done,
  onCheckIn,
  onAddWin,
  onReview,
  onDetails,
}: {
  move: Move;
  date: string;
  done: boolean;
  onCheckIn: () => void;
  onAddWin: (win: WinMove) => void;
  onReview: () => void;
  onDetails: (o: Opportunity, top: boolean) => void;
}) {
  if (move.kind === "opportunity") {
    const top = /top move/i.test(move.eyebrow);
    return <OpportunityCard o={move.opportunity} top={top} onDetails={(o) => onDetails(o, top)} />;
  }
  const look = MOVE_LOOK[move.kind];
  return (
    <FeedCard
      className={`ehome-move ehome-move--${move.kind}${done ? " is-done" : ""}`}
      picture={{ icon: done ? "check" : look.icon, tone: move.kind, className: `ehome-move__image ehome-move__image--${move.kind}` }}
      tag={{ label: look.tag }}
      name={move.title}
      size="large"
      desc={move.body}
      actions={
        <>
          {move.kind === "deadline" && move.opportunity.dueOn ? (
            <span className="feed-card__left">
              <b>{F.left(daysBetween(date, move.opportunity.dueOn))}</b>
              {C.toPitch}
            </span>
          ) : null}
          {done ? (
            <>
              <p className="ehome-card__done">
                <span className="north__file-check" aria-hidden="true">
                  <Icon name="check" />
                </span>
                {move.kind === "win" ? C.winAdded : C.done}
              </p>
              {move.kind === "win" ? (
                <Link className="link" href={sectionHref("presence")}>
                  {C.seeWin}
                </Link>
              ) : (
                <button type="button" className="link" onClick={onCheckIn}>
                  {C.again}
                </button>
              )}
            </>
          ) : move.kind === "check-in" || move.kind === "review" ? (
            <Button variant="primary" onClick={move.kind === "review" ? onReview : onCheckIn} aria-haspopup="dialog">
              {move.action}
            </Button>
          ) : (
            <Link
              href={sectionHref(move.kind === "deadline" ? "advisor" : "presence")}
              className="btn btn--primary btn--md"
              onClick={move.kind === "win" ? () => onAddWin(move) : undefined}
            >
              {move.action}
            </Link>
          )}
        </>
      }
    />
  );
}

/** The section the address names, as the phone shows it. */
export function PhoneSections() {
  const params = useSearchParams();
  const tab = params.get("tab");
  // Keyed by the filter asked for, so a link to the feed filtered (or not) starts it fresh.
  if (tab === "insights") return <InsightsFeed key={params.get("show") ?? "all"} />;
  if (tab === "presence") return <PhonePresence />;
  if (tab === "advisor") return <Workshop key={`${params.get("target")}-${params.get("opp")}`} />;
  if (tab === "library") return <Library key={`${params.get("show")}-${params.get("open")}`} show={params.get("show")} open={params.get("open")} />;
  if (tab === "profile") return <Profile />;
  return <HomeToday />;
}

