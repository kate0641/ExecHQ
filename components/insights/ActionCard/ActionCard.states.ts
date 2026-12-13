import { createElement } from "react";
import { defineComponentStates } from "@/components/types";
import { CONTROLS_INSIDE, NOT_AN_INPUT } from "@/components/not-applicable";
import { ActionCard } from "./ActionCard";

const link = (text: string) => createElement("button", { type: "button", className: "link" }, text);

const pitch = {
  as: "article" as const,
  kind: "pitch" as const,
  match: "strong" as const,
  save: { saved: false, label: "Save AdTech Measurement Forum" },
  title: "AdTech Measurement Forum",
  details: [
    { icon: "calendar" as const, label: "When and where", text: "Thu, Mar 18, 2027 · New York" },
    { icon: "clock" as const, label: "Deadline", text: "Talk proposals due Fri, Jan 15, 2027", urgent: true },
  ],
  why: "A stage on campaign measurement, the thing you want to be known for, in front of the audience your goal names.",
  action: { label: "Draft my pitch" },
};

export const actionCardStates = defineComponentStates({
  name: "ActionCard",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "One card for everything she can act on, at three sizes: large (picture band over a 4px kind-colour divider, Home's Next Moves), medium (kind line, Insights feed) and compact (kind line, one detail, lists). Every size shares the body: dot and word, title, details, Why it fits open in plain type (off on compact), the foot. Spacing: 16 inside, 8 between parts, 16 before Why it fits, 24 before the foot. The label row is the type in ink, then match and time left in the one blue for text. One button: yellow on large and medium (the main action), light blue on compact (a supporting panel); 44 on large, 36 on the others. Replaces the content-card looks one screen at a time.",
  component: ActionCard,
  notApplicable: {
    ...CONTROLS_INSIDE,
    disabled: "A card is only shown when there is something to do; its buttons show their own states.",
    loading: "Cards arrive whole; there is nothing to wait for.",
    error: "Nothing on it can fail; its buttons go elsewhere.",
    empty: "A card is only made for something to act on; an empty list says so instead.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    {
      label: "Large — a pitch on Home's Next Moves, why it fits open",
      props: { ...pitch, size: "large" as const, secondary: link("More details") },
    },
    {
      label: "Large — ExecEngine's own move, with body text and no save",
      props: {
        as: "article" as const,
        size: "large" as const,
        kind: "check-in" as const,
        title: "Have your first weekly check-in",
        body: "Let's start things off by setting some goals and touching base on how your next few days are looking.",
        action: { label: "Start my check-in", hasPopup: true },
      },
    },
    {
      label: "Large — a deadline, time left in the label row",
      props: {
        as: "article" as const,
        size: "large" as const,
        kind: "deadline" as const,
        timeLeft: "3 weeks left",
        title: "Your talk pitch is due in 3 weeks",
        body: "Talk proposals for the AdTech Measurement Forum close Fri, Jan 15. Your draft is in the Workshop, ready to finish.",
        action: { label: "Finish your pitch" },
      },
    },
    {
      label: "Medium — the Insights feed, why it fits open",
      props: { ...pitch, size: "medium" as const },
    },
    {
      label: "Medium — saved",
      props: { ...pitch, size: "medium" as const, save: { ...pitch.save, saved: true } },
    },
    {
      label: "Medium — a read, no match",
      props: {
        as: "article" as const,
        size: "medium" as const,
        kind: "read" as const,
        save: { saved: false, label: "Save The measurement gap" },
        title: "The measurement gap nobody budgets for",
        details: [{ icon: "document" as const, label: "Source", text: "Harvard Business Review · 6 min read" }],
        why: "The argument you made in last week's post, from a source your board reads.",
        action: { label: "Read it" },
      },
    },
    {
      label: "Medium — long text: title, label and details wrap, nothing cut off",
      props: {
        ...pitch,
        size: "medium" as const,
        timeLeft: "3 weeks left",
        title: "The Global Marketing Effectiveness and Measurement Leadership Summit, Spring Edition",
        details: [
          { icon: "calendar" as const, label: "When and where", text: "Thu, Mar 18, 2027 · Javits Center, New York" },
          { icon: "clock" as const, label: "Deadline", text: "Talk proposals and speaker biographies due Fri, Jan 15, 2027" },
        ],
      },
    },
    {
      label: "Compact — Upcoming, time left on the label row",
      props: {
        as: "article" as const,
        size: "compact" as const,
        kind: "pitch" as const,
        timeLeft: "3 weeks left",
        title: "AdTech Measurement Forum",
        details: [{ icon: "clock" as const, label: "Deadline", text: "Talk proposals due Fri, Jan 15, 2027" }],
        secondary: link("Remove"),
        action: { label: "Mark submitted" },
      },
    },
    {
      label: "Compact — match, save and why it fits switched off by the size",
      description: "The same props as the medium pitch: compact drops the match, the save and why it fits, and keeps only the urgent detail (the deadline).",
      props: { ...pitch, size: "compact" as const, secondary: link("More details") },
    },
  ],
});
