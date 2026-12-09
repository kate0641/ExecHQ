"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { Icon } from "@/components/primitives/Icon";
import { Logo } from "@/components/primitives/Logo";
import { TITLE_ID } from "@/flows/playbook/usePlaybookPage";
import { useLoop } from "@/lib/loop-store";
import { ERIC_COPY } from "@/mock/eric";
import { desktopDeadlines, replaceDeadlines, toggleSaved, useHome, type DesktopDeadline } from "@/flows/execengine-mvp/store";
import { LISTED, insightsHref, isSection, sectionHref, workshopHref, type SectionId } from "@/flows/execengine-mvp/sections";
import { HomeToday } from "@/flows/execengine-mvp/phone/home/PhoneHome";
import { initials } from "@/components/navigation/MenuBar";
import { Workshop } from "@/flows/execengine-mvp/phone/workshop/Workshop";
import { InsightsTab } from "./InsightsTab";
import { MvpLibrary } from "./MvpLibrary";
import { PresenceTab, type PresenceGo } from "./PresenceTab";
import { ProfileTab } from "./ProfileTab";

const ERIC_TABS_ID = "eric-sections";

const ME = "Profile and settings";

/** Where a button sends her: the Workshop on a target or an opportunity, or another section. */
type Sent = PresenceGo | { tab: "presence" | "library" };

/**
 * ExecEngine MVP on the desktop: the Main Hub's rail, with Home first, Erik Lite's
 * Home, where she lands, under a top bar as on the phone: the logo at the left, so the menu
 * opens under it and is open when she arrives, and Profile as her initials at the right. The section
 * is named in the address (`?tab=`), so Erik's links between sections work here too. What she
 * saves, adds and puts on her deadlines is kept in the MVP's one store, which the phone reads too.
 */
export function DesktopFrame() {
  const params = useSearchParams();
  const router = useRouter();
  const tabParam = params.get("tab");
  const ericTab: SectionId = isSection(tabParam) ? tabParam : "home";
  const setEricTab = (id: SectionId) => router.push(sectionHref(id), { scroll: false });
  // The rail closes to its icons, so the tab's content gets the width.
  const [railOpen, setRailOpen] = useState(true);
  // What she saved, added and put on her deadlines: the MVP's one store.
  const home = useHome();
  const saved = home.saved;
  const deadlines = desktopDeadlines(home);
  const setDeadlines = (next: DesktopDeadline[] | ((all: DesktopDeadline[]) => DesktopDeadline[])) =>
    replaceDeadlines(typeof next === "function" ? next(deadlines) : next);
  const loop = useLoop();
  // A win she chose to add: Presence opens its form with it.
  const [addWin, setAddWin] = useState<string | null>(null);

  /** A button opens another tab, set up for it, and focus moves to its heading, or to the part of
   *  it the button named. */
  function go(to: Sent, focusId = "eric-panel-heading") {
    // The Workshop reads what it's for from the address, as on the phone: an opportunity
    // (`&opp=`) or where it's going (`&target=`).
    if (to.tab === "advisor") {
      const here = params.get("tab");
      router.push(workshopHref({ opp: to.from, target: to.target, from: here && isSection(here) ? here : "home" }), { scroll: false });
    } else if (to.tab === "insights" && to.kind === "event") {
      // An events move opens Insights on its Attend filter.
      router.push(insightsHref("attend"), { scroll: false });
    } else setEricTab(to.tab);
    const workshop = to.tab === "advisor" && focusId === "eric-panel-heading";
    setArrived((n) => ({ n: n.n + 1, id: workshop ? "ework-heading" : focusId }));
  }
  // Once the tab it opened has rendered, focus moves to where it was sent.
  // The address changes a moment after the button is pressed, so it waits for the tab to show.
  const [arrived, setArrived] = useState({ n: 0, id: "eric-panel-heading" });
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

  const section = LISTED.find((t) => t.id === ericTab) ?? { id: "profile" as const, label: "Profile" };

  return (
    <div className={["playbook-page playbook-page--c2 playbook-page--rail playbook-page--eric mvp-desk", railOpen ? null : "is-rail-closed"].filter(Boolean).join(" ")}>
      {/* The top bar, as on the phone: the menu's button and the logo at the left, her initials
          at the right. The logo sits at the left so the menu can stay open under it. */}
      <header className="mvp-desk__bar">
        <button
          type="button"
          className="eric-rail__toggle"
          aria-expanded={railOpen}
          aria-controls="eric-rail"
          onClick={() => setRailOpen((open) => !open)}
        >
          <Icon name="sidebar" size={20} />
          <span className="u-visually-hidden">{railOpen ? ERIC_COPY.closeRail : ERIC_COPY.openRail}</span>
        </button>
        <h1 className="mvp-desk__logo" id={TITLE_ID} tabIndex={-1}>
          <Logo />
        </h1>
        {/* Profile is her initials at the top right, as on the phone. */}
        <Link href={sectionHref("profile")} className="lite-bar__me mvp-desk__me" aria-label={ME} aria-current={section.id === "profile" ? "page" : undefined}>
          <span aria-hidden="true">{initials(loop.account.name, loop.account.lastName)}</span>
        </Link>
      </header>
      <div className="playbook-rail eric-rail" id="eric-rail">
        <LibraryTabs
          tabs={LISTED}
          value={section.id}
          onChange={(id) => setEricTab(id as SectionId)}
          label={ERIC_COPY.tabsLabel}
          idBase={ERIC_TABS_ID}
          orientation="vertical"
          className="eric-tabs"
        />
      </div>
      <div role="tabpanel" id={`${ERIC_TABS_ID}-panel`} aria-labelledby={section.id === "profile" ? undefined : `${ERIC_TABS_ID}-tab-${section.id}`} aria-label={section.id === "profile" ? section.label : undefined} className="eric-panel">
        {section.id === "home" ? (
          <div className="mvp-desk__home">
            <HomeToday />
          </div>
        ) : section.id === "presence" ? (
          <PresenceTab headingId="eric-panel-heading" onGo={go} openWin={addWin} onOpenedWin={() => setAddWin(null)} />
        ) : section.id === "workshop" ? (
          // Erik Lite's Workshop, at every size.
          <div className="mvp-desk__workshop">
            <Workshop key={`${params.get("target")}-${params.get("opp")}-${params.get("draft")}`} />
          </div>
        ) : section.id === "insights" ? (
          <InsightsTab headingId="eric-panel-heading" onPitch={(o) => go({ tab: "advisor", target: o.pitch, from: o.id })} onWrite={(target) => go({ tab: "advisor", target })} welcome={null} saved={saved} onToggleSave={toggleSaved} deadlines={deadlines} onDeadlines={setDeadlines} />
        ) : section.id === "profile" ? (
          <ProfileTab headingId="eric-panel-heading" onPresence={() => go({ tab: "presence" })} />
        ) : section.id === "library" ? (
          <MvpLibrary key={`${params.get("show") ?? "all"}-${params.get("open")}`} headingId="eric-panel-heading" show={params.get("show")} open={params.get("open")} onMake={() => go({ tab: "advisor" })} />
        ) : (
          <div className="eric-coming">
            <h2 className="eric-panel__heading">{section.label}</h2>
            <p className="eric-section__text">{ERIC_COPY.comingNext(section.label)}</p>
          </div>
        )}
      </div>
    </div>
  );
}

