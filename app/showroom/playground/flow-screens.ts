/**
 * Every screen of a flow, for the playground's every-screen view: each page of the ExecEngine
 * MVP and the Admin Dashboard MVP in its own frame, so a review sees them all at once.
 *
 * Each screen is the real page opened with the query it reads (`?tab=` on the MVP).
 */
export interface FlowScreen {
  id: string;
  label: string;
  /** What to know about it: where it opens from, what changes it. */
  note?: string;
  /** The flow's own query, without `frame` or `full`. */
  query?: string;
  /** Show the whole length of the page in one phone. */
  full?: boolean;
}

export interface FlowScreens {
  flow: string;
  concept: string;
  title: string;
  screens: readonly FlowScreen[];
}

export const FLOW_SCREENS: readonly FlowScreens[] = [
  {
    flow: "execengine-mvp",
    concept: "home",
    title: "ExecEngine MVP",
    screens: [
      { id: "home", label: "Home", full: true },
      { id: "insights", label: "Insights & Opportunities", query: "tab=insights", full: true },
      { id: "workshop", label: "Workshop", query: "tab=workshop", full: true },
      { id: "presence", label: "Presence & Signal Data", query: "tab=presence", full: true },
      { id: "library", label: "Content Library", query: "tab=library", full: true },
      { id: "profile", label: "Profile", query: "tab=profile", full: true },
    ],
  },
  {
    flow: "execengine-mvp",
    concept: "onboarding",
    title: "ExecEngine MVP onboarding",
    screens: [{ id: "welcome", label: "Welcome", note: "The dock's step buttons move through Account and the Positioning Statement." }],
  },
];
