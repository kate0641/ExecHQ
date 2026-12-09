import { Button } from "@/components/primitives/Button";
import { CloseButton } from "@/components/primitives/CloseButton";
import { Icon } from "@/components/primitives/Icon";

export interface DeadlineListItem {
  id: string;
  /** The date as a calendar leaf: "Jan" over "15". */
  month: string;
  day: number;
  name: string;
  /** What is due: "Talk proposals due Fri 15 January 2027". */
  what: string;
  /** How long is left: "5 weeks left". */
  left: string;
  /** Said under the name once she has started a draft for it. */
  started?: string;
  /** The date as an eyebrow over the name, in the timeline: "Fri, Jan 15, 2027". */
  date?: string;
}

export interface DeadlineListProps {
  items: readonly DeadlineListItem[];
  /** Mark it sent: it leaves the list for Awaiting Feedback. */
  onSubmitted: (id: string) => void;
  onRemove: (id: string) => void;
  labels: {
    submitted: string;
    submittedName: (name: string) => string;
    remove: string;
    removeName: (name: string) => string;
    /** Said in place of the list when there is nothing on it. */
    empty: string;
  };
  /** `row` lays the deadlines side by side, as on the desktop's Insights; `column` stacks them;
   *  `panel` stacks them as rows in a narrow panel, as on the desktop's Home: each name on a line
   *  of its own with an X to remove it, then the date and what's due; `timeline` stacks them along
   *  a vertical horizon line, a dot for each, with the date as an eyebrow over the name in place of
   *  the calendar leaf, as on the phone's Home. */
  layout?: "column" | "row" | "panel" | "timeline";
  className?: string;
}

/**
 * Upcoming: the pitches she saved that have a deadline, soonest first, each with its date as a
 * calendar leaf, what's due and how long is left. She marks one submitted when it's sent (the
 * button, last), or takes it off (Remove, just before it). Home on the phone, and Insights on the desktop.
 */
export function DeadlineList({ items, onSubmitted, onRemove, labels, layout = "column", className }: DeadlineListProps) {
  if (!items.length) return <p className={["ehome__empty", className].filter(Boolean).join(" ")}>{labels.empty}</p>;
  return (
    <ul className={["ehome-deadlines__list", layout === "row" || layout === "timeline" ? `ehome-deadlines__list--${layout}` : null, className].filter(Boolean).join(" ")}>
      {items.map((d) => (
        <li key={d.id} className={layout === "panel" || layout === "timeline" ? `ehome-deadline ehome-deadline--${layout}` : "ehome-deadline"}>
          {layout === "panel" ? (
            <div className="ehome-deadline__head">
              <p className="ehome-deadline__name">{d.name}</p>
              <CloseButton className="ehome-deadline__x" label={labels.removeName(d.name)} onClick={() => onRemove(d.id)} />
            </div>
          ) : null}
          {layout === "timeline" ? null : (
            <p className="ehome-deadline__date" aria-hidden="true">
              <span>{d.month}</span>
              <b>{d.day}</b>
            </p>
          )}
          <div className="ehome-deadline__text">
            {layout === "timeline" && d.date ? <p className="ehome-deadline__eyebrow">{d.date}</p> : null}
            {layout === "panel" ? null : <p className="ehome-deadline__name">{d.name}</p>}
            <p className="ehome-deadline__what">{d.what}</p>
            <p className="ehome-deadline__left">
              <Icon name="clock" size={16} />
              {d.left}
            </p>
            {d.started ? (
              <p className="ehome-deadline__status">
                <Icon name="pencil" size={16} />
                {d.started}
              </p>
            ) : null}
            <div className="ehome-deadline__actions">
              {layout === "panel" ? null : (
                <button type="button" className="link ehome-deadline__remove" onClick={() => onRemove(d.id)} aria-label={labels.removeName(d.name)}>
                  {labels.remove}
                </button>
              )}
              <Button variant="secondary" size="sm" onClick={() => onSubmitted(d.id)} aria-label={labels.submittedName(d.name)}>
                {labels.submitted}
              </Button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default DeadlineList;
