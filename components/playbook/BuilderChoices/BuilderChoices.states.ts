import { defineComponentStates } from "@/components/types";
import { BuilderChoices } from "./BuilderChoices";

const noop = () => {};
const base = {
  onChange: noop,
  label: "Your choices so far",
  changeName: (question: string, value: string) => `Change ${question} ${value}`,
  choices: [
    { step: 1, question: "What’s it for?", value: "Post · Short post" },
    { step: 2, question: "What’s it about?", value: "Measuring what matters" },
  ],
};
const all = {
  ...base,
  choices: [
    ...base.choices,
    { step: 3, question: "What do you want to say?", value: "Most AdTech dashboards measure what’s easy to count…" },
    { step: 4, question: "Shape it", value: "Confident · Peers in my industry" },
  ],
  note: "Press one to change it, then write it again.",
};

export const builderChoicesStates = defineComponentStates({
  name: "BuilderChoices",
  group: "layout",
  status: "draft",
  feature: "Playbook",
  flows: ["execengine-mvp"],
  description:
    "What she has chosen so far in the Workshop, pinned at the top of the builder while she answers the step she is on: one chip per answered step, with its number. Pressing one opens that step again.",
  component: BuilderChoices,
  notApplicable: {
    disabled: "An answered step can always be changed.",
    loading: "Her answers are already there; there is nothing to wait for.",
    error: "Nothing in it can fail.",
    filled: "It shows answers rather than taking them: every variant is filled.",
  },
  variants: [
    { label: "Default — two steps answered", props: base },
    { label: "Every step answered", props: all },
    { label: "Empty — nothing answered yet", description: "Shows nothing.", props: { ...base, choices: [] } },
    { label: "Chip — hover", props: { ...base, demo: "hover" as const } },
    { label: "Chip — focus", props: { ...base, demo: "focus" as const } },
    { label: "Chip — active (pressed)", props: { ...base, demo: "active" as const } },
    {
      label: "Long text",
      props: {
        ...base,
        choices: [
          { step: 1, question: "What’s it for?", value: "Pitch · Conference talk proposal" },
          { step: 2, question: "What’s it about?", value: "Why the board finally stopped asking for click-through rates and started asking about pipeline · With a source" },
        ],
      },
    },
  ],
});
