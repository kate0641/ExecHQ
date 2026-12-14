import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { InsightOfDay } from "./InsightOfDay";

const read = {
  medium: "read" as const,
  quote: "The remit goes to whoever has already described the problem it solves, usually in the planning document itself.",
  title: "How planning season decides who gets new work",
  source: "Marlow Management Review",
  href: "#",
  why: { label: "Why it fits", text: "You lead planning, and this shows how the Q1 review hands out new scope before a role is posted." },
  headingId: "demo-insight-of-day",
  labels: { eyebrow: "Insight of the day", take: "Read it", takeName: "Read it: How planning season decides who gets new work (opens in a new tab)" },
};

export const insightOfDayStates = defineComponentStates({
  name: "InsightOfDay",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "The insight of the day on Home, on navy: the lightbulb in the nav's dawn disc over the label, the quote as the yellow headline (never cut), where it is from in white, Read it, Listen or Watch as the one yellow button (opening it in a new tab), and why it fits her under a hairline. Stacked and centred on the phone and tablet, where it sits inset in Home's navy top under the greeting; wide on the desktop, a navy card with Why it fits in its own column. View more insights stays under it, on the page.",
  component: InsightOfDay,
  notApplicable: {
    disabled: "There is always something to open.",
    loading: "The day's insight is kept on the device; there is nothing to wait for.",
    error: "Nothing on it can fail.",
    empty: "Home always has an insight of the day.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — a read", props: read },
    { label: "Wide — the desktop, Why it fits in its own column", props: { ...read, layout: "wide" as const } },
    { label: "Inset — inside Home's navy top on the phone", description: "No surface of its own: the navy block around it carries the colour.", props: { ...read, inset: true } },
    {
      label: "A podcast, with its length",
      props: {
        ...read,
        medium: "listen" as const,
        quote: "Nobody hands you scope for doing your job well. They hand it to you for making the next problem yours before anyone asks.",
        title: "Making the case for a bigger remit",
        source: "Signal & Noise",
        length: "32 min",
        labels: { ...read.labels, take: "Listen", takeName: "Listen to Making the case for a bigger remit, 32 min (opens in a new tab)" },
      },
    },
    {
      label: "A talk, with its length",
      props: {
        ...read,
        medium: "watch" as const,
        quote: "The plan sales trusts isn’t the most accurate one. It’s the one they helped write.",
        title: "Planning that sales actually trusts",
        source: "Commercial Strategy Summit 2026",
        length: "18 min",
        labels: { ...read.labels, take: "Watch", takeName: "Watch Planning that sales actually trusts, 18 min (opens in a new tab)" },
      },
    },
    {
      label: "Long text — the whole quote, never cut",
      props: {
        ...read,
        quote:
          "Ask a leader how they came to run something new and the answer rarely starts with a job posting. It starts in a planning meeting, months earlier, when a gap in next year’s plan needed an owner, and someone in the room had already written it down.",
        title: "How planning season decides who gets new work, and why the people writing the plan are the ones who end up running it",
      },
    },
    { label: "Without why it fits", props: { ...read, why: undefined } },
    { label: "Read it — hover", props: { ...read, demo: "hover" as const } },
    { label: "Read it — focus", props: { ...read, demo: "focus" as const } },
    { label: "Read it — pressed", props: { ...read, demo: "active" as const } },
  ],
});
