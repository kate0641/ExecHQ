import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { LineChart } from "./LineChart";

const fmt = (n: number) => n.toLocaleString("en-US");
const views = [
  { label: "Fri 4 Dec", short: "Fri", value: 180 },
  { label: "Sat 5 Dec", short: "Sat", value: 410 },
  { label: "Sun 6 Dec", short: "Sun", value: 590 },
  { label: "Mon 7 Dec", short: "Mon", value: 820 },
  { label: "Tue 8 Dec", short: "Tue", value: 960 },
];
const base = {
  heading: "How your post landed",
  headingId: "line-chart-demo",
  subject: "“We stopped counting clicks. Here’s what we count now.”",
  lead: "Views on LinkedIn since you posted it on Fri 4 Dec. Tap a day to see it.",
  points: views,
  readout: (p: { label: string; value: number }) => `${p.label}: ${fmt(p.value)} views in all`,
  facts: "21 reactions · 4 comments · 3 new followers",
  table: { caption: "How your post landed, as a table", labelColumn: "Day", valueColumn: "Views in all" },
  format: fmt,
};

export const lineChartStates = defineComponentStates({
  name: "LineChart",
  group: "cards",
  status: "draft",
  feature: "Home",
  flows: ["execengine-mvp"],
  description:
    "One series as a line in the chart ink, so it needs no legend: the heading names it. Light gridlines at the top, middle and zero. Each point is a wide button that sets the readout above the chart and moves the crosshair to it; the latest is chosen at first. Its numbers are also a hidden table. Her week in review uses it for how her post landed.",
  component: LineChart,
  notApplicable: {
    hover: "Its points are wide, invisible buttons over the line: on the phone, pressing one moves the crosshair, which is the feedback.",
    disabled: "Every point can be read.",
    loading: "The numbers are counted before it is shown.",
    error: "Nothing on it can fail.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — the latest day chosen", props: base },
    { label: "Active — another day chosen", props: { ...base, start: 1 } },
    { label: "Focus", props: { ...base, demo: "focus" as const } },
    { label: "Empty — no views yet", props: { ...base, points: views.map((p) => ({ ...p, value: 0 })), facts: undefined } },
    { label: "Long text", props: { ...base, subject: "“We stopped counting clicks, impressions and last-touch conversions. Here’s what our team counts now, and why the board finally listened.”" } },
  ],
});
