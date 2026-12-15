import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { ColumnChart } from "./ColumnChart";

const read = (p: { label: string; value: number; note?: string }) => `${p.label}: ${p.value} ${p.value === 1 ? "move" : "moves"}${p.note ? `. ${p.note}` : ""}`;
const week = [
  { label: "Thu 3 Dec", short: "Thu", value: 2, note: "Your first check-in, and your Signal Picture" },
  { label: "Fri 4 Dec", short: "Fri", value: 2, note: "Your LinkedIn post, and a read" },
  { label: "Sat 5 Dec", short: "Sat", value: 1, note: "Saved a read on planning season" },
  { label: "Sun 6 Dec", short: "Sun", value: 0 },
  { label: "Mon 7 Dec", short: "Mon", value: 3, note: "A pitch, a comment and a saved event" },
  { label: "Tue 8 Dec", short: "Tue", value: 1, note: "Logged how the podcast pitch went" },
];
const base = {
  heading: "Your week, day by day",
  headingId: "column-chart-demo",
  lead: "Moves you made each day. Tap a day to see it.",
  points: week,
  readout: read,
  table: { caption: "Your week, day by day, as a table", labelColumn: "Day", valueColumn: "Moves" },
};

export const columnChartStates = defineComponentStates({
  name: "ColumnChart",
  group: "cards",
  status: "draft",
  feature: "Home",
  flows: ["execengine-mvp"],
  description:
    "One series as columns in the chart ink, so it needs no legend: the heading names it. Each column is a button, bigger than its mark, that sets the readout above the chart, the phone's version of a hover tooltip; the biggest is chosen at first. Its numbers are also a hidden table. Her week in review uses it for moves by day.",
  component: ColumnChart,
  notApplicable: {
    disabled: "Every column can be read.",
    loading: "Her week is counted before it is shown.",
    error: "Nothing on it can fail.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — the biggest day chosen", props: base },
    { label: "Active — another day chosen", props: { ...base, start: 1 } },
    { label: "With its total as a card — Week in review", props: { ...base, total: { value: 9, label: "moves this week", sub: "Across 5 of your 6 days" } } },
    { label: "Hover", props: { ...base, demo: "hover" as const } },
    { label: "Focus", props: { ...base, demo: "focus" as const } },
    { label: "Empty — a week with no moves", props: { ...base, points: week.map((p) => ({ ...p, value: 0, note: undefined })) } },
    {
      label: "Long text",
      props: { ...base, points: week.map((p, i) => (i === 4 ? { ...p, note: "A pitch to the Marketing Leaders podcast, a comment on Dana Whitfield's post about planning season, and a saved event in London" } : p)) },
    },
  ],
});
