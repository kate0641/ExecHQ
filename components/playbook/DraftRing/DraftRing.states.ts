import { defineComponentStates } from "@/components/types";
import { DraftRing } from "./DraftRing";

export const draftRingStates = defineComponentStates({
  name: "DraftRing",
  group: "layout",
  status: "draft",
  feature: "Playbook",
  flows: ["execengine-mvp"],
  description:
    "Where her draft will appear on the desktop's Workshop, before it is written: a ring that fills as she answers each step, a spark in the middle, a check once every step is answered. With reduced motion it fills without moving.",
  component: DraftRing,
  notApplicable: {
    hover: "It is a picture, not a control.",
    focus: "It is a picture, not a control.",
    active: "It is a picture, not a control.",
    disabled: "It is a picture, not a control.",
    loading: "While the draft is written, the page says so in place of the ring.",
    error: "Nothing in it can fail.",
    "long text": "Its only words are for screen readers.",
  },
  variants: [
    { label: "Default — two of four answered", props: { value: 0.5, label: "2 of 4 steps answered" } },
    { label: "Empty — nothing answered yet", props: { value: 0, label: "0 of 4 steps answered" } },
    { label: "Filled — ready to write", props: { value: 1, label: "4 of 4 steps answered" } },
  ],
});
