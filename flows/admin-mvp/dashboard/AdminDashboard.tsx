"use client";

import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CohortFigure } from "@/components/enterprise/CohortFigure";
import { CohortForm } from "@/components/enterprise/CohortForm";
import { InviteCode } from "@/components/enterprise/InviteCode";
import { Meter } from "@/components/enterprise/Meter";
import { WeeklyTrend } from "@/components/enterprise/WeeklyTrend";
import { ReadinessBars } from "@/components/enterprise/ReadinessBars";
import { DateRangePicker } from "@/components/enterprise/DateRangePicker";
import { DropdownMenu } from "@/components/form/DropdownMenu";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import {
  CAREER_COPY,
  MVP_DASHBOARD_COPY as M,
  MVP_DEFAULT_RANGE,
  WEEKLY_COPY,
  MVP_DIRECTION_COPY,
  MVP_POINTS,
  MVP_QUESTION_POINTS,
  MVP_SEEN_COPY,
  careerFor,
  mvpAnswerFor,
  mvpComparesWeeks,
  mvpProgramDay,
  mvpDirectionFor,
  mvpFigureFor,
  mvpSeenFor,
  mvpStillToJoin,
  mvpStoryFigures,
  mvpStoryFor,
  sentSplit,
  weeklyView,
  type MvpPointId,
  type MvpQuestionId,
} from "@/mock/admin-mvp";
import {
  C1_COPY,
  SPONSOR_PERSON,
  isAboveMinimum,
  periodWords,
  resolveRange,
  weeksIn,
  trendFor,
  type Cohort,
  type DateRange,
} from "@/mock/enterprise";
import { downloadCsv } from "../downloadCsv";
import { CohortConcierge } from "./CohortConcierge";
import { useCohort, useShownCohortId, type CohortControls } from "../useCohort";

const C = C1_COPY;

/** One band: the name, a line of what
 *  matters about the program and the dates the figures cover, with the
 *  opening beside them. The dates and the export sit on the page. */
function CohortHeader({
  cohort,
  window,
  updatedOn,
  lateFor,
  headingRef,
}: {
  cohort: Cohort;
  window: DateRange;
  /** The Monday of the update shown, and the Monday one is late for. */
  updatedOn?: string;
  lateFor?: string;
  headingRef?: React.Ref<HTMLHeadingElement>;
}) {
  const day = mvpProgramDay(cohort);
  const started = day > 0 && !cohort.fresh;
  // How many people first, then when it started.
  const meta = started
    ? [C.meta.people(cohort.joined), C.meta.started(cohort.startsOn), weeksIn(day)]
    : [C.meta.people(cohort.joined), C.meta.starts(cohort.startsOn)];

  const bandRef = useRef<HTMLElement>(null);
  useLongName(bandRef, cohort.name);

  /* A navy band across the page: when the figures
     are from as an eyebrow, the cohort's name large in yellow, and its line. */
  return (
    <header className="ent-header ent-band" ref={bandRef}>
      <div className="ent-band__inner">
        <div className="ent-header__title">
          <p className="t-eyebrow ent-header__asof">{updatedOn ? WEEKLY_COPY.updated(updatedOn) : C.asOf(cohort.asOf)}</p>
          <h1 className="ent-header__name" ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
            {cohort.name}
          </h1>
          <p className="ent-header__meta">
            {meta.map((part, i) => (
              <span key={part}>
                {i > 0 ? (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="u-visually-hidden">, </span>
                  </>
                ) : null}
                {part}
              </span>
            ))}
          </p>
          <p className="ent-header__meta ent-header__covers">{C.coversOnly(periodWords(window).covers)}</p>
          {/* This week's update is late: said in the header, beside when the figures are from. */}
          {lateFor && updatedOn ? (
            <p className="ent-header__late">
              <Icon name="warning" size={16} className="ent-header__late-icon" />
              <span>
                <b>{WEEKLY_COPY.lateLead}</b> {WEEKLY_COPY.lateRest(updatedOn)}
              </span>
            </p>
          ) : null}
        </div>
      </div>
    </header>
  );
}

