import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { DeadlineList } from "./DeadlineList";

const noop = () => {};
const base = {
  items: [
    { id: "adtech", month: "Jan", day: 15, name: "AdTech Measurement Forum", what: "Talk proposals due Fri 15 January 2027", left: "5 weeks left" },
    { id: "summit", month: "Feb", day: 1, name: "The Commercial Strategy Summit", what: "Call for proposals closes Mon 1 February 2027", left: "8 weeks left" },
  ],
  onSubmitted: noop,
  onRemove: noop,
  labels: {
    submitted: "Mark submitted",
    submittedName: (name: string) => `Mark your pitch to ${name} submitted`,
    remove: "Remove",
    removeName: (name: string) => `Remove ${name} from My Deadlines`,
    empty: "Nothing here yet. Save a pitch with a deadline and it lands here, soonest first.",
  },
};

export const deadlineListStates = defineComponentStates({
  name: "DeadlineList",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "My Deadlines: the pitches she saved that have a deadline, soonest first, each with its date as a calendar leaf, what's due and how long is left, then Mark submitted and Remove. Stacked on the phone's Home; side by side on the desktop's Insights.",
  component: DeadlineList,
  notApplicable: {
    hover: "Its buttons carry their own hover; the list itself does nothing on hover.",
    focus: "Its buttons carry their own focus ring; the list itself takes no focus.",
    active: "Its buttons carry their own pressed style.",
    disabled: "Every deadline can be marked submitted or removed.",
    loading: "Her deadlines are hers, kept on the device; there is nothing to wait for.",
    error: "Nothing on it can fail.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — stacked", props: base },
    { label: "Side by side", description: "As on the desktop's Insights.", props: { ...base, layout: "row" as const } },
    { label: "Draft started", props: { ...base, items: [{ ...base.items[0], started: "Draft started" }, base.items[1]] } },
    { label: "Empty — none saved", props: { ...base, items: [] } },
    {
      label: "Long text",
      props: { ...base, items: [{ ...base.items[0], name: "The Retail Media and Commerce Marketing Leadership Summit for Regional Directors" }, base.items[1]] },
    },
  ],
});
