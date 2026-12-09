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
  /** The date above its card, in the `dated` layout: "Fri, Jan 15, 2027". */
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
   *  of its own with an X to remove it, then the date and what's due; `dated` stacks them as cards
   *  with the horizon line along the top, each with its date above it in place of the calendar
   *  leaf, as on the phone's Home. */
  layout?: "column" | "row" | "panel" | "dated";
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
    <ul className={["ehome-deadlines__list", layout === "row" ? "ehome-deadlines__list--row" : null, className].filter(Boolean).join(" ")}>
      {items.map((d) => {
        const Card = layout === "dated" ? "div" : "li";
        const timeLeft = (
          <p className="ehome-deadline__left">
            <Icon name="clock" size={16} />
            {d.left}
          </p>
        );
        const card = (
        <Card key={d.id} className={layout === "panel" || layout === "dated" ? `ehome-deadline ehome-deadline--${layout}` : "ehome-deadline"}>
          {layout === "panel" ? (
            <div className="ehome-deadline__head">
              <p className="ehome-deadline__name">{d.name}</p>
              <CloseButton className="ehome-deadline__x" label={labels.removeName(d.name)} onClick={() => onRemove(d.id)} />
            </div>
          ) : null}
          {layout === "dated" ? null : (
            <p className="ehome-deadline__date" aria-hidden="true">
              <span>{d.month}</span>
              <b>{d.day}</b>
            </p>
          )}
          <div className="ehome-deadline__text">
            {/* Dated: how long is left leads the card, over the name. */}
            {layout === "dated" ? timeLeft : null}
            {layout === "panel" ? null : <p className="ehome-deadline__name">{d.name}</p>}
            <p className="ehome-deadline__what">{d.what}</p>
            {layout === "dated" ? null : timeLeft}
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
        </Card>
        );
        // Dated: the date above its card, outside it, as the group's heading.
        return layout === "dated" ? (
          <li key={d.id} className="ehome-deadline-group">
            {d.date ? <p className="ehome-deadline__day">{d.date}</p> : null}
            {card}
          </li>
        ) : (
          card
        );
      })}
    </ul>
  );
}

export default DeadlineList;
