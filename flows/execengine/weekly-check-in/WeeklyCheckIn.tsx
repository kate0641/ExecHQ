import { Badge } from "@/components/primitives/Badge";

/**
 * The weekly check-in: a spot for it, so it isn't forgotten (Kate, 3 Dec). Nothing is designed yet.
 * Erik proposed it in the 3 Dec meeting and Eric agreed: once a week, a short check-in that brings
 * back her four Presence answers (Goals, Core Strengths, Leadership Impact, Biggest Obstacles) and
 * asks whether any has changed, and how her week went. She can skip it every time.
 */
export function WeeklyCheckIn() {
  return (
    // The Main Hub's class hides the old navigation and chat bar here too.
    <div className="destination-stub playbook-page--eric">
      <h1 className="destination-stub__heading">Weekly check-in</h1>
      <p className="destination-stub__body">
        Once a week: your goals, core strengths, leadership impact and biggest obstacles, back in
        front of you. Has anything changed? And how did your week go? You can skip it any time.
      </p>
      <Badge>Not designed yet</Badge>
    </div>
  );
}

export default WeeklyCheckIn;
