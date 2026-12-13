import { defineComponentStates } from "@/components/types";
import { weeklyView } from "@/mock/admin-mvp";
import { COHORTS, trendFor, type TrendView } from "@/mock/enterprise";
import { WeeklyTrend } from "./WeeklyTrend";

const demo = trendFor(COHORTS.demo);

/** The demo with its third week below the minimum, to show the gap. */
const withGap: TrendView = {
  ...demo,
  weeks: demo.weeks.map((week, i) => (i === 2 ? { weekOf: week.weekOf } : week)),
};

/** Half a year of weeks, to show the line staying legible when long. */
const longRun: TrendView = {
  state: "shown",
  weeks: Array.from({ length: 26 }, (_, i) => ({
    weekOf: new Date(Date.UTC(2026, 8, 14 + i * 7)).toISOString().slice(0, 10),
    active: Math.round(520 + 60 * Math.sin(i / 3) - i * 2),
  })),
};

export const weeklyTrendStates = defineComponentStates({
  name: "WeeklyTrend",
  group: "cards",
  feature: "Admin",
  status: "draft",
  flows: ["admin-mvp"],
  description:
    "People active each week since the program started, Monday to Sunday, as fading bars, from the first week on; this week, still going, is darker and its pill says so far. A week below 10 is a gap; below the minimum cohort size it is hidden. Hovering, or the arrow keys, picks a week; the figures are also in a table for screen readers.",
  component: WeeklyTrend,
  notApplicable: {
    focus: "A static page can't hold focus on the plot; focused, the arrow keys pick a week as a hover does (shown).",
    active: "Hovering picks a week; there is nothing to press.",
    disabled: "Not a control.",
    loading: "Figures are in the page already, updated daily: there is nothing to wait for.",
    error: "A week that cannot be shown is a gap with its reason, and a cohort below the minimum hides the trend.",
    filled: "Not an input, so there is nothing to fill in.",
  },
  variants: [
    { label: "Every week — default, the December demo", props: { trend: demo } },
    { label: "Whole weeks only — figures that update weekly (Admin Dashboard MVP)", props: { trend: trendFor(weeklyView(COHORTS.demo).cohort) } },
    { label: "Taller, as on the admin card", props: { trend: demo, height: 240 } },
    { label: "Filling the height it is given", props: { trend: demo, height: "fill" } },
    { label: "A week picked — hover", props: { trend: demo, height: 240, demoWeek: 7 } },
    { label: "A gap where a week was hidden", props: { trend: withGap } },
    { label: "Three weeks in, the pilot", props: { trend: trendFor(COHORTS.pilot) } },
    { label: "Hidden — below the minimum, empty", props: { trend: trendFor(COHORTS.small) } },
    { label: "Half a year — a long run", props: { trend: longRun } },
  ],
});
