"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ActionCard } from "@/components/insights/ActionCard";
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
import { GAMEPLAN_WELCOME, INSIGHTS_COPY, PAGE_NOTE_COPY, OPPORTUNITIES, type Opportunity } from "@/mock/desktop";
import { sectionHref, workshopHref } from "@/flows/execengine-mvp/sections";
import { CheckInChat } from "./CheckInChat";
import { useCheckIns } from "./check-in-store";
import { useAwaiting } from "./awaiting";
import { useDayBar } from "./day-bar";
import { dayDate, HOME_COPY as C, HOME_DAYS, type DoneItem, type DoneKind, type Move } from "./home-days";
import { notify, seeWin, setSubmitted, setWinDone, toggleDeadline, useHome } from "@/flows/execengine-mvp/store";
import { useNorthStar } from "@/flows/execengine-mvp/north-star";
import { noteWins } from "@/flows/execengine-mvp/signal-reports";
import { InsightsFeed } from "@/flows/execengine-mvp/phone/insights/InsightsFeed";
import { PhonePresence } from "@/flows/execengine-mvp/phone/presence/PhonePresence";
import { Workshop } from "@/flows/execengine-mvp/phone/workshop/Workshop";
import { Library } from "@/flows/execengine-mvp/phone/library/Library";
import { MvpProfile } from "@/flows/execengine-mvp/profile/MvpProfile";
import { LogChat, stillWaiting } from "./LogChat";
import { WeekReview } from "./WeekReview";
import { reviewCard, reviewOn } from "./week-review";
import { useLogMoves } from "./log-moves";
import { useAddToSignal } from "@/flows/execengine-mvp/add-to-signal";
import { OpportunityCard, OpportunityTakeover } from "./OpportunityCard";
import { Disc } from "@/components/primitives/Disc";

/**
 * ExecEngine MVP's Home, from the Lite experiment: mobile first, and where she lands after onboarding. A greeting,
 * the insight of the day, and Your Next Moves, four cards in a carousel she swipes through (two by two on the desktop). The
 * reviewer picks Day 1, 3, 7 or 20 from the bar at the top of the window. Picking Day 1 starts
 * her check-ins again, so Day 7 can be seen after a fresh Day 1.
 *
 * The other sections live on the same page under `?tab=`. On the desktop, Home sits in the
 * Main Hub's rail until it has a desktop layout of its own.
 */

