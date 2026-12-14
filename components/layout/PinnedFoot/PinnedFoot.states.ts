import { createElement } from "react";
import { defineComponentStates } from "@/components/types";
import { FIXED_CONTENT, NOT_AN_INPUT, NOT_INTERACTIVE } from "@/components/not-applicable";
import { Button } from "@/components/primitives/Button";
import { PinnedFoot } from "./PinnedFoot";

const start = createElement(Button, null, "Get started");

export const pinnedFootStates = defineComponentStates({
  name: "PinnedFoot",
  group: "layout",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "The decision is never hidden: the main action pinned to the foot of a scrolling area, the content scrolling softly under a fade of the surface behind it. On a guided page (the phone only) and in the Day 1 welcome on the phone (navy). It carries the bottom inset itself.",
  component: PinnedFoot,
  notApplicable: {
    ...NOT_INTERACTIVE,
    ...FIXED_CONTENT,
    empty: "Always holds an action.",
    "long text": "Holds buttons; their own labels handle length.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "On the page", props: { pin: "always", children: start } },
    { label: "On navy, a pop-up's foot", props: { pin: "always", surface: "inverse", inset: "lg", children: start } },
  ],
});
