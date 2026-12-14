import { Icon, type IconName } from "@/components/primitives/Icon";

export type DiscTone = "primary" | "secondary" | "tint";
/** lg: 64, with a 32 icon, for a moment that has the screen to itself (building her Positioning
 *  Statement). md: 40 (the nav's). sm: 32. Both carry a 20 icon, so a glyph that fills little of its
 *  box (the star) still fills the smaller disc. */
export type DiscSize = "lg" | "md" | "sm" | "xs";

export interface DiscProps {
  /** Primary: the dawn gradient, for a section of the app (the nav's tabs). Secondary: the day sky,
   *  for a kind of item, and for a count. Tint: flat light blue (the band's), a quiet mark that
   *  repeats down a list, as the Signal Picture's rows (14 Dec). */
  tone?: DiscTone;
  /** The icon inside. */
  icon?: IconName;
  /** Defaults to md on primary and sm on secondary. A primary disc is sm where room is short
   *  (Day 1's welcome). */
  size?: DiscSize;
  /** A number in place of the icon: a 24 disc with a 12 number, set after a heading as a note.
   *  Given a size too, the number is a figure: the disc at that size, the number in the figure type
   *  at 18 (Week in review's What you put out there). */
  count?: number;
  className?: string;
}

/**
 * The gradient circle. Primary (dawn, 40) marks a section of the app; secondary (day sky, 32) a kind
 * of item; the count (day sky, 24) how many, beside a heading. The circle is decoration: an icon is
 * hidden from screen readers (the words beside it name the thing), a count is read.
 */
export function Disc({ tone = "secondary", icon, count, size, className }: DiscProps) {
  const isCount = count !== undefined;
  const step = size ?? (tone === "primary" ? "md" : "sm");
  const isFigure = isCount && size !== undefined;
  const kind = isFigure ? `disc--${step} disc--figure` : isCount ? "disc--count" : `disc--${step}`;
  const classes = ["disc", `disc--${tone}`, kind, className].filter(Boolean).join(" ");
  return isCount ? (
    <span className={classes}>{count}</span>
  ) : (
    <span className={classes} aria-hidden="true">
      {icon ? <Icon name={icon} size={step === "lg" ? 32 : step === "xs" ? 14 : 20} /> : null}
    </span>
  );
}

export default Disc;
