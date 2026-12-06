"use client";

import { useRef } from "react";
import { FigurePopover } from "@/components/enterprise/FigurePopover";
import { Meter } from "@/components/enterprise/Meter";
import { Badge } from "@/components/primitives/Badge";
import { Icon } from "@/components/primitives/Icon";
import { ENTERPRISE_COPY, directionText, type DataPointId, type Direction, type FigureView, type Period } from "@/mock/enterprise";

const C = ENTERPRISE_COPY;

export interface CohortFigureProps {
  /** A figure from `figureFor`, or one of the same shape from another page's own data
   *  (the Admin Dashboard MVP's), which then says its direction in `directionLabel`. */
  figure: Omit<FigureView, "id"> & { id: string };
  /** `lg` for the one figure a section leads with. */
  size?: "md" | "lg";
  /** Which way it moved since last week's update, when enough people are
   *  behind the change to say so (`directionFor`). */
  direction?: Direction;
  /** The direction in words, where the figure is not one of `figureFor`'s. */
  directionLabel?: string;
  /** Draws the share as a ring (the number in its middle) or a bar under the
   *  number. Only for figures that are a share, and never while hidden. */
  meter?: "ring" | "bar";
  /** `row`: the number in a column of its own on the
   *  left, and the label, what it is out of and its definition read to its
   *  right, as the hero's three on the right. */
  layout?: "stack" | "row";
  /** Opens how the figure is measured, from the info icon beside its name.
   *  Every figure has one, so a page always passes it; the catalogue may
   *  leave it off. */
  onExplain?: () => void;
  /** Whether its popover is open now. Pressing the icon again, Escape, the
   *  popover's close button or a press outside all call `onExplain` to shut
   *  it. */
  explaining?: boolean;
  /** The dates the page shows, for the popover's "Covers" line. */
  window?: Period;
  /** One sentence of what it counts, shown under it, so no one has to open
   *  the icon to read the number. The icon still opens the
   *  full definition and its source. */
  brief?: string;
  /** Anything said about the number before its definition: the hero's key
   *  to its ring. */
  children?: React.ReactNode;
  /** Catalogue only: shows a state a static page can't reach. */
  demo?: "hover" | "focus" | "active";
  className?: string;
}

/**
 * One cohort-level figure: what it is, the number, and what it is out of.
 *
 * It has three states, each designed with the same care. Shown. Filling in,
 * while the program is younger than the window, with the program's age
 * stated. Hidden, while too few participants are active, which names the
 * rule rather than apologising for it. Nothing here reads as a score: no
 * target and no colour carrying meaning. The one comparison is a direction
 * since last week, in words with an arrow, never a count.
 */
export function CohortFigure({ figure, size = "md", direction, directionLabel, meter, onExplain, explaining, window = "30d", brief, children, layout = "stack", demo, className }: CohortFigureProps) {
  const icon = useRef<HTMLButtonElement>(null);
  const drawn = meter && figure.state !== "suppressed" && figure.fraction !== undefined ? meter : undefined;
  const muted = figure.state === "filling";
  const classes = ["cohort-figure", `cohort-figure--${size}`, `cohort-figure--${figure.state}`, drawn ? `cohort-figure--${drawn}` : null, layout === "row" ? "cohort-figure--row" : null, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <div className="cohort-figure__label">
        {figure.label}
        {onExplain || demo ? (
          <button
            ref={icon}
            type="button"
            className={["cohort-figure__explain", demo ? `is-${demo}` : null].filter(Boolean).join(" ")}
            aria-expanded={explaining ?? false}
            aria-label={C.definition.measured(figure.label)}
            title={C.definition.open}
            onClick={onExplain}
          >
            <Icon name="info" size={16} />
          </button>
        ) : null}
        {explaining && onExplain ? <FigurePopover id={figure.id as DataPointId} window={window} onClose={onExplain} anchor={icon} /> : null}
      </div>

      {figure.state === "suppressed" ? (
        <p className="cohort-figure__hidden">
          <Icon name="lock" size={size === "lg" ? 20 : 16} />
          {C.hidden}
        </p>
      ) : drawn === "ring" ? (
        <p className="cohort-figure__ringed">
          <Meter kind="ring" fraction={figure.fraction!} muted={muted}>
            <span className="cohort-figure__value">{figure.value}</span>
          </Meter>
          {figure.detail ? <span className="cohort-figure__detail">{figure.detail}</span> : null}
        </p>
      ) : layout === "row" ? (
        <>
          <p className="cohort-figure__value">{figure.value}</p>
          {figure.detail ? <p className="cohort-figure__detail">{figure.detail}</p> : null}
        </>
      ) : (
        <p className="cohort-figure__value">
          {figure.value}
          {figure.detail ? <span className="cohort-figure__detail">{figure.detail}</span> : null}
        </p>
      )}
      {drawn === "bar" ? <Meter fraction={figure.fraction!} muted={muted} className="cohort-figure__bar" /> : null}

      {direction && figure.state !== "suppressed" ? (
        <p className="cohort-figure__direction">
          <Icon name={direction === "up" ? "arrow-up" : "arrow-down"} size={16} />
          {directionLabel ?? directionText(figure.id as DataPointId, direction)}
        </p>
      ) : null}

      {figure.state === "filling" ? (
        <Badge tone="neutral" className="cohort-figure__tag">
          {C.fillingTag}
        </Badge>
      ) : null}
      {figure.note ? <p className="cohort-figure__note">{figure.note}</p> : null}
      {children}
      {brief ? <p className="cohort-figure__brief">{brief}</p> : null}

    </div>
  );
}

export default CohortFigure;
