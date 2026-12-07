"use client";

import { useId, type CSSProperties } from "react";
import { Sheet } from "@/components/layout/Sheet";

/**
 * Erik Lite (Erik, 4 Dec): the moment between Continue and her Positioning Statement, in place of
 * the north star's constellation, since what it builds now is where she stands, not a star to
 * follow. A modal over the page, blurred behind it: a map, a dotted trail that draws itself from
 * where she is, a marker that walks it, and an X stamped gold where she's going. It closes itself
 * once the X has landed; Escape or a tap outside skips to her statement. With reduced motion it
 * never opens (NorthStar lands straight away).
 */
export const POSITIONING_MOMENT_MS = 2800;

const COPY = {
  label: "Building your Positioning Statement",
  title: "Building your Positioning Statement",
  sub: "From where you are to where you’re going",
};

/** The map's size in its own units. The art is drawn at exactly this size, so the walking marker,
 *  which follows the same path in CSS, lands on the trail. */
const W = 300;
const H = 180;
/** Her route: from the start at the lower left, winding up to the X at the upper right. */
const TRAIL = "M32 150 C72 152 70 112 112 108 S168 132 190 96 S216 48 254 42";
const END = { x: 254, y: 42 };
/** The terrain under it: faint contour lines, so it reads as a map. */
const CONTOURS = [
  "M0 64 C48 44 92 70 140 54 S236 30 300 46",
  "M0 120 C60 98 118 130 168 112 S252 84 300 100",
  "M18 180 C70 160 128 176 180 158 S262 140 300 150",
];
const ARM = 9;

export function PositioningMoment({ open, onSkip, returnFocusTo }: { open: boolean; onSkip: () => void; returnFocusTo: () => HTMLElement | null }) {
  const mask = `pos-moment-trail-${useId().replace(/:/g, "")}`;
  return (
    <Sheet open={open} onClose={onSkip} label={COPY.label} className="sheet--modal pos-moment" returnFocusTo={returnFocusTo}>
      <h2 className="pos-moment__title" tabIndex={-1}>
        {COPY.title}
      </h2>
      <div className="pos-moment__map" style={{ inlineSize: W, blockSize: H } as CSSProperties} aria-hidden="true">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <defs>
            {/* The trail is dotted, so it is revealed through a solid line that draws itself. */}
            <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              <path className="pos-moment__reveal" d={TRAIL} pathLength={1} />
            </mask>
          </defs>
          {CONTOURS.map((d, i) => (
            <path key={i} className="pos-moment__contour" d={d} />
          ))}
          <circle className="pos-moment__start" cx={32} cy={150} r={5} />
          <path className="pos-moment__trail" d={TRAIL} mask={`url(#${mask})`} />
          <circle className="pos-moment__halo" cx={END.x} cy={END.y} r={14} />
          <g className="pos-moment__x">
            <line x1={END.x - ARM} y1={END.y - ARM} x2={END.x + ARM} y2={END.y + ARM} pathLength={1} />
            <line x1={END.x + ARM} y1={END.y - ARM} x2={END.x - ARM} y2={END.y + ARM} pathLength={1} />
          </g>
        </svg>
        <span className="pos-moment__walker" style={{ offsetPath: `path("${TRAIL}")` }} />
      </div>
      <p className="pos-moment__sub">{COPY.sub}</p>
    </Sheet>
  );
}
