import { Button } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";

export interface GameplanWelcomePart {
  id: string;
  icon: IconName;
  /** The part's name, in bold: "Presence and signals". */
  name: string;
  /** The rest of its line: " show where you stand today." */
  rest: string;
}

export interface GameplanWelcomeProps {
  /** Its heading's id, so a modal can be named by it. */
  headingId: string;
  copy: {
    heading: string;
    body: string;
    lead: string;
    parts: readonly GameplanWelcomePart[];
    closing: string;
    start: string;
  };
  /** The button at the foot: she has read it and wants to begin. */
  onStart: () => void;
  /** The catalogue's way to show a state it cannot hold on its own. */
  demo?: "hover" | "focus" | "active";
  className?: string;
}

/**
 * What ExecEngine is, in Eric's words: the headline, what it helps with, the four parts of her
 * gameplan one line each with an icon, the closing line in the serif, and one button to begin.
 * On the MVP's Home it opens in a modal the first time she arrives, on Day 1.
 */
export function GameplanWelcome({ headingId, copy, onStart, demo, className }: GameplanWelcomeProps) {
  return (
    <div className={["gameplan-welcome", className].filter(Boolean).join(" ")}>
      <h2 className="gameplan-welcome__heading" id={headingId}>
        {copy.heading}
      </h2>
      <p className="gameplan-welcome__body">{copy.body}</p>
      <p className="gameplan-welcome__lead">{copy.lead}</p>
      <ul className="gameplan-welcome__parts">
        {copy.parts.map((part) => (
          <li key={part.id} className="gameplan-welcome__part">
            <span className="gameplan-welcome__icon" aria-hidden="true">
              <Icon name={part.icon} size={20} />
            </span>
            <span>
              <b className="gameplan-welcome__name">{part.name}</b>
              {part.rest}
            </span>
          </li>
        ))}
      </ul>
      <p className="gameplan-welcome__closing">{copy.closing}</p>
      <Button className={["gameplan-welcome__start", demo ? `is-${demo}` : null].filter(Boolean).join(" ")} onClick={onStart}>
        {copy.start}
      </Button>
    </div>
  );
}

export default GameplanWelcome;
