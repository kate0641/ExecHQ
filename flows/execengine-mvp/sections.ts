import type { IconName } from "@/components/primitives/Icon";
import { conceptHref } from "@/lib/manifest";

/**
 * ExecEngine MVP's sections: Home, where she lands, then the Main Hub's five, the Growth Advisor
 * as Erik's Workshop. One page holds them all, picked by `?tab=`, so a link can open any of them
 * on the phone or the desktop alike. Profile is reached from her initials at the top right, not
 * from the rail or the menu's list.
 */
export type SectionId = "home" | "insights" | "presence" | "advisor" | "library" | "profile";

export const SECTIONS: readonly { id: SectionId; label: string; detail: string; icon: IconName }[] = [
  { id: "home", label: "Home", detail: "What’s on tap today", icon: "home" },
  { id: "insights", label: "Insights & Opportunities", detail: "Matched to your goals", icon: "lightbulb" },
  { id: "advisor", label: "Workshop", detail: "Write pitches and posts", icon: "spark" },
  { id: "presence", label: "Presence & Signal Data", detail: "Where you stand", icon: "trend-up" },
  { id: "library", label: "Content Library", detail: "Everything you’ve made", icon: "folder" },
  { id: "profile", label: "Profile", detail: "You and your settings", icon: "person" },
];

/** The sections listed in the rail and the menu: all but Profile, which her initials open. */
export const LISTED = SECTIONS.filter((s) => s.id !== "profile");

export const isSection = (id: string | null): id is SectionId => SECTIONS.some((s) => s.id === id);

/** The MVP's one page. */
export const MVP_HREF = conceptHref("execengine-mvp", "home");

/**
 * The Workshop, set up for what she is making: an opportunity (`opp`) or where it's going
 * (`target`). `from` is the section that sent her, so the Workshop can offer the way back.
 */
export function workshopHref({ opp, target, from }: { opp?: string; target?: string; from?: SectionId }): string {
  const query = [opp ? `opp=${encodeURIComponent(opp)}` : target ? `target=${encodeURIComponent(target)}` : "", from && from !== "advisor" ? `from=${from}` : ""]
    .filter(Boolean)
    .map((q) => `&${q}`)
    .join("");
  return `${sectionHref("advisor")}${query}`;
}

/** Where a section lives: the MVP's page, with the section named. */
export function sectionHref(id: SectionId): string {
  return id === "home" ? MVP_HREF : `${MVP_HREF}?tab=${id}`;
}
