import { Button } from "@/components/primitives/Button";
import type { IconName } from "@/components/primitives/Icon";
import { Disc } from "@/components/primitives/Disc";
import { PinnedFoot } from "@/components/layout/PinnedFoot";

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
  /** Catalogue only: shows a state a static page can't reach. */
  demo?: "hover" | "focus" | "active";
  /** Stacked (phone, tablet): one column. Wide (desktop): the headline, intro, closing and Get started
   *  on the left; the lead and the parts on the right, past a hairline, as the insight's Why it fits. */
  layout?: "stacked" | "wide";
  /** Pin Get started to the foot while the text scrolls (the phone's pop-up, on navy). */
  pinStart?: boolean;
  className?: string;
}

/**
 * What ExecEngine is: the headline, what it helps with, the four parts of her
 * gameplan one line each with an icon, the closing line in the serif, and one button to begin.
 * On the MVP's Home it opens in a modal the first time she arrives, on Day 1.
 */
export function GameplanWelcome({ headingId, copy, onStart, demo, layout = "stacked", pinStart = false, className }: GameplanWelcomeProps) {
  return (
    <div className={["gameplan-welcome", layout === "wide" ? "gameplan-welcome--wide" : null, className].filter(Boolean).join(" ")}>
      <h2 className="gameplan-welcome__heading" id={headingId}>
        {copy.heading}
      </h2>
      <p className="gameplan-welcome__body">{copy.body}</p>
      <p className="gameplan-welcome__lead">{copy.lead}</p>
      <ul className="gameplan-welcome__parts">
        {copy.parts.map((part) => (
          <li key={part.id} className="gameplan-welcome__part">
            <Disc tone="primary" size="sm" icon={part.icon} className="gameplan-welcome__icon" />
            <span>
              <b className="gameplan-welcome__name">{part.name}</b>
              {part.rest}
            </span>
          </li>
        ))}
      </ul>
      <p className="gameplan-welcome__closing">{copy.closing}</p>
      <PinnedFoot pin={pinStart ? "always" : "never"} surface="inverse" inset="lg" className="gameplan-welcome__foot">
        <Button className={["gameplan-welcome__start", demo ? `is-${demo}` : null].filter(Boolean).join(" ")} onClick={onStart}>
          {copy.start}
        </Button>
      </PinnedFoot>
    </div>
  );
}

export default GameplanWelcome;
