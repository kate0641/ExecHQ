import Link from "next/link";
import type { ReactNode } from "react";
import {
  BaselineList,
  type BaselineRow,
} from "@/components/homepage/BaselineList";
import { Spark, type SparkProps } from "@/components/homepage/Spark";
import { Icon } from "@/components/primitives/Icon";

export interface SignalPictureProps {
  name: string;
  /** "Since 5 Oct": where the starting counts are taken from. */
  asOf?: string;
  rows?: readonly BaselineRow[];
  thenLabel?: string;
  nowLabel?: string;
  /** The one note of what has moved lately. Omitted when nothing has. */
  spark?: SparkProps;
  /** The one thing to try next, with the way to start it in the Playbook. */
  next?: {
    label: string;
    title: string;
    why: string;
    /** Where the button goes; or, without one, what it does (Presence, which opens a tab). */
    href?: string;
    onClick?: () => void;
    actionLabel: string;
    /** A control at the top right, beside the label (ExecEngine Lite's Dig deeper). */
    aside?: ReactNode;
  };
  /** The next step sits under the card, on its own, instead of inside it
   *  (Home, where the Signal Picture is a card). */
  nextOutside?: boolean;
  /** The way to the full Signal Picture page, as a text link under the rows. */
  detailHref?: string;
  detailLabel?: string;
  /** Under the rows, before the next move: a control of the page's own (Presence's Update your
   *  numbers). */
  footer?: ReactNode;
  /** Nothing entered yet: what stands in place of the rows, the form that asks
   *  where she is starting from. */
  empty?: ReactNode;
  headingId: string;
  className?: string;
}

/**
 * A short overview of what she has put out there: where she started beside
 * where she is now, one note of what has moved, and one thing to try next.
 * It is her own record, entered by hand, so nothing in it is a score or a
 * target.
 *
 * With nothing entered it asks where she is starting from.
 */
export function SignalPicture({
  name,
  asOf,
  rows = [],
  thenLabel,
  nowLabel,
  spark,
  next,
  detailHref,
  detailLabel,
  empty,
  footer,
  headingId,
  className,
  nextOutside,
}: SignalPictureProps) {
  const nextStep = next ? (
    <div className="account-card__try">
      {next.aside ? (
        <div className="account-card__try-top">
          <span className="account-card__try-label">{next.label}</span>
          {next.aside}
        </div>
      ) : (
        <span className="account-card__try-label">{next.label}</span>
      )}
      <b>{next.title}</b>
      <p>{next.why}</p>
      {next.href ? (
        <Link
          href={next.href}
          className="btn btn--secondary btn--md account-card__cta"
        >
          {next.actionLabel}
          <Icon name="chevron" size={16} />
        </Link>
      ) : (
        <button
          type="button"
          className="btn btn--secondary btn--md account-card__cta"
          onClick={next.onClick}
        >
          {next.actionLabel}
          <Icon name="chevron" size={16} />
        </button>
      )}
    </div>
  ) : null;

  return (
    <>
      <section
        className={["card", "account-card", "signal-picture", className]
          .filter(Boolean)
          .join(" ")}
        aria-labelledby={headingId}
      >
        <div className="account-card__top">
          <h2 className="account-card__name" id={headingId}>
            {name}
          </h2>
          {asOf && !empty ? (
            <span className="account-card__asof">{asOf}</span>
          ) : null}
        </div>
        {empty ? (
          empty
        ) : (
          <>
            {spark ? <Spark {...spark} /> : null}
            <BaselineList
              rows={rows}
              thenLabel={thenLabel}
              nowLabel={nowLabel}
            />
            {detailHref ? (
              <Link
                href={detailHref}
                className="link link--standalone signal-picture__links"
              >
                {detailLabel}
              </Link>
            ) : null}
            {footer}
            {next && !nextOutside ? nextStep : null}
          </>
        )}
      </section>
      {next && nextOutside && !empty ? nextStep : null}
    </>
  );
}

export default SignalPicture;
