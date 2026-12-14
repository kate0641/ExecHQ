"use client";

import type { ReactNode } from "react";
import { useSky } from "@/components/hub/SnapshotPicker/use-sky";
import { StepActions } from "@/components/onboarding/StepActions";
import { Wordmark } from "@/components/primitives/Wordmark";
import { keepAfterComma } from "@/components/primitives/keep-after-comma";
import { PinnedFoot } from "@/components/layout/PinnedFoot";

/** The progress line's name, read with its value ("Onboarding progress, 35%"). */
const PROGRESS_LABEL = "Onboarding progress";

export type SkyGlow = "bottom-right" | "top-right" | "bottom-left" | "top-left";

export interface GuidePageProps {
  /** Where the user is, in words: the part of onboarding, e.g. "About you". */
  part?: string;
  /** How far through onboarding she is, 0 to 1: a thin line at the top of
   *  the page, with no words. Left off the cover. */
  progress?: number;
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
  /** With a drawer: the question sits in its own panel of the sky Home shows at this hour (dawn, day, dusk,
   *  night), its glow in the panel's bottom-right corner. Onboarding and the Plan. */
  sky?: boolean;
  /** Which corner of the sky panel holds the glow; bottom right unless said. Onboarding moves it from question
   *  to question so the yellow heart isn't in the same place every time. */
  glow?: SkyGlow;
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
  progress,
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
  sky: skyPanel = false,
  glow,
  headFoot,
  className,
}: GuidePageProps) {
  const sky = useSky();
  const inSky = skyPanel && Boolean(drawer) && !cover;
  const percent = progress === undefined ? undefined : Math.round(Math.min(1, Math.max(0, progress)) * 100);
  const page = (
    <>
      {percent !== undefined && !cover ? (
        <progress className="guide__progress" aria-label={PROGRESS_LABEL} max={100} value={percent} />
      ) : null}
      {part && !cover ? (
        <div className="guide__top">
          <p className="guide__where">
            <span className="guide__part">{part}</span>
          </p>
          {file}
        </div>
      ) : null}

      <header className={["guide__head", inSky ? "guide__head--sky" : null].filter(Boolean).join(" ")} data-sky={inSky ? sky : undefined} data-glow={inSky ? glow : undefined}>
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

  const classes = ["guide", cover ? "guide--cover" : null, drawer ? "guide--drawer" : null, inSky ? "guide--sky" : null, className].filter(Boolean).join(" ");
  if (!drawer) return <div className={classes}>{page}</div>;
  return (
    <div className={classes}>
      <div className="guide__page">{page}</div>
      {drawer}
    </div>
  );
}

export default GuidePage;