const F = INSIGHTS_COPY.feed;
const DONE_ICON: Record<DoneKind, IconName> = { pitch: "send", post: "linkedin", event: "people" };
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
  const deadlines = useMyDeadlines();
  // What her logs add (a win to add, a follow-up) comes after the check-in, before the rest.
  const logMoves = useLogMoves();
  const lead = today.moves.filter((m) => m.kind === "check-in").length;
  // A check-in she closed part way today picks up where she left.
  const resume = (m: Move): Move => (m.kind === "check-in" && record.partial?.day === day && !record.doneDays.includes(day) ? { ...m, action: C.continueCheckIn } : m);
  // Each week's review takes a card from the day it comes out until the next.
  const week = reviewOn(day);
  const review: Move[] = week ? [{ kind: "review", ...reviewCard(week) }] : [];
  const moves = [...today.moves.slice(0, lead).map(resume), ...logMoves, ...review, ...today.moves.slice(lead)];
  const moveCards = moves.map((move, i) => (
    <MoveCard
      key={move.kind === "win" || move.kind === "follow-up" ? move.id : i}
      move={move}
      date={date}
      done={(move.kind === "check-in" && record.doneDays.includes(day)) || (move.kind === "win" && home.winsDone.includes(move.id))}
      onCheckIn={() => setCheckInOpen(true)}
      onAddWin={addWin}
      onLog={setLogging}
      onReview={() => setReviewOpen(true)}
      onDetails={(o, top) => setDetails({ o, top })}
    />
  ));

  return (
    <div className={desk ? "ehome ehome--mvp ehome--desk ehome--glow" : "ehome ehome--mvp ehome--glow"} key={day}>
      {/* The win note, the greeting, the insight of the day and its link: one navy block on the
          phone and tablet. On the desktop (10 Dec) only the insight is navy, beside its Why it fits;
          the note and the greeting sit on the page. */}
      <div className="ehome__lead">
        <WinNote moves={moves} onAdd={addWin} />
        <header className="ehome__head">
          <h1 className="ehome__greeting">{today.greeting}</h1>
          <p className="ehome__on-tap">{today.note ?? C.onTap}</p>
        </header>

        <InsightOfDay
          {...today.insight}
          why={{ label: C.insightWhy, text: today.insight.fit }}
          headingId="ehome-insight"
          layout={desk ? "wide" : "stacked"}
          inset={!desk}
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
      </div>

      {desk ? (
        <div className="ehome-desk-body">
          <section className="ehome__moves" aria-labelledby="ehome-moves">
            <h2 className="ehome__section-title" id="ehome-moves">
              {C.movesHeading}
            </h2>
            <ul className="ehome-desk-moves list-gap--cards" aria-label={C.movesLabel}>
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
                  <ul className="ehome-done ehome-done--navy list-gap--cards">
                    {awaiting.slice(0, 3).map((item) => (
                      <DoneRow key={item.id} item={item} onLog={setLogging} tagged />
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
                <ul className="ehome-done ehome-done--navy list-gap--cards">
                  {awaiting.slice(0, 3).map((item) => (
                    <DoneRow key={item.id} item={item} onLog={setLogging} tagged />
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

      <WeekReview open={reviewOpen} onClose={() => setReviewOpen(false)} week={week?.review?.week} />

      {checkInOpen ? <CheckInChat day={day} onClose={() => setCheckInOpen(false)} /> : null}
      {logging ? <LogChat item={logging} onClose={() => setLogging(null)} /> : null}

      <WelcomePopUp day={day} />
    </div>
  );
}

/** What ExecEngine is, over Home the first time she arrives, on Day 1. Get started, the cross or
 *  Escape closes it, and it stays closed. */
function WelcomePopUp({ day }: { day: number }) {
  const seen = useWelcomeSeen();
  // Desktop: two columns. Tablet: the phone's one column, kept to a reading width.
  const viewport = useViewport().viewport;
  const fit = viewport === "web" ? " welcome-pop--wide" : viewport === "tablet" ? " welcome-pop--narrow" : "";
  return (
    <Sheet open={day === 1 && !seen} onClose={markWelcomeSeen} label={GAMEPLAN_WELCOME.heading} size="modal" className={`welcome-pop${fit}`}>
      <CloseButton className="win-pop__close" label={GAMEPLAN_WELCOME.close} onClick={markWelcomeSeen} />
      <GameplanWelcome headingId="welcome-pop-heading" copy={GAMEPLAN_WELCOME} onStart={markWelcomeSeen} layout={viewport === "web" ? "wide" : "stacked"} pinStart={viewport === "mobile"} />
    </Sheet>
  );
}

type WinMove = Extract<Move, { kind: "win" }>;

/** Add the win: one more on the signal it counts towards, in her Signal Picture, with nothing
 *  for her to fill in. It then shows there, the win is done on Home, and the green bar says so. */
function useAddWin() {
  const who = useNorthStar() ? "onboarded" : "sample";
  const addToSignal = useAddToSignal();
  return (win: WinMove) => {
    addToSignal(win.signal);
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
  const all = useMyDeadlines();
  // On the phone, the 3 soonest, as Awaiting Feedback shows 3; View all opens the rest in place,
  // since no other page lists them (8 Dec, the designer).
  const [open, setOpen] = useState(false);
  const capped = !desk && all.length > C.upcomingShown;
  const mine = capped && !open ? all.slice(0, C.upcomingShown) : all;
  return (
    <div className="ehome-deadlines">
      {mine.length ? (
        <ul className="ehome-upcoming list-gap--cards" aria-label={C.upcoming}>
          {mine.map(({ id, o }) => (
            <ActionCard
              key={id}
              as="li"
              size="compact"
              kind="pitch"
              timeLeft={C.daysLeft(daysBetween(date, o.dueOn!))}
              title={o.name}
              details={o.deadline ? [{ icon: "clock", label: F.facts.deadline, text: o.deadline, urgent: true }] : undefined}
              secondary={
                <button type="button" className="link" aria-label={C.removeName(o.name)} onClick={() => toggleDeadline(id)}>
                  {C.remove}
                </button>
              }
              action={{ label: C.markSubmitted, name: C.markSubmittedName(o.name), onClick: () => setSubmitted(id, true) }}
            />
          ))}
        </ul>
      ) : (
        <p className="ehome__empty">{C.deadlinesEmpty}</p>
      )}
      {capped ? (
        <button
          type="button"
          className="link ehome__more ehome-deadlines__all"
          aria-expanded={open}
          aria-label={open ? undefined : C.upcomingAllName(all.length)}
          onClick={() => setOpen(!open)}
        >
          {open ? C.upcomingFewer : C.viewAll}
          <Icon name="chevron" size={16} className={open ? "ehome-deadlines__fewer" : "ehome-deadlines__more"} />
        </button>
      ) : null}
    </div>
  );
}

/** Awaiting Feedback: pitches she just marked submitted, newest first, then what came before. */
/** Something awaiting feedback: what it was, when, and Log what happened, or that it's logged.
 *  A pitch she just marked submitted can go back to Upcoming if it wasn't sent after all. */
/** The card's own kind and word, for the label row: Upcoming's "• Pitch". */
/** "Pitch · sent Dec 20" → "Sent Dec 20": the label row already says Pitch. */
const when = (detail: string) => {
  const rest = detail.split(" · ").slice(1).join(" · ") || detail;
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};
const DONE_TAG: Record<DoneKind, { kind: "pitch" | "post" | "attend"; word: string }> = {
  pitch: { kind: "pitch", word: "Pitch" },
  post: { kind: "post", word: "Post" },
  event: { kind: "attend", word: "Event" },
};

/** Tagged (the desktop's side panel): no disc; the action card's label row (the kind's dot and
 *  word) over the title, and only the when under it, as the heading's disc names the section. */
function DoneRow({ item, onLog, tagged = false }: { item: DoneItem; onLog: (item: DoneItem) => void; tagged?: boolean }) {
  const home = useHome();
  // A pitch still waiting to hear back can be logged again.
  const logged = Boolean(home.logs[item.id]) && !stillWaiting(home.logs[item.id]);
  const deadlineId = item.id.startsWith("submitted-") ? item.id.slice("submitted-".length) : null;
  return (
    <li className={`ehome-done__item${logged ? " is-logged" : ""}${tagged ? ` action-card--kind-${DONE_TAG[item.kind].kind}` : ""}`}>
      {tagged ? null : (
        <Disc tone="secondary" icon={DONE_ICON[item.kind]} />
      )}
      <div className="ehome-done__text">
        {tagged ? (
          <div className="action-card__top">
            <span className="action-card__dot" aria-hidden="true" />
            <p className="action-card__label">
              <span className="action-card__type">{DONE_TAG[item.kind].word}</span>
            </p>
          </div>
        ) : null}
        <p className="ehome-done__title">{item.title}</p>
        <p className="ehome-done__detail">{tagged ? when(item.detail) : item.detail}</p>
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

const MOVE_LOOK: Record<"check-in" | "signals" | "review" | "deadline" | "win" | "follow-up", { icon: IconName; tag: string }> = {
  "check-in": { icon: "message", tag: "Weekly check-in" },
  signals: { icon: "trend-up", tag: "Signal Picture" },
  review: { icon: "chart-bar", tag: "Week in review" },
  deadline: { icon: "clock", tag: "Deadline coming up" },
  win: { icon: "star", tag: "Momentum" },
  "follow-up": { icon: "send", tag: "Follow up" },
};

function MoveCard({
  move,
  date,
  done,
  onCheckIn,
  onAddWin,
  onLog,
  onReview,
  onDetails,
}: {
  move: Move;
  date: string;
  done: boolean;
  onCheckIn: () => void;
  onAddWin: (win: WinMove) => void;
  onLog: (item: DoneItem) => void;
  onReview: () => void;
  onDetails: (o: Opportunity, top: boolean) => void;
}) {
  const home = useHome();
  if (move.kind === "opportunity") {
    const top = /top move/i.test(move.eyebrow);
    return <OpportunityCard o={move.opportunity} top={top} onDetails={(o) => onDetails(o, top)} />;
  }
  const look = MOVE_LOOK[move.kind];
  const timeLeft = move.kind === "deadline" && move.opportunity.dueOn ? C.daysLeft(daysBetween(date, move.opportunity.dueOn)) : undefined;
  const doneNote = done ? (
    <>
      <span className="north__file-check" aria-hidden="true">
        <Icon name="check" />
      </span>
      {move.kind === "win" ? C.winAdded : C.done}
    </>
  ) : undefined;
  const doneLink = !done ? undefined : move.kind === "win" ? (
    <Link className="link" href={sectionHref("presence")}>
      {C.seeWin}
    </Link>
  ) : (
    <button type="button" className="link" onClick={onCheckIn}>
      {C.again}
    </button>
  );
  return (
    <ActionCard
      className={done ? "is-done" : undefined}
      size="large"
      kind={move.kind}
      label={look.tag}
      icon={done ? "check" : look.icon}
      timeLeft={timeLeft}
      title={move.title}
      body={move.body}
      status={doneNote}
      secondary={doneLink}
      action={
        done
          ? undefined
          : move.kind === "follow-up"
            ? { label: move.action, onClick: () => onLog(move.item), hasPopup: true }
            : move.kind === "check-in" || move.kind === "review"
              ? { label: move.action, onClick: move.kind === "review" ? onReview : onCheckIn, hasPopup: true }
              : {
                  label: move.action,
                  // A deadline opens the draft she started for it, when there is one; else the Workshop set up for it.
                  href:
                    move.kind === "deadline"
                      ? workshopHref({ opp: move.opportunity.id, draft: home.drafts.find((d) => d.opp === move.opportunity.id)?.id, from: "home" })
                      : sectionHref("presence"),
                  onClick: move.kind === "win" ? () => onAddWin(move) : undefined,
                }
      }
    />
  );
}

/** Profile on the phone: the shared page, under the day bar. */
function PhoneProfile() {
  const router = useRouter();
  useDayBar();
  return <MvpProfile layout="phone" onPresence={() => router.push(sectionHref("presence"))} />;
}

/** The section the address names, as the phone shows it. */
export function PhoneSections() {
  const params = useSearchParams();
  const tab = params.get("tab");
  // Keyed by the filter asked for, so a link to the feed filtered (or not) starts it fresh.
  if (tab === "insights") return <InsightsFeed key={params.get("show") ?? "all"} />;
  if (tab === "presence") return <PhonePresence />;
  if (tab === "workshop") return <Workshop key={`${params.get("target")}-${params.get("opp")}-${params.get("draft")}`} />;
  if (tab === "library") return <Library key={`${params.get("show")}-${params.get("open")}`} show={params.get("show")} open={params.get("open")} />;
  if (tab === "profile") return <PhoneProfile />;
  return <HomeToday />;
}

