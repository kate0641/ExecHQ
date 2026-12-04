import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { CloseButton } from "./CloseButton";

export const closeButtonStates = defineComponentStates({
  name: "CloseButton",
  group: "primitives",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "The one close button for every sheet, takeover and modal: a raised white circle with a soft shadow, so it reads over a picture or a full-screen card. Icon only; its label is read aloud and shown as its tooltip.",
  component: CloseButton,
  notApplicable: {
    loading: "Closing is immediate; there is nothing to wait for.",
    error: "Closing cannot fail.",
    empty: "Always has its icon and label.",
    filled: NOT_AN_INPUT,
    "long text": "Its label is never shown; only the icon is.",
  },
  variants: [
    { label: "Default", props: { label: "Close" } },
    { label: "Hover", description: "Shown with .is-hover, the same rule as :hover.", props: { label: "Close", className: "is-hover" } },
    { label: "Focus", description: "Shown with .is-focus, the same rule as :focus-visible.", props: { label: "Close", className: "is-focus" } },
    { label: "Active", description: "Shown with .is-active, the same rule as :active.", props: { label: "Close", className: "is-active" } },
    { label: "Disabled", props: { label: "Close", disabled: true } },
  ],
});
