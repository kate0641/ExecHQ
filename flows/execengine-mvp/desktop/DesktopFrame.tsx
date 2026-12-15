"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { Icon } from "@/components/primitives/Icon";
import { Logo } from "@/components/primitives/Logo";
import { TITLE_ID } from "@/flows/playbook/usePlaybookPage";
import { useLoop } from "@/lib/loop-store";
import { DESKTOP_COPY } from "@/mock/desktop";
import { LISTED, insightsHref, isSection, sectionHref, workshopHref, type SectionId } from "@/flows/execengine-mvp/sections";
import { HomeToday } from "@/flows/execengine-mvp/phone/home/PhoneHome";
import { initials } from "@/components/navigation/MenuBar";
import { Workshop } from "@/flows/execengine-mvp/phone/workshop/Workshop";
import { InsightsTab } from "./InsightsTab";
import { MvpLibrary } from "./MvpLibrary";
import { PresenceTab, type PresenceGo } from "./PresenceTab";
import { MvpProfile } from "@/flows/execengine-mvp/profile/MvpProfile";

const DESKTOP_TABS_ID = "desk-sections";

const ME = "Profile and settings";

/** Where a button sends her: the Workshop on a target or an opportunity, or another section. */
type Sent = PresenceGo | { tab: "presence" | "library" };

/**
 * ExecEngine MVP on the desktop: the Main Hub's rail, with Home first, the Lite experiment's
 * Home, where she lands, under a top bar as on the phone: the logo at the left, so the menu
 * opens under it and is open when she arrives, and Profile as her initials at the right. The section
 * is named in the address (`?tab=`), so the links between sections work here too. What she
 * saves, adds and puts on her deadlines is kept in the MVP's one store, which the phone reads too.
 */
export function DesktopFrame() {
  const params = useSearchParams();
  const router = useRouter();
  const tabParam = params.get("tab");
  const tab: SectionId = isSection(tabParam) ? tabParam : "home";
  const setTab = (id: SectionId) => router.push(sectionHref(id), { scroll: false });
  // The rail closes to its icons, so the tab's content gets the width.
  const [railOpen, setRailOpen] = useState(true);
  const loop = useLoop();
  // A win she chose to add: Presence opens its form with it.
  const [addWin, setAddWin] = useState<string | null>(null);

  /** A button opens another tab, set up for it, and focus moves to its heading, or to the part of
   *  it the button named. */
  function go(to: Sent, focusId = "desk-panel-heading") {
    // The Workshop reads what it's for from the address, as on the phone: an opportunity
    // (`&opp=`) or where it's going (`&target=`).
    if (to.tab === "advisor") {
      const here = params.get("tab");
      router.push(workshopHref({ opp: to.from, target: to.target, from: here && isSection(here) ? here : "home" }), { scroll: false });
    } else if (to.tab === "insights" && to.kind === "event") {
      // An events move opens Insights on its Attend filter.
      router.push(insightsHref("attend"), { scroll: false });
    } else setTab(to.tab);
    const workshop = to.tab === "advisor" && focusId === "desk-panel-heading";
    setArrived((n) => ({ n: n.n + 1, id: workshop ? "ework-heading" : focusId }));
  }
  // Once the tab it opened has rendered, focus moves to where it was sent.
  // The address changes a moment after the button is pressed, so it waits for the tab to show.
  const [arrived, setArrived] = useState({ n: 0, id: "desk-panel-heading" });
  const handled = useRef(0);
  const where = params.toString();
  useEffect(() => {
    if (!arrived.n || handled.current === arrived.n) return;
    const target = document.getElementById(arrived.id);
    if (!target) return;
    handled.current = arrived.n;
    if (!target.matches("a, button, input, [tabindex]")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [arrived, where]);

  const section = LISTED.find((t) => t.id === tab) ?? { id: "profile" as const, label: "Profile" };

  return (
    <div className={["playbook-page playbook-page--c2 playbook-page--rail playbook-page--desk mvp-desk", railOpen ? null : "is-rail-closed"].filter(Boolean).join(" ")}>
      {/* The top bar: the button that opens and closes the menu, then the logo, at the left; her
          initials at the right. The button sits at the top, where most apps put it (15 Dec). */}
      <header className="mvp-desk__bar">
        <button
          type="button"
          className="desk-rail__toggle mvp-desk__rail-toggle"
          aria-expanded={railOpen}
          aria-controls="desk-rail"
          onClick={() => setRailOpen((open) => !open)}
        >
          <Icon name="sidebar" size={20} />
          <span className="u-visually-hidden">{railOpen ? DESKTOP_COPY.closeRail : DESKTOP_COPY.openRail}</span>
        </button>
        <h1 className="mvp-desk__logo" id={TITLE_ID} tabIndex={-1}>
          <Logo size="xl" />
        </h1>
        {/* Profile is her initials at the top right, as on the phone. */}
        <Link href={sectionHref("profile")} className="lite-bar__me mvp-desk__me" aria-label={ME} aria-current={section.id === "profile" ? "page" : undefined}>
          <span aria-hidden="true">{initials(loop.account.name, loop.account.lastName)}</span>
        </Link>
      </header>
      <div className="playbook-rail desk-rail" id="desk-rail">
        <LibraryTabs
          tabs={LISTED}
          value={section.id}
          onChange={(id) => setTab(id as SectionId)}
          label={DESKTOP_COPY.tabsLabel}
          idBase={DESKTOP_TABS_ID}
          orientation="vertical"
          className="desk-tabs"
        />
      </div>
      <div role="tabpanel" id={`${DESKTOP_TABS_ID}-panel`} aria-labelledby={section.id === "profile" ? undefined : `${DESKTOP_TABS_ID}-tab-${section.id}`} aria-label={section.id === "profile" ? section.label : undefined} className="desk-panel">
        {section.id === "home" ? (
          <div className="mvp-desk__home">
            <HomeToday />
          </div>
        ) : section.id === "presence" ? (
          <PresenceTab headingId="desk-panel-heading" onGo={go} openWin={addWin} onOpenedWin={() => setAddWin(null)} />
        ) : section.id === "workshop" ? (
          // The Lite experiment's Workshop, at every size.
          <div className="mvp-desk__workshop">
            <Workshop key={`${params.get("target")}-${params.get("opp")}-${params.get("draft")}`} />
          </div>
        ) : section.id === "insights" ? (
          <InsightsTab headingId="desk-panel-heading" welcome={null} />
        ) : section.id === "profile" ? (
          <MvpProfile layout="web" headingId="desk-panel-heading" onPresence={() => go({ tab: "presence" })} />
        ) : section.id === "library" ? (
          <MvpLibrary key={`${params.get("show") ?? "all"}-${params.get("open")}`} headingId="desk-panel-heading" show={params.get("show")} open={params.get("open")} onMake={() => go({ tab: "advisor" })} />
        ) : (
          <div className="desk-coming">
            <h2 className="desk-panel__heading">{section.label}</h2>
            <p className="desk-section__text">{DESKTOP_COPY.comingNext(section.label)}</p>
          </div>
        )}
      </div>
    </div>
  );
}

