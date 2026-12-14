import { defineComponentStates } from "@/components/types";
import { FIXED_CONTENT, NOT_AN_INPUT, NOT_INTERACTIVE } from "@/components/not-applicable";
import { Disc } from "./Disc";

export const discStates = defineComponentStates({
  name: "Disc",
  group: "primitives",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "The circle, in three tones. Tint (flat light blue, 32) marks each row of a list where a gradient on every row would be loud: the Signal Picture. Primary (the dawn gradient, 40) marks a section of the app, as on the desktop rail's tabs. Secondary (the day sky, 32) marks a kind of item. Large (64, a 32 icon) is for a moment that has the screen to itself: the star while her Positioning Statement is built. Extra small (24, a 14 icon) leads a line of small text, as in a short list: the Positioning Statement intro. Its count (day sky, 24, a 12 number) sits after a heading as a note: Home's Upcoming and Awaiting Feedback. Given a size, the count is a figure: the disc at its size (40 in Week in review) with the number in the figure type at 18, beside the thing it counts (Week in review's What you put out there).",
  component: Disc,
  notApplicable: {
    ...NOT_INTERACTIVE,
    ...FIXED_CONTENT,
    empty: "Always holds an icon or a number.",
    "long text": "Holds an icon or a short number, never words.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Primary, a section", props: { tone: "primary", icon: "home" } },
    { label: "Primary, small (Day 1's welcome)", props: { tone: "primary", size: "sm", icon: "home" } },
    { label: "Secondary, a kind of item", props: { tone: "secondary", icon: "send" } },
    { label: "Secondary, large (building her Positioning Statement)", props: { tone: "secondary", size: "lg", icon: "star" } },
    { label: "Secondary, extra small (a line of small text)", props: { tone: "secondary", size: "xs", icon: "lightbulb" } },
    { label: "Tint, a mark down a list (the Signal Picture's rows)", props: { tone: "tint", icon: "mic" } },
    { label: "Count, after a heading", props: { tone: "secondary", count: 7 } },
    { label: "Count, two digits", props: { tone: "secondary", count: 12 } },
    { label: "Figure, a number beside its name (Week in review)", props: { tone: "secondary", size: "md", count: 2 } },
    { label: "Figure, two digits", props: { tone: "secondary", size: "md", count: 24 } },
  ],
});
