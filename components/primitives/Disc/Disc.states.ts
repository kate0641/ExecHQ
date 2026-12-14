import { defineComponentStates } from "@/components/types";
import { FIXED_CONTENT, NOT_AN_INPUT, NOT_INTERACTIVE } from "@/components/not-applicable";
import { Disc } from "./Disc";

export const discStates = defineComponentStates({
  name: "Disc",
  group: "primitives",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "The gradient circle, in two tones. Primary (the dawn gradient, 40) marks a section of the app, as on the desktop rail's tabs. Secondary (the day sky, 32) marks a kind of item. Its count (day sky, 24, a 12 number) sits after a heading as a note: Home's Upcoming and Awaiting Feedback.",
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
    { label: "Count, after a heading", props: { tone: "secondary", count: 7 } },
    { label: "Count, two digits", props: { tone: "secondary", count: 12 } },
  ],
});
