import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { LibraryTabs } from "./LibraryTabs";

const noop = () => {};
const tabs = [
  { id: "all", label: "All", count: 6 },
  { id: "positioning", label: "Positioning", count: 2 },
  { id: "pitch", label: "Pitches", count: 2 },
  { id: "situation-brief", label: "Briefs", count: 1 },
  { id: "thought-leadership", label: "Posts", count: 1 },
];
const base = { tabs, value: "all", onChange: noop, label: "Folders", idBase: "catalogue-library" };

export const libraryTabsStates = defineComponentStates({
  name: "LibraryTabs",
  group: "navigation",
  feature: "Playbook",
  status: "draft",
  flows: ["playbook", "execengine-mvp"],
  description:
    "The library's tabs: on web the folders as a column (All, then one per tool, each with how many it holds), and an open folder's status spread across the width over its cards. Arrow keys move between the tabs and choose; the chosen one is underlined and set in the stronger weight, so the line is never the only cue.",
  component: LibraryTabs,
  notApplicable: {
    disabled: "A folder can always be opened, even empty.",
    loading: "Read from the Loop on her device: there is nothing to wait for.",
    error: "Choosing a tab only shows what is already here: nothing can fail.",
    filled: NOT_AN_INPUT,
    "long text": "The tab names are the four fixed folder names and All.",
  },
  variants: [
    { label: "All chosen — default", props: base },
    { label: "A folder chosen — selected", props: { ...base, value: "pitch" } },
    { label: "Just started: one draft, three empty folders — empty", props: { ...base, tabs: [{ id: "all", label: "All", count: 1 }, { id: "positioning", label: "Positioning", count: 1 }, { id: "pitch", label: "Pitches", count: 0 }, { id: "situation-brief", label: "Briefs", count: 0 }, { id: "thought-leadership", label: "Posts", count: 0 }] } },
    {
      label: "Kinds — the chosen tab's line in its kind's colour (Insights)",
      description: "Each kind's tab, chosen, is underlined in the colour of its cards' left line and label dot: Read blue, Pitch lime, Post green, Attend orange. All keeps the navy line.",
      props: { ...base, value: "attend", tabs: [{ id: "all", label: "All", count: 28 }, { id: "read", label: "Read", count: 7, kind: "read" }, { id: "pitch", label: "Pitch", count: 8, kind: "pitch" }, { id: "post", label: "Post", count: 6, kind: "post" }, { id: "attend", label: "Attend", count: 7, kind: "attend" }] },
    },
    { label: "A column: the folders on web (2026-10-28) — selected", props: { ...base, value: "pitch", orientation: "vertical" as const } },
    { label: "Spread across the width: an open folder's status (2026-10-28)", props: { ...base, tabs: [{ id: "all", label: "All", count: 2 }, { id: "draft", label: "Draft", count: 1 }, { id: "waiting", label: "Waiting to hear", count: 1 }, { id: "closed", label: "Closed", count: 0 }], className: "library-tabs--spread" } },
    { label: "Without counts: the Playbook's sections on web (Eric, 2 Dec) — selected", props: { ...base, value: "presence", orientation: "vertical" as const, label: "ExecEngine", tabs: [{ id: "presence", label: "Presence & Signal Data" }, { id: "advisor", label: "Growth Advisor" }, { id: "insights", label: "Insights & Opportunities" }, { id: "library", label: "Content Library" }, { id: "profile", label: "Profile" }] } },
    { label: "With icons and a line each: the Playbook's sections on web (Eric, 2 Dec) — selected", props: { ...base, value: "presence", orientation: "vertical" as const, label: "ExecEngine", className: "eric-tabs", tabs: [{ id: "presence", label: "Presence & Signal Data", icon: "trend-up" as const, detail: "Where you stand" }, { id: "advisor", label: "Growth Advisor", icon: "spark" as const, detail: "Pitches and Sparks" }, { id: "profile", label: "Profile", icon: "person" as const, detail: "You and your settings" }] } },
    { label: "Hover", props: { ...base, demo: "hover" } },
    { label: "Focus", props: { ...base, demo: "focus" } },
    { label: "Pressed", props: { ...base, demo: "active" } },
  ],
});
