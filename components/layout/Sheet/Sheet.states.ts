import { createElement } from "react";
import { defineComponentStates } from "@/components/types";
import { CONTENT_INSIDE, CONTROLS_INSIDE } from "@/components/not-applicable";
import { Sheet } from "./Sheet";

const noop = () => {};

export const sheetStates = defineComponentStates({
  name: "Sheet",
  group: "layout",
  status: "draft",
  flows: ["onboarding", "homepage", "execengine-mvp"],
  description:
    "A sheet that slides up over the phone screen rather than the browser window. It does the modal work itself: focus moves in and stays inside, Escape closes it, the screen behind goes inert, and focus returns to the opener. Shown in place here.",
  component: Sheet,
  notApplicable: {
    ...CONTROLS_INSIDE,
    ...CONTENT_INSIDE,
    empty: "Only ever opened with content in it.",
  },
  variants: [
    {
      label: "Open",
      props: {
        open: true,
        inline: true,
        onClose: noop,
        label: "LinkedIn",
        children: createElement("p", null, "Connect LinkedIn so your drafts match how you already show up."),
      },
    },
    {
      label: "Tall",
      description: "Most of the screen, for a longer read such as an email.",
      props: { open: true, inline: true, size: "tall", onClose: noop, label: "Your email", children: createElement("p", null, "Here is the code you asked for.") },
    },
    {
      label: "Modal",
      description: "A card in the middle of the screen, over the page, for one short decision.",
      props: { open: true, inline: true, size: "modal", onClose: noop, label: "Check your email", children: createElement("p", null, "We sent a code to your work address.") },
    },
    {
      label: "Full screen",
      description: "The whole screen, no grab bar, its buttons held at the foot: all of an opportunity, a draft or a week in review.",
      props: { open: true, inline: true, size: "full", onClose: noop, label: "The Marketing Leaders podcast", children: createElement("p", null, "Two more interviews would complete your podcast goal.") },
    },
  ],
});
