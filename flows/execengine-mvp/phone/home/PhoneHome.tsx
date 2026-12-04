"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Badge } from "@/components/primitives/Badge";
import { Button } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { daysBetween } from "@/lib/loop";
import { useViewport } from "@/lib/viewport-context";
import { INSIGHTS_COPY, OPPORTUNITIES, type Opportunity } from "@/mock/eric";
import { sectionHref } from "@/flows/execengine-mvp/sections";
import { CheckInChat } from "./CheckInChat";
import { useCheckIns } from "./check-in-store";
import { useAwaiting } from "./awaiting";
import { useDayBar } from "./day-bar";
import { dayDate, HOME_COPY as C, HOME_DAYS, type DoneItem, type DoneKind, type Move } from "./home-days";
import { setSubmitted, toggleDeadline, useHome } from "@/flows/execengine-mvp/store";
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
 * the insight of the day, and Your Next Moves, three cards in a carousel she swipes through. The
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
  // On the desktop: the moves side by side, and Upcoming beside Awaiting Feedback.
  const desk = useViewport().viewport === "web";
  const moveCards = today.moves.map((move, i) => (
    <MoveCard
      key={i}
      move={move}
      date={date}
      done={move.kind === "check-in" && record.doneDays.includes(day)}
      onCheckIn={() => setCheckInOpen(true)}
      onReview={() => setReviewOpen(true)}
      onDetails={(o, top) => setDetails({ o, top })}
    />
  ));

  return (
    <div className={desk ? "ehome ehome--desk" : "ehome"} key={day}>
      <header className="ehome__head">
        <h1 className="ehome__greeting">{today.greeting}</h1>
        <p className="ehome__on-tap">{today.note ?? C.onTap}</p>
      </header>

      <section className="ehome__insight" aria-labelledby="ehome-insight">
        <h2 className="ehome__eyebrow" id="ehome-insight">
          <Icon name="lightbulb" size={16} />
          {C.insightLabel}
        </h2>
        <figure className="ehome__quote">
          <blockquote>“{today.insight.quote}”</blockquote>
          <figcaption>
            — {today.insight.title}, <cite>{today.insight.source}</cite>
          </figcaption>
        </figure>
        <div className="ehome__insight-links">
          <Link className="link" href={sectionHref("insights")} aria-label={C.readName(today.insight.title)}>
            {C.read}
          </Link>
          <Link className="link ehome__more" href={`${sectionHref("insights")}&show=read`}>
            {C.moreInsights}
            <Icon name="chevron" size={16} />
          </Link>
        </div>
      </section>

      <section className="ehome__moves" aria-labelledby="ehome-moves">
        <h2 className="ehome__section-title" id="ehome-moves">
          {C.movesHeading}
        </h2>
        {desk ? (
          <ul className="ehome-desk-moves" aria-label={C.movesLabel}>
            {moveCards.map((card, i) => (
              <li key={i}>{card}</li>
            ))}
          </ul>
        ) : (
          <Carousel label={C.movesLabel} cards={moveCards} />
        )}
      </section>

      <div className="ehome__after">
      <section className="ehome__upcoming" aria-labelledby="ehome-upcoming">
        <h2 className="ehome__section-title" id="ehome-upcoming">
          {C.upcoming}
        </h2>
        <Deadlines date={date} />
      </section>

      <section className="ehome__completed" aria-labelledby="ehome-completed">
        <h2 className="ehome__section-title" id="ehome-completed">
          {C.completed}
        </h2>
        {awaiting.length ? (
          <>
            <p className="ehome__lead">{C.completedLead}</p>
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
      </div>

      <OpportunityTakeover o={details?.o ?? null} top={details?.top} onClose={() => setDetails(null)} />

      <WeekReview open={reviewOpen} onClose={() => setReviewOpen(false)} />

      {checkInOpen ? <CheckInChat day={day} onClose={() => setCheckInOpen(false)} /> : null}
      {logging ? <LogChat item={logging} onClose={() => setLogging(null)} /> : null}
    </div>
  );
}

/** My Deadlines: the pitches she saved that have a deadline, as a list of dates, soonest first.
 *  She marks one submitted when it's sent, or takes it off. */
function Deadlines({ date }: { date: string }) {
  const home = useHome();
  const mine = home.deadlines
    .map((d) => ({ ...d, o: oppById(d.id) }))
    .filter((d): d is { id: string; submitted: boolean; o: Opportunity } => !d.submitted && Boolean(d.o?.dueOn))
    .sort((a, b) => a.o.dueOn!.localeCompare(b.o.dueOn!));
  return (
    <div className="ehome-deadlines">
      <h3 className="ehome__sub-title">{C.deadlines}</h3>
      {mine.length ? (
        <ul className="ehome-deadlines__list">
          {mine.map(({ id, o }) => {
            const due = new Date(`${o.dueOn}T00:00:00Z`);
            return (
              <li key={id} className="ehome-deadline">
                <p className="ehome-deadline__date" aria-hidden="true">
                  <span>{MONTHS[due.getUTCMonth()]}</span>
                  <b>{due.getUTCDate()}</b>
                </p>
                <div className="ehome-deadline__text">
                  <p className="ehome-deadline__name">{o.name}</p>
                  <p className="ehome-deadline__what">{o.deadline}</p>
                  <p className="ehome-deadline__left">
                    <Icon name="clock" size={16} />
                    {C.daysLeft(daysBetween(date, o.dueOn!))}
                  </p>
                  <div className="ehome-deadline__actions">
                    <Button variant="secondary" size="sm" onClick={() => setSubmitted(id, true)} aria-label={C.markSubmittedName(o.name)}>
                      {C.markSubmitted}
                    </Button>
                    <button type="button" className="link ehome-deadline__remove" onClick={() => toggleDeadline(id)} aria-label={C.removeName(o.name)}>
                      {C.remove}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="ehome__empty">{C.deadlinesEmpty}</p>
      )}
    </div>
  );
}

/** Awaiting Feedback: pitches she just marked submitted, newest first, then what came before. */
/** Something awaiting feedback: what it was, when, and Log what happened, or that it's logged.
 *  A pitch she just marked submitted can go back to My Deadlines if it wasn't sent after all. */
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
            <Button variant="secondary" size="sm" aria-label={C.logItName(item.title)} aria-haspopup="dialog" onClick={() => onLog(item)}>
              {C.logIt}
            </Button>
            {deadlineId ? (
              <button type="button" className="link" onClick={() => setSubmitted(deadlineId, false)} aria-label={C.moveBackName(oppById(deadlineId)?.name ?? item.title)}>
                {C.moveBack}
              </button>
            ) : null}
          </div>
        )}
      </div>
    </li>
  );
}

/** Cards side by side, one in view, that she swipes through; the dots under them say where she is
 *  and take her to a card. */
function Carousel({ label, cards }: { label: string; cards: React.ReactNode[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const width = el.firstElementChild?.getBoundingClientRect().width ?? el.clientWidth;
      setCurrent(Math.round(el.scrollLeft / Math.max(1, width)));
    };
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, []);

  function go(i: number) {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: "smooth" });
  }

  return (
    <div className="ehome-carousel">
      <ul className="ehome-carousel__track" ref={track} aria-label={label}>
        {cards.map((card, i) => (
          <li key={i} className="ehome-carousel__item" aria-label={C.cardOf(i + 1, cards.length)} style={{ "--i": i } as CSSProperties}>
            {card}
          </li>
        ))}
      </ul>
      <div className="ehome-carousel__dots">
        {cards.map((_, i) => (
          <button
            key={i}
            type="button"
            className="ehome-carousel__dot"
            aria-current={i === current ? "true" : undefined}
            onClick={() => go(i)}
          >
            <span className="u-visually-hidden">{C.goTo(i + 1)}</span>
          </button>
        ))}
      </div>
    </div>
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
  onReview,
  onDetails,
}: {
  move: Move;
  date: string;
  done: boolean;
  onCheckIn: () => void;
  onReview: () => void;
  onDetails: (o: Opportunity, top: boolean) => void;
}) {
  if (move.kind === "opportunity") {
    const top = /top move/i.test(move.eyebrow);
    return <OpportunityCard o={move.opportunity} top={top} onDetails={(o) => onDetails(o, top)} />;
  }
  const look = MOVE_LOOK[move.kind];
  const time = "time" in move ? move.time : undefined;
  return (
    <article className={`feed-card ehome-move ehome-move--${move.kind}${done ? " is-done" : ""}`}>
      <div className="feed-card__media">
        <div className={`feed-card__image ehome-move__image ehome-move__image--${move.kind}`} aria-hidden="true">
          <Icon name={done ? "check" : look.icon} size={40} />
        </div>
        <p className="feed-card__tags">
          <Badge>{look.tag}</Badge>
        </p>
      </div>
      <div className="feed-card__body">
        <h3 className="feed-card__gets">{move.title}</h3>
        <p className="feed-card__desc">{move.body}</p>
        <div className="feed-card__actions">
          {done ? (
            <>
              <p className="ehome-card__done">
                <span className="north__file-check" aria-hidden="true">
                  <Icon name="check" />
                </span>
                {C.done}
              </p>
              <button type="button" className="link" onClick={onCheckIn}>
                {C.again}
              </button>
            </>
          ) : move.kind === "check-in" || move.kind === "review" ? (
            <Button variant="primary" onClick={move.kind === "review" ? onReview : onCheckIn} aria-haspopup="dialog">
              {move.action}
            </Button>
          ) : (
            <Link href={sectionHref(move.kind === "deadline" ? "advisor" : "presence")} className="btn btn--primary btn--md">
              {move.action}
            </Link>
          )}
          {time && !done ? (
            <span className="ehome-move__time">
              <Icon name="clock" size={16} />
              {time}
            </span>
          ) : null}
          {move.kind === "deadline" && move.opportunity.dueOn ? (
            <span className="feed-card__left">
              <b>{F.left(daysBetween(date, move.opportunity.dueOn))}</b>
              {C.toPitch}
            </span>
          ) : null}
        </div>
      </div>
    </article>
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

