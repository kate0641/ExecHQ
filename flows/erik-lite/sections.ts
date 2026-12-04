import type { IconName } from "@/components/primitives/Icon";
import { liteHref } from "./href";

/**
 * Erik Lite's sections (Erik, 3 Dec): Home, then the Main Hub's five, Eric 12/2's, reworked for
 * the phone one at a time. They live on one page, Home's, picked by `?tab=`, so the menu reaches
 * them all without a new route. Home is where she lands.
 */
export type SectionId = "home" | "insights" | "presence" | "advisor" | "library" | "profile";

export const SECTIONS: readonly { id: SectionId; label: string; detail: string; icon: IconName }[] = [
  { id: "home", label: "Home", detail: "What’s on tap today", icon: "home" },
  { id: "insights", label: "Insights & Opportunities", detail: "Matched to your goals", icon: "lightbulb" },
  { id: "presence", label: "Presence & Signal Data", detail: "Where you stand", icon: "trend-up" },
  { id: "advisor", label: "Workshop", detail: "Write pitches and posts", icon: "spark" },
  { id: "library", label: "Content Library", detail: "Everything you’ve made", icon: "folder" },
  { id: "profile", label: "Profile", detail: "You and your settings", icon: "person" },
];

export const isSection = (id: string | null): id is SectionId => SECTIONS.some((s) => s.id === id);

/** Where a section lives: Home's page, with the section named. */
export function sectionHref(id: SectionId): string {
  const home = liteHref("homepage", "concept-4b");
  return id === "home" ? home : `${home}?tab=${id}`;
}
