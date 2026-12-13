import { defineComponentStates } from "@/components/types";
import { NumberField } from "./NumberField";

const noop = () => {};
const base = { label: "Podcast appearances", value: "", onChange: noop };

export const numberFieldStates = defineComponentStates({
  name: "NumberField",
  group: "form controls",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "A number she types, with what it counts beside it: label on the left, a short standard text field on the right. Used for the Signal Picture's starting numbers on Home.",
  component: NumberField,
  notApplicable: {
    loading: "Written from local data: there is nothing to wait for.",
    error: "Any whole number is a fine answer, and anything else is simply not kept.",
    active: "A text field has no pressed state: tapping it simply puts the cursor in.",
    disabled: "Every number she can give stays open to change.",
  },
  variants: [
    { label: "Empty — default", props: base },
    { label: "Filled in", props: { ...base, value: "3" } },
    { label: "Followers in the thousands — the same box", props: { ...base, label: "LinkedIn followers", value: "12,400" } },
    { label: "Long text — a long label wraps", props: { ...base, label: "Somewhere you publish: a newsletter, blog or articles" } },
    { label: "Hover", props: { ...base, demo: "hover" as const } },
    { label: "Focus", props: { ...base, demo: "focus" as const } },
  ],
});
