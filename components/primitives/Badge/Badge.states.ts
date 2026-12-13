import { defineComponentStates } from "@/components/types";
import { FIXED_CONTENT, NOT_AN_INPUT, NOT_INTERACTIVE } from "@/components/not-applicable";
import { Badge } from "./Badge";

export const badgeStates = defineComponentStates({
  name: "Badge",
  group: "primitives",
  status: "draft",
  flows: ["execengine-mvp", "admin-mvp"],
  description:
    "Status and metadata label, and the product's tags (Top Move, Awaiting Feedback), Archived beside a status (with its date), and a date tag in sentence case (when). The word is always present, so the badge never depends on color alone to carry meaning.",
  component: Badge,
  notApplicable: {
    ...NOT_INTERACTIVE,
    ...FIXED_CONTENT,
    empty: "Always has a label.",
    "long text": "Labels come from a short fixed set: statuses, groups, flags.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Neutral", props: { children: "Web only" } },
    { label: "With an icon", props: { icon: "star", children: "Top Move" } },
    { label: "When", props: { tone: "when", children: "Oct 6" } },
    { label: "Draft", props: { tone: "draft", srPrefix: "Status:", children: "Draft" } },
    { label: "In review", props: { tone: "in-review", srPrefix: "Status:", children: "In review" } },
    { label: "Approved", props: { tone: "approved", srPrefix: "Status:", children: "Approved" } },
    { label: "Archived", props: { children: "Archived Dec 3" } },
  ],
});
