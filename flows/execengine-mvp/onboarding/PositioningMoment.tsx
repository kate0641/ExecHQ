"use client";

import { Sheet } from "@/components/layout/Sheet";
import { Disc } from "@/components/primitives/Disc";

/**
 * The moment between Continue and her Positioning Statement, so she sees ExecEngine working on it. A
 * modal over the page, blurred behind it: the star in the large day-sky Disc, turning as the goal's
 * star does on the trail map, over the title. It closes itself; Escape or a tap outside skips to her
 * statement. With reduced motion it never opens (NorthStar lands straight away).
 */
export const POSITIONING_MOMENT_MS = 2800;

const COPY = {
  label: "Building your Positioning Statement",
  title: "Building your Positioning Statement",
};

export function PositioningMoment({ open, onSkip, returnFocusTo }: { open: boolean; onSkip: () => void; returnFocusTo: () => HTMLElement | null }) {
  return (
    <Sheet open={open} onClose={onSkip} label={COPY.label} size="modal" className="pos-moment" returnFocusTo={returnFocusTo}>
      <Disc tone="secondary" size="lg" icon="star" className="pos-moment__star" />
      <h2 className="pos-moment__title" tabIndex={-1}>
        {COPY.title}
      </h2>
    </Sheet>
  );
}
