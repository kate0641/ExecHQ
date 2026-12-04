"use client";

import { useRouter } from "next/navigation";
import { PresenceTab, type PresenceGo } from "@/flows/execengine-mvp/desktop/PresenceTab";
import { sectionHref } from "@/flows/execengine-mvp/sections";

/**
 * Presence & Signal Data on the tablet and phone: the desktop's, in one column. Her Positioning
 * Statement and its road on top, then her Signal Picture and ExecEngine's read, then Who you are.
 * What it recommends opens the Workshop, or the Insights feed for an event.
 */
export function PhonePresence() {
  const router = useRouter();
  function go(to: PresenceGo) {
    if (to.tab === "insights") return router.push(sectionHref("insights"));
    router.push(to.target ? `${sectionHref("advisor")}&target=${encodeURIComponent(to.target)}` : sectionHref("advisor"));
  }
  return (
    <div className="ehome mvp-presence">
      <PresenceTab headingId="mvp-presence-heading" onGo={go} asPage />
    </div>
  );
}
