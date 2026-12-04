import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { PRESENCE_LAYOUT_COPY as L } from "@/mock/eric";
import { StatementCard } from "./StatementCard";

const noop = () => {};
const base = {
  heading: "Your Positioning Statement",
  headingId: "statement-card-demo",
  editLabel: L.edit,
  onEdit: noop,
  statement: "I want to move from running campaigns to leading a team.",
  today: "Senior Director, Campaigns",
  headed: "VP of Marketing",
  roadLabels: { today: L.today, headed: L.headed, noToday: L.noToday, noHeaded: L.noAspired },
  latest: { label: L.latest, text: "Your pitch to the Marketing Leaders podcast landed today." },
};

export const statementCardStates = defineComponentStates({
  name: "StatementCard",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "Her Positioning Statement on a navy card: her sentence, her role today and the role she is aiming for with a dotted road between them that loops once like a bee in flight, and her latest step. The road draws itself in as the page opens; with reduced motion it is simply there. It shows no place on the road.",
  component: StatementCard,
  notApplicable: {
    disabled: "Edit is always there: her statement can always be changed.",
    loading: "Written from what she said; there is nothing to wait for.",
    error: "Nothing on it can fail.",
    filled: NOT_AN_INPUT,
    active: "Edit is a text link, which shows its own states in TextLink.",
  },
  variants: [
    { label: "Default", props: base },
    { label: "Suggested role", description: "The role she is aiming for came from her role today, not from her.", props: { ...base, suggested: L.suggested } },
    { label: "Empty — nothing said yet", props: { ...base, statement: undefined, today: "", headed: "" } },
    {
      label: "Long text",
      props: {
        ...base,
        statement: "I want to move from running campaigns across three regions to leading the whole marketing function, with a seat in the quarterly planning room.",
        today: "Senior Director, Integrated Campaigns and Brand Partnerships, EMEA",
        headed: "Chief Marketing Officer, Global",
      },
    },
    { label: "Edit — hover", props: { ...base, demo: "hover" } },
    { label: "Edit — focus", props: { ...base, demo: "focus" } },
  ],
});
