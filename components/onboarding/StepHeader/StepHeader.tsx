export interface StepHeaderProps {
  /** The question or statement this step is asking. Becomes the heading. */
  title: string;
  /** Small context line above the title, e.g. "Your direction". */
  eyebrow?: string;
  /** One supporting sentence. Anything longer belongs in the step body. */
  description?: string;
  /** Marks the heading as the focus target for a step change. The concept moves
   *  focus here so it is never left on a control that has been replaced. */
  id?: string;
  className?: string;
}

/**
 * The top of an onboarding step: context, the question, and at most one
 * supporting sentence. The title is the page's h1: each step is the page.
 *
 * The heading is focusable via `tabIndex={-1}` but not in the tab order, which
 * is what lets a concept move focus to it when the step changes.
 */
export function StepHeader({
  title,
  eyebrow,
  description,
  id,
  className,
}: StepHeaderProps) {
  return (
    <header className={["step-header", className].filter(Boolean).join(" ")}>
      {eyebrow ? <p className="t-eyebrow">{eyebrow}</p> : null}
      <h1 className="step-header__title" id={id} tabIndex={-1}>
        {title}
      </h1>
      {description ? (
        <p className="step-header__description">{description}</p>
      ) : null}
    </header>
  );
}

export default StepHeader;
