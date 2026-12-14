"use client";

import type { ReactNode } from "react";
import { StepActions } from "@/components/onboarding/StepActions";
import { Wordmark } from "@/components/primitives/Wordmark";
import { keepAfterComma } from "@/components/primitives/keep-after-comma";
import { PinnedFoot } from "@/components/layout/PinnedFoot";


export interface GuidePageProps {
  /** Where the user is, in words: the part of onboarding, e.g. "About you". */
  part?: string;
  /** What ExecEngine knows so far, carried on every page. */
  file?: ReactNode;
  /** The small line over the heading. Done gives it a tick: "Your plan: Step Up, saved". */
  kicker?: ReactNode;
  /** The ExecEngine logo above the title, in place of a kicker: the cover, where
   *  the brand is the first thing on the screen. */
  wordmark?: boolean;
  title: string;
  lede?: string;
  headingId?: string;
  children?: ReactNode;
  primaryLabel?: string;
  onPrimary?: () => void;
  primaryDisabled?: boolean;
  /** Something else at the foot, in place of the primary action: Back and
   *  Next, say. */
  foot?: ReactNode;
  /** The opening page: no progress, the title set large. */
  cover?: boolean;
  /** An AnswerDrawer, pinned under the page. The page scrolls above it. The
   *  heading, the lede and why the page is asking stay on the page, so the
   *  question and its reason are read together; the drawer holds only the
   *  answer. */
  drawer?: ReactNode;
  /** Something read after the page's own work is done, under its actions: the
   *  Plan's roadmap under the move, say. It scrolls with the page. */
  after?: ReactNode;
  /** Inside the top card, under the lede: the Positioning Statement's map. */
  headFoot?: ReactNode;
  /** On web: `wide` runs the dark header edge to edge with the words in a wide centred column,
   *  the title at display size. `split` is wide as two halves: the header down the left, the
   *  page's work and its action on the right. Phone and tablet keep the one column. */
  layout?: "wide" | "split";
  /** The page's work is one form: on web it keeps to the short content measure, centred, with
   *  its action the same width. */
  form?: boolean;
  className?: string;
}

/**
 * One page of the guided onboarding. It reads like an advisor's briefing
 * rather than a form: a thin line says how far through she is, and what
 * ExecEngine has learned travels with the user.
 *
 * With a drawer, the question stays on the page and the drawer holds only
 * the answer.
 */
export function GuidePage({
  part,
  file,
  kicker,
  wordmark = false,
  title,
  lede,
  headingId,
  children,
  primaryLabel,
  onPrimary,
  primaryDisabled,
  foot,
  cover = false,
  drawer,
  after,
  headFoot,
  layout,
  form = false,
  className,
}: GuidePageProps) {
  const page = (
    <>
      {part && !cover ? (
        <div className="guide__top">
          <p className="guide__where">
            <span className="guide__part">{part}</span>
          </p>
          {file}
        </div>
      ) : null}

      <header className="guide__head">
        {wordmark ? <Wordmark size="xl" tone={cover ? "light" : "dark"} className="guide__wordmark" /> : null}
        {kicker ? <p className="guide__kicker">{kicker}</p> : null}
        <h1 className="guide__title" id={headingId} tabIndex={-1}>
          {title}
        </h1>
        {lede ? <p className="guide__lede">{keepAfterComma(lede)}</p> : null}
        {headFoot ? <div className="guide__head-foot">{headFoot}</div> : null}
      </header>

      {children ? <div className="guide__body">{children}</div> : null}

      {foot || primaryLabel ? (
        // On the phone the main action pins to the foot (not on the cover or a page with a drawer).
        <PinnedFoot pin={cover || drawer ? "never" : "phone"} className="guide__actions">
          {foot ?? <StepActions primaryLabel={primaryLabel!} onPrimary={onPrimary} primaryDisabled={primaryDisabled} />}
        </PinnedFoot>
      ) : null}

      {after ? <div className="guide__after">{after}</div> : null}
    </>
  );

  const classes = [
    "guide",
    cover ? "guide--cover" : null,
    drawer ? "guide--drawer" : null,
    layout ? "guide--wide" : null,
    layout === "split" ? "guide--split" : null,
    form ? "guide--form" : null,
    className,
  ].filter(Boolean).join(" ");
  if (!drawer) return <div className={classes}>{page}</div>;
  return (
    <div className={classes}>
      <div className="guide__page">{page}</div>
      {drawer}
    </div>
  );
}

export default GuidePage;
