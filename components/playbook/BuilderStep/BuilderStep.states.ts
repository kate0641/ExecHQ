import { createElement } from "react";
import { defineComponentStates } from "@/components/types";
import { Button } from "@/components/primitives/Button";
import { BuilderStep } from "./BuilderStep";

const noop = () => {};
const open = {
  headingId: "builder-step-demo",
  label: "Step 1 of 4",
  title: "What’s it for?",
  state: "open" as const,
  children: createElement("p", { className: "eric-section__text" }, "A LinkedIn post, a talk or panel, a podcast or show, or a journalist or outlet."),
  action: createElement(Button, null, "Continue"),
};
const done = {
  ...open,
  state: "done" as const,
  summary: "LinkedIn post",
  change: { label: "Change", name: "Change what it’s for", onChange: noop },
};

export const builderStepStates = defineComponentStates({
  name: "BuilderStep",
  group: "layout",
  status: "draft",
  feature: "Playbook",
  flows: ["execengine-mvp"],
  description:
    "One step of the Workshop's builder. One is open at a time, with its question and its button; the done ones fold to a line of what she chose, with Change; the rest wait, greyed, ahead. Trying to go on without answering says what is missing beside the button.",
  component: BuilderStep,
  notApplicable: {
    active: "Its controls are Button and a text link, which show their own pressed states.",
    disabled: "A step ahead is greyed rather than disabled: it has no controls until it opens.",
    loading: "Build shows its own wait, as Button's loading state.",
    empty: "A step always has its question.",
  },
  variants: [
    { label: "Default — open", props: open },
    { label: "Error — tried to go on unanswered", props: { ...open, missing: "Choose where it’s going." } },
    { label: "Done — answered, folded to a line", props: done },
    { label: "Change — hover", props: { ...done, demo: "hover" as const } },
    { label: "Change — focus", props: { ...done, demo: "focus" as const } },
    { label: "Ahead — not reached yet", props: { ...open, state: "ahead" as const } },
    { label: "Long text", props: { ...done, summary: "A pitch to the Marketing Leaders podcast about what your team counts instead of clicks, and why the board finally listened" } },
  ],
});
