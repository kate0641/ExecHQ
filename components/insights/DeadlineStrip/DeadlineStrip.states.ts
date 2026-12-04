import { createElement } from "react";
import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { DeadlineStrip } from "./DeadlineStrip";

const noop = () => {};
const base = {
  heading: "Your deadlines",
  headingId: "deadline-strip-demo",
  items: [
    { id: "adtech", due: "Jan 15", name: "AdTech Measurement Forum" },
    { id: "summit", due: "Feb 1", name: "The Commercial Strategy Summit" },
  ],
  onToggle: noop,
  onContinue: noop,
  onRemove: noop,
  labels: { started: "Draft started", empty: "Save a pick with a deadline and it shows here.", remove: (name: string) => `Remove ${name} from your deadlines` },
};

export const deadlineStripStates = defineComponentStates({
  name: "DeadlineStrip",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "Her deadlines across the top of Insights: one chip each, its date and name, soonest first. Pressing one opens its card under the strip; once a draft is started, it says so and goes on with the draft. The cross takes it off her deadlines.",
  component: DeadlineStrip,
  notApplicable: {
    active: "The chips have no pressed style; pressing one opens its card, which is the feedback.",
    disabled: "Every deadline can be opened and removed.",
    loading: "Her deadlines are hers, kept on the device; there is nothing to wait for.",
    error: "Nothing on it can fail.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default", props: base },
    { label: "Hover", props: { ...base, demo: "hover" as const } },
    { label: "Focus", props: { ...base, demo: "focus" as const } },
    {
      label: "One opened",
      description: "Its card shows under the strip.",
      props: { ...base, openId: "adtech", opened: createElement("p", { className: "eric-section__text" }, "The AdTech Measurement Forum's card, with Mark submitted and Remove.") },
    },
    { label: "Draft started", props: { ...base, items: [{ ...base.items[0], started: true }, base.items[1]] } },
    { label: "Empty — none saved", props: { ...base, items: [] } },
    {
      label: "Long text",
      props: { ...base, items: [{ id: "long", due: "Mar 30", name: "The Retail Media and Commerce Marketing Leadership Summit for Regional Directors" }, ...base.items] },
    },
  ],
});
