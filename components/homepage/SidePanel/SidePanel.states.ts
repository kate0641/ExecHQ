import { createElement } from "react";
import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { SidePanel } from "./SidePanel";

const p = (text: string) => createElement("p", { className: "ehome__empty" }, text);
const list = (...rows: string[]) =>
  createElement(
    "ul",
    { className: "side-panel__demo-list" },
    rows.map((r) => createElement("li", { key: r }, r))
  );

const upcoming = { id: "demo-upcoming", heading: "Upcoming", count: 2, children: list("AdTech Measurement Forum · Jan 15", "The Commercial Strategy Summit · Feb 1") };
const awaiting = { id: "demo-awaiting", heading: "Awaiting Feedback", count: 1, children: list("Pitch to the Marketing Leaders podcast"), footer: createElement("a", { className: "link", href: "#" }, "View all") };

export const sidePanelStates = defineComponentStates({
  name: "SidePanel",
  group: "layout",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "A narrow panel beside the page's main column, holding short lists one under another, each under its heading with a count. On the desktop's Home it holds Upcoming and Awaiting Feedback, beside Your Next Moves. The lists inside keep their own rows and buttons.",
  component: SidePanel,
  notApplicable: {
    hover: "The panel does nothing on hover; what it holds carries its own.",
    focus: "The panel takes no focus; what it holds carries its own ring.",
    active: "Nothing on the panel itself is pressed.",
    disabled: "There is nothing on the panel itself to turn off.",
    loading: "What it lists is kept on the device; there is nothing to wait for.",
    error: "Nothing on it can fail.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — Upcoming and Awaiting Feedback", props: { sections: [upcoming, awaiting] } },
    {
      label: "Empty — nothing in either",
      props: {
        sections: [
          { ...upcoming, count: 0, children: p("Nothing here yet. Save a pitch with a deadline and it lands here, soonest first.") },
          { ...awaiting, count: 0, footer: undefined, children: p("What you send, post or go to waits here for you to say how it went.") },
        ],
      },
    },
    {
      label: "Long text",
      props: {
        sections: [
          { ...upcoming, heading: "Upcoming deadlines for the pitches you saved", children: list("The Retail Media and Commerce Marketing Leadership Summit for Regional Directors · Jan 15") },
          awaiting,
        ],
      },
    },
  ],
});
