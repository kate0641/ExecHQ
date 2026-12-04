import type { ReactNode } from "react";

export interface BuilderStepProps {
  /** Ties the heading to the section, and lets the page move focus to it: `ework-step-2`. */
  headingId: string;
  /** "Step 2 of 4". */
  label: string;
  title: string;
  /** Open, to answer; done, folded to what she chose; or still ahead. */
  state: "open" | "done" | "ahead";
  /** Done: what she chose, in a line. */
  summary?: string;
  /** Done: Change, which opens it again. */
  change?: { label: string; name: string; onChange: () => void };
  /** Open: what she answers. */
  children?: ReactNode;
  /** Open: said beside the button when she tried to go on without answering. */
  missing?: string;
  /** Open: Next, or Build on the last step. */
  action?: ReactNode;
  /** Catalogue only: shows Change in a state a static page can't reach. */
  demo?: "hover" | "focus";
}

/**
 * One step of the Workshop's builder. One is open at a time, with its question and its button;
 * the done ones fold to a line of what she chose, with Change; the rest wait, greyed, ahead.
 */
export function BuilderStep({ headingId, label, title, state, summary, change, children, missing, action, demo }: BuilderStepProps) {
  return (
    <section className={`ework__step is-${state}`} aria-labelledby={headingId}>
      <div className="ework__step-head">
        <h3 className="ework__step-title" id={headingId} tabIndex={-1}>
          <span className="ework__step-label">{label}</span>
          {title}
        </h3>
        {state === "done" && change ? (
          <button type="button" className={["link ework__change", demo ? `is-${demo}` : null].filter(Boolean).join(" ")} aria-label={change.name} onClick={change.onChange}>
            {change.label}
          </button>
        ) : null}
      </div>
      {state === "open" ? (
        <>
          {children}
          <div className="ework__go">
            <output className="ework__missing">{missing ?? ""}</output>
            {action}
          </div>
        </>
      ) : state === "done" && summary ? (
        <p className="ework__summary">{summary}</p>
      ) : null}
    </section>
  );
}

export default BuilderStep;