/**
 * The name is set at the display size, 48; a name too long for one line at
 * 48 steps down to the title size, 36. It is always
 * measured at 48, so it never flips back and forth, and again whenever the
 * band's width changes.
 */
function useLongName(bandRef: React.RefObject<HTMLElement | null>, name: string) {
  useLayoutEffect(() => {
    const band = bandRef.current;
    const heading = band?.querySelector<HTMLElement>(".ent-header__name");
    if (!band || !heading) return;
    let width = -1;
    const check = () => {
      if (band.clientWidth === width) return;
      width = band.clientWidth;
      delete heading.dataset.long;
      const line = parseFloat(getComputedStyle(heading).lineHeight);
      if (heading.getBoundingClientRect().height > line * 1.5) heading.dataset.long = "true";
    };
    check();
    const watch = new ResizeObserver(check);
    watch.observe(band);
    return () => watch.disconnect();
  }, [bandRef, name]);
}

/** The counts in a stat's sentence stand out in semibold ink, so the figures it doesn't lead with are seen too. Spans of
 *  time ("30 days", "12 weeks") aren't counts and stay as the sentence is. */
function statWords(text: string) {
  return text.split(/(\d[\d,]*(?! days| weeks)(?=\D|$))/).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="ent-stats__count">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * The opening as four stats under the header: each sentence led by a short bar of its number against what
 * it's out of, and the number itself, the sentence kept whole as its
 * caption. "Active" has no "of", so its bar is drawn against everyone who
 * joined. The bar and number repeat the sentence, so screen readers hear
 * only the sentence.
 */
function OpeningStats({ cohort, window }: { cohort: Cohort; window: DateRange }) {
  const story = mvpStoryFor(cohort, window);
  const figures = mvpStoryFigures(cohort, window);
  if (!story || !figures) return null;
  return (
    <ul className="ent-stats">
      {story.map((sentence, i) => (
        <li key={i} className="ent-stats__item">
          <span className="ent-stats__bar" aria-hidden="true">
            <i style={{ inlineSize: `${Math.min(100, (figures[i].value / Math.max(1, figures[i].of ?? cohort.joined)) * 100)}%` }} />
          </span>
          <p className="ent-stats__figure" aria-hidden="true">
            <span className="ent-stats__value">{figures[i].value.toLocaleString("en-US")}</span>
            {figures[i].of !== undefined ? <span className="ent-stats__of">of {figures[i].of!.toLocaleString("en-US")}</span> : null}
          </p>
          <p className="ent-stats__words">{statWords(sentence.map((part) => (typeof part === "string" ? part : part.strong)).join(""))}</p>
        </li>
      ))}
    </ul>
  );
}

/** The dates and the export: on the page, first,
 *  over the stats and cards they change rather than in the header, at its
 *  right edge (2026-11-03). A late update is said on their left. */
function CohortTools({ cohort, window, onWindow }: { cohort: Cohort; window: DateRange; onWindow: (next: DateRange) => void }) {
  return (
    <div className="ent-header__tools ent-tools">
      <DateRangePicker cohort={cohort} value={window} onChange={onWindow} align="end" weekly />
      <DropdownMenu
        className="ent-export"
        label={C.exportMenu}
        icon="download"
        align="end"
        entries={[
          { type: "item", id: "pdf", label: C.exportPdf, onSelect: () => globalThis.print() },
          { type: "item", id: "csv", label: C.exportCsv, onSelect: () => downloadCsv(cohort, window) },
        ]}
      />
    </div>
  );
}

/** The order the cards come in: what they sent leads, because it is what an
 *  admin has to defend; using and joining sit side by side under it. */
const CARD_ORDER: MvpQuestionId[] = ["following", "using", "joined"];

/** Shares drawn as well as said: rings for pitches sent, for joining against
 *  the size expected, and for setting up. */
const METERS: Partial<Record<MvpPointId, "ring" | "bar">> = {
  // A ring, not a bar, so it doesn't read as time passing: sent, and the rest still in Upcoming.
  sent: "ring",
  joined: "ring",
  // A ring too, so Getting started's two figures read alike.
  positioning: "ring",
};

/** One question as a card: its heading and one-sentence answer, its figures
 *  each with its definition under it, and anything that belongs with it.
 *  No info icons: the definitions say what the popover
 *  did, the footer gives the sources and the rule, and a figure that counts
 *  since launch whatever the dates says so beside its number. */
function QuestionCard({
  cohort,
  question,
  window,
  children,
}: {
  cohort: Cohort;
  question: MvpQuestionId;
  window: DateRange;
  children?: React.ReactNode;
}) {
  const answer = mvpAnswerFor(cohort, question, window);
  const points = MVP_QUESTION_POINTS[question];
  const hero = question === "following";
  const split = hero ? sentSplit(cohort, window) : undefined;
  const figures = points.map((id, i) => {
    const shown = mvpFigureFor(cohort, id, window);
    const row = (hero && i > 0) || question === "using";
    // A row's definition says "since the program launched" itself, so its
    // detail stays short.
    const sinceLaunch = MVP_POINTS[id].sinceLaunch && shown.detail && !row && question !== "joined";
    const direction = mvpDirectionFor(cohort, id, window);
    return (
      <CohortFigure
        key={id}
        figure={sinceLaunch ? { ...shown, detail: C.sinceLaunch(shown.detail!) } : shown}
        size={i === 0 ? "lg" : "md"}
        direction={direction}
        directionLabel={direction ? MVP_DIRECTION_COPY[id]?.[direction] : undefined}
        meter={METERS[id]}
        // In the hero, the figures after the first are rows: the number on
        // the left, its words to the right.
        // Staying with it's two figures are rows too.
        className={row ? "ent-tile" : undefined}
        layout={row ? "row" : "stack"}
        brief={MVP_POINTS[id].brief}
      >
        {hero && i === 0 && split && shown.state !== "suppressed" ? (
          <ul className="ent-follow-key" aria-hidden="true">
            <li className="ent-follow-key__done">
              <b>{split.sent.toLocaleString("en-US")}</b> {M.sentKey.sent}
            </li>
            <li className="ent-follow-key__open">
              <b>{split.waiting.toLocaleString("en-US")}</b> {M.sentKey.waiting}
            </li>
          </ul>
        ) : null}
      </CohortFigure>
    );
  });
  const lead = (
    <div className="ent-card__lead">
      <h2 className="ent-card__heading" id={`q-${question}`}>
        {M.questions[question]}
      </h2>
      {/* Getting started's line repeated its figures; the chain says it. */}
      {answer && question !== "joined" ? <p className="ent-card__answer">{answer}</p> : null}
    </div>
  );
  // Getting started as the joining chain, once Set up can be shown
  //; below the minimum its rings stay, Set up locked.
  const chain = question === "joined" && mvpFigureFor(cohort, "positioning", window).state !== "suppressed";
  return (
    <section className={`ent-card ent-card--${question}`} aria-labelledby={`q-${question}`}>
      {hero ? (
        // The hero: the heading, its answer and
        // follow-through's ring on the left; the other three stacked on the
        // right.
        <div className="ent-following">
          <div className="ent-following__main">
            {lead}
            {figures[0]}
          </div>
          <div className="ent-following__more">{figures.slice(1)}</div>
        </div>
      ) : (
        <>
          {lead}
          {chain ? <JoiningChain cohort={cohort} /> : <div className="ent-card__figures">{figures}</div>}
        </>
      )}
      {children}
    </section>
  );
}

/**
 * Getting started as the joining chain: who was
 * expected, who joined, who finished setting up, side by side, then one bar
 * split into the three groups, all parts of the same expected number, with
 * its key, and the two definitions at the foot. Since launch, whatever the
 * dates.
 */
function JoiningChain({ cohort }: { cohort: Cohort }) {
  const { expectedSize: expected, joined, activated: setUp } = cohort;
  const pct = (part: number, whole: number) => (whole === 0 ? "0%" : `${Math.round((part / whole) * 100)}%`);
  const n = (value: number) => value.toLocaleString("en-US");
  const K = C1_COPY.chain;
  return (
    <div className="ent-chain">
      <ol className="ent-chain__steps">
        <li>
          <span className="ent-chain__value">{n(expected)}</span>
          <span className="ent-chain__name">{K.expected}</span>
          <span className="ent-chain__of">{K.sinceLaunch}</span>
        </li>
        <li>
          <span className="ent-chain__value">{n(joined)}</span>
          <span className="ent-chain__name">{K.joined}</span>
          <span className="ent-chain__of">{K.ofExpected(pct(joined, expected))}</span>
        </li>
        <li>
          <span className="ent-chain__value">{n(setUp)}</span>
          <span className="ent-chain__name">{M.chain.setUp}</span>
          <span className="ent-chain__of">{K.ofJoined(pct(setUp, joined))}</span>
        </li>
      </ol>
      <div className="ent-chain__bar" aria-hidden="true">
        <i className="ent-chain__part ent-chain__part--set-up" style={{ flex: setUp }} />
        <i className="ent-chain__part ent-chain__part--joined" style={{ flex: Math.max(0, joined - setUp) }} />
        <i className="ent-chain__part ent-chain__part--not-yet" style={{ flex: Math.max(0, expected - joined) }} />
      </div>
      <ul className="ent-chain__key" aria-hidden="true">
        <li className="ent-chain__key--set-up">{M.chain.keySetUp(setUp)}</li>
        <li className="ent-chain__key--joined">{M.chain.keyJoined(Math.max(0, joined - setUp))}</li>
        <li className="ent-chain__key--not-yet">{K.keyNotYet(Math.max(0, expected - joined))}</li>
      </ul>
      <div className="ent-chain__defs">
        <p>
          <b>{MVP_POINTS.joined.label}</b> · {K.joinedDef}
        </p>
        <p>
          <b>{MVP_POINTS.positioning.label}</b> · {M.chain.setUpDef}
        </p>
      </div>
    </div>
  );
}

/**
 * Showing up in the world: the Signal Picture's six signals, whose number went
 * up, as a card in the row. A ring for any signal, then the signals with at
 * least the minimum of people behind them; the rest are named together and
 * held back, since a public signal could otherwise be searched for and point
 * to one person.
 */
function SeenCard({ cohort, window }: { cohort: Cohort; window: DateRange }) {
  const seen = mvpSeenFor(cohort, window);
  const S = MVP_SEEN_COPY;
  return (
    <section className="ent-card ent-card--seen" aria-labelledby="q-seen">
      <div className="ent-card__lead">
        <h2 className="ent-card__heading" id="q-seen">
          {S.heading}
        </h2>
        {seen ? <p className="ent-card__answer">{S.answer(window)}</p> : null}
      </div>
      {seen ? (
        <>
          <div className="cohort-figure cohort-figure--md cohort-figure--ring ent-seen__any">
            <p className="cohort-figure__label">{S.ring}</p>
            <p className="cohort-figure__ringed">
              <Meter kind="ring" fraction={seen.any.fraction}>
                <span className="cohort-figure__value">{seen.any.value}</span>
              </Meter>
              <span className="cohort-figure__detail">{seen.any.detail}</span>
            </p>
            <p className="cohort-figure__brief">{S.brief}</p>
          </div>
          <ul className="ent-seen__channels" aria-label={S.listLabel}>
            {seen.shown.map((signal) => (
              <li key={signal.label}>
                <span>{signal.label}</span>
                <span className="ent-seen__count">
                  <strong>{signal.value}</strong> {signal.of}
                </span>
              </li>
            ))}
            {seen.hidden ? (
              <li className="ent-seen__hidden">
                <span>{seen.hidden}</span>
                <span className="ent-seen__count">
                  <Icon name="lock" size={16} />
                  {S.fewer}
                  <span className="u-visually-hidden">: {S.fewerLabel}</span>
                </span>
              </li>
            ) : null}
          </ul>
          <p className="ent-seen__note">{S.note}</p>
        </>
      ) : (
        <p className="ent-seen__locked">
          <Icon name="lock" size={16} />
          {S.hiddenAll}
        </p>
      )}
    </section>
  );
}

/**
 * How their career feels: the weekly check-in's "How are you feeling about
 * your career right now?", a card of its own under the opening, before the
 * measures. The same people's answers when they started and now, Bad to Good.
 * Hidden until the minimum have answered twice; not tied to the dates chosen.
 */
function CareerCard({ cohort }: { cohort: Cohort }) {
  const career = careerFor(cohort);
  if (!career) return null;
  const R = CAREER_COPY;
  return (
    <section className="ent-card ent-card--readiness" aria-labelledby="q-career">
      <div className="ent-readiness__top">
        <h2 className="ent-card__heading" id="q-career">
          {R.heading}
        </h2>
        {career.state === "shown" ? <p className="ent-readiness__answered">{R.answered(career.answered, cohort.activated)}</p> : null}
      </div>
      {career.state === "shown" ? (
        <>
          <ReadinessBars start={career.start!} now={career.now!} scale={R.scale} groupLabel={R.groupLabel} />
          <p className="ent-readiness__brief">{R.brief}</p>
        </>
      ) : (
        <p className="ent-seen__locked">
          <Icon name="lock" size={16} />
          {R.hidden}
        </p>
      )}
    </section>
  );
}

/** The dashboard: the story in order, the four measures as cards, and the
 *  page closing on who is still to join, with the cohort's code. */
function Dashboard({ controls, headingRef }: { controls: CohortControls; headingRef?: React.Ref<HTMLHeadingElement> }) {
  // The cohort as this Monday's update shows it, through the Sunday before.
  const view = useMemo(() => weeklyView(controls.cohort!), [controls.cohort]);
  const cohort = view.cohort;
  // The dates chosen: the last week covered, to start with.
  const [choice, setChoice] = useState<DateRange>(MVP_DEFAULT_RANGE);
  const window = resolveRange(choice, cohort);
  const above = isAboveMinimum(cohort, window);

  return (
    <>
      <CohortHeader cohort={cohort} window={window} updatedOn={view.updatedOn} lateFor={view.lateFor} headingRef={headingRef} />

      {/* Still filling changes how the whole page reads: a light blue band right under the header. */}
      {!above ? (
        <div className="ent-notices">
          <p className="ent-notice">
            <Icon name="lock" size={16} className="ent-notice__icon" />
            <span>
              <b>{C.building.heading}.</b> {C.building.body}
            </span>
          </p>
        </div>
      ) : null}

      {/* Follow-through's ring fades, as the page's other charts do
; its stroke points at this. */}
      <svg className="u-visually-hidden" aria-hidden="true" focusable="false">
        <defs>
          {/* The ring is drawn turned a quarter, so its start is this box's
              right edge: dark there, lighter as the arc goes round. */}
          <linearGradient id="ent-follow-done" x1={1} y1={0.4} x2={0.2} y2={1}>
            <stop offset={0} className="ent-follow-done__start" />
            <stop offset={1} className="ent-follow-done__end" />
          </linearGradient>
          <linearGradient id="ent-people-ring" x1={1} y1={0.4} x2={0.2} y2={1}>
            <stop offset={0} className="ent-people-ring__start" />
            <stop offset={1} className="ent-people-ring__end" />
          </linearGradient>
        </defs>
      </svg>

      <div className="ent-page">
        {/* The dates and Export first, over everything they change. */}
        <CohortTools cohort={cohort} window={window} onWindow={setChoice} />

        {/* The story in the order it happened, before the evidence, as four stats. */}
        <OpeningStats cohort={cohort} window={window} />

        <CareerCard cohort={cohort} />

        <div className="ent-board">
          {CARD_ORDER.map((question) => (
            <Fragment key={question}>
              {/* Being seen sits between using and joining. */}
              {question === "joined" ? <SeenCard cohort={cohort} window={window} /> : null}
              <QuestionCard cohort={cohort} question={question} window={window}>
                {/* Whether they are still using it is a trend, not a snapshot:
                    always since launch, whichever dates are chosen. */}
                {question === "using" ? (
                  <div className="ent-card__trend">
                    {/* No shading for the dates: this week's
                        hatching is the one mark, and every week is in navy. */}
                    <WeeklyTrend trend={trendFor(cohort)} height="fill" look="fade" today={cohort.asOf} />
                    <p className="cohort-figure__brief">{WEEKLY_COPY.trendBrief}</p>
                  </div>
                ) : null}
              </QuestionCard>
            </Fragment>
          ))}
        </div>

        {/* The page ends on who is still to come, with the code to bring them
            in: the end of the story, not part of a card. */}
        <section className="ent-close" aria-label={C.closeLabel}>
          <p className="ent-close__line">{mvpStillToJoin(cohort, window)}</p>
          <InviteCode
            layout="compact"
            hideJoined
            code={cohort.code}
            joined={cohort.joined}
            expectedSize={cohort.expectedSize}
            open={cohort.open}
            onRegenerate={controls.regenerate}
            onClose={controls.close}
            justRegenerated={controls.justRegenerated}
          />
        </section>

        <footer className="ent-page__foot">
          <p className="ent-page__privacy">
            <Icon name="shield" size={16} />
            {M.footer(mvpComparesWeeks(cohort, window), SPONSOR_PERSON.org)}
          </p>
        </footer>

        <CohortConcierge cohort={cohort} window={window} />
      </div>
    </>
  );
}

/** First visit: set the cohort up, then hand over its code. */
function Setup({ controls, onDone }: { controls: CohortControls; onDone: () => void }) {
  const { cohort } = controls;
  const readyRef = useRef<HTMLHeadingElement>(null);
  // The form leaves the page once the cohort is made: focus goes to what replaced it.
  const ready = Boolean(cohort);
  useEffect(() => {
    if (ready) readyRef.current?.focus();
  }, [ready]);

  if (cohort) {
    return (
      <div className="ent-page ent-page--narrow">
        <div className="ent-setup__lead">
          <h1 className="ent-header__name" ref={readyRef} tabIndex={-1}>
            {C.setup.readyHeading}
          </h1>
          <p>{C.setup.readyLead}</p>
        </div>
        <InviteCode
          code={cohort.code}
          joined={cohort.joined}
          expectedSize={cohort.expectedSize}
          open={cohort.open}
          onRegenerate={controls.regenerate}
          onClose={controls.close}
          justRegenerated={controls.justRegenerated}
        />
        <Button className="ent-setup__next" onClick={onDone}>
          {C.setup.toDashboard}
        </Button>
      </div>
    );
  }
  return (
    <div className="ent-page ent-page--narrow">
      <div className="ent-setup__lead">
        <h1 className="ent-header__name">{C.setup.heading}</h1>
        <p>{C.setup.lead}</p>
      </div>
      <CohortForm onCreate={controls.create} headingHidden />
    </div>
  );
}

function DashboardPage({ controls }: { controls: CohortControls }) {
  const { cohort, justCreated } = controls;
  const [leftSetup, setLeftSetup] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Until a cohort exists, and right after one is made, the page is the
  // setup. Leaving it lands on the dashboard's heading.
  const settingUp = !cohort || (justCreated && !leftSetup);
  useEffect(() => {
    if (leftSetup) headingRef.current?.focus();
  }, [leftSetup]);

  return (
    <div className="ent">
      {settingUp ? <Setup controls={controls} onDone={() => setLeftSetup(true)} /> : <Dashboard controls={controls} headingRef={headingRef} />}
    </div>
  );
}

function DashboardForCohort({ id }: { id: ReturnType<typeof useShownCohortId> }) {
  const controls = useCohort(id);
  return <DashboardPage controls={controls} />;
}

/**
 * Admin Dashboard MVP: the Admin Dashboard, Concept 1b, brought in line with
 * the ExecEngine MVP (`mock/admin-mvp.ts`). The archived original stays as it
 * was. Under the opening, How their career feels, from the weekly check-in.
 *
 * One page that tells the cohort's story: an
 * opening in the order it happened, then four cards, each a measure headed
 * by a statement, opened by one plain sentence and evidenced by its figures,
 * the first set large, each with its definition under it. It ends on who is
 * still to join, with the code. Putting it into practice leads, as the hero,
 * because it is what an admin defends to their leadership; Staying with it, Showing up in the world and Getting started
 * sit side by side under it, with the weekly trend in the first.
 * A sponsor with no cohort yet sees only the setup.
 */
export function AdminDashboard() {
  const id = useShownCohortId();
  return <DashboardForCohort key={id} id={id} />;
}

export default AdminDashboard;
