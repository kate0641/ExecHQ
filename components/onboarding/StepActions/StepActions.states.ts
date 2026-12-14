import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { StepActions } from "./StepActions";

export const stepActionsStates = defineComponentStates({
  name: "StepActions",
  group: "layout",
  status: "draft",
  flows: ["execengine-mvp", "admin-mvp"],
  description:
    "The foot of a step or a form: the main action, and the way back or out (Previous, Cancel) as a text link before it. Together: side by side, as a pop-up's Cancel and Save. Split: the link at the left edge and the button at the right, as onboarding's Previous and Next. Alone, the main action is full width on the phone. Cancel is never a filled button.",
  component: StepActions,
  notApplicable: {
    hover: "Its buttons are the Button component, which shows these states.",
    focus: "Its buttons are the Button component, which shows these states.",
    active: "Its buttons are the Button component, which shows these states.",
    error: "Errors are shown by the field or Notice above it.",
    empty: "Always has a primary action.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Main action alone", description: "A step with no way back: the welcome, the account.", props: { primaryLabel: "Continue" } },
    { label: "Cancel and Save, together", props: { primaryLabel: "Save", secondaryLabel: "Cancel" } },
    {
      label: "Previous and Next, split",
      props: { primaryLabel: "Next: Where You're Going", primaryIcon: "chevron", secondaryLabel: "Previous", secondaryIcon: "chevron-left", layout: "split", size: "sm" },
    },
    { label: "Main action disabled", description: "Nothing entered yet.", props: { primaryLabel: "Save", primaryDisabled: true, secondaryLabel: "Cancel" } },
  ],
});
