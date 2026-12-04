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
import { addOwn, desktopDeadlines, removeOwn, replaceDeadlines, toggleSaved, useHome, type DesktopDeadline } from "@/flows/execengine-mvp/store";
import { LISTED, isSection, sectionHref, type SectionId } from "@/flows/execengine-mvp/sections";
import { HomeToday } from "@/flows/execengine-mvp/phone/home/PhoneHome";
import { initials } from "@/flows/execengine-mvp/phone/MvpMenu";
import { Workshop } from "@/flows/execengine-mvp/phone/workshop/Workshop";
import { GrowthAdvisorTab } from "./GrowthAdvisorTab";
import { InsightsTab } from "./InsightsTab";
import { LibraryTab } from "./LibraryTab";
import { sampleWritten, type WrittenItem } from "./written";
import { PresenceTab, type PresenceGo } from "./PresenceTab";
import { ProfileTab } from "./ProfileTab";

const ERIC_TABS_ID = "eric-sections";

const ME = "Profile and settings";

/** Where a button sent her: the Workshop on a target, opportunities of a kind, a folder, or a draft
 *  she wrote to open again. */
type Sent = PresenceGo | { tab: "library"; kind?: "pitch" | "thought-leadership" } | { tab: "advisor"; reopen: string };

/**
 * ExecEngine MVP on the desktop: the Main Hub's rail (Eric 12/2), with Home first, Erik Lite's
 * Home, where she lands. Profile is her initials at the top right, as on the phone. The section
 * is named in the address (`?tab=`), so Erik's links between sections work here too. What she
 * saves, adds and puts on her deadlines is kept in the MVP's one store, which the phone reads too.
 * Home is the phone's for now: its desktop layout comes in stage 2.
 */
export function DesktopFrame() {
  const params = useSearchParams();
  const router = useRouter();
  const asked = params.get("folder");
  // The Library's two kinds: what the Growth Advisor writes.
  const known = asked === "pitch" || asked === "thought-leadership" ? asked : null;
  const tabParam = params.get("tab");
  const ericTab: SectionId = isSection(tabParam) ? tabParam : known ? "library" : "home";
  const setEricTab = (id: SectionId) => router.push(sectionHref(id), { scroll: false });
  // The rail closes to its icons, so the tab's content gets the width.
  const [railOpen, setRailOpen] = useState(true);
  // Where a button on Presence sent her: the Pitch Builder on a target, or opportunities of a kind.
  const [sent, setSent] = useState<Sent | null>(null);
  // What she saved, added and put on her deadlines: the MVP's one store.
  const home = useHome();
  const saved = home.saved;
  const own = home.own;
  const deadlines = desktopDeadlines(home);
  const setDeadlines = (next: DesktopDeadline[] | ((all: DesktopDeadline[]) => DesktopDeadline[])) =>
    replaceDeadlines(typeof next === "function" ? next(deadlines) : next);
  // What she wrote in the Growth Advisor and saved: the Content Library lists it, newest first.
  // Joined with the Workshop's drafts in stage 5.
  const loop = useLoop();
  const [written, setWritten] = useState<WrittenItem[]>(() => sampleWritten(loop.today));
  // Saving puts a draft at the top; saving one already there updates it in place of the old one.
  const keep = (item: WrittenItem) => setWritten((all) => [item, ...all.filter((w) => w.id !== item.id)]);
  // A win she chose to add: Presence opens its form with it.
  const [addWin, setAddWin] = useState<string | null>(null);

  /** A button opens another tab, set up for it, and focus moves to its heading, or to the part of
   *  it the button named. */
  function go(to: Sent | { tab: "presence" }, focusId = "eric-panel-heading") {
    setSent(to.tab === "presence" ? null : to);
    // The Workshop reads what it's for from the address, as on the phone: an opportunity
    // (`&opp=`) or where it's going (`&target=`).
    if (to.tab === "advisor" && !("reopen" in to)) {
      const query = to.from ? `&opp=${encodeURIComponent(to.from)}` : to.target ? `&target=${encodeURIComponent(to.target)}` : "";
      router.push(`${sectionHref("advisor")}${query}`, { scroll: false });
    } else setEricTab(to.tab);
    const workshop = to.tab === "advisor" && !("reopen" in to) && focusId === "eric-panel-heading";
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
      <div className="playbook-rail eric-rail" id="eric-rail">
        <header className="playbook-page__header eric-rail__head">
          <h1 className="playbook-page__title eric-logo" id={TITLE_ID} tabIndex={-1}>
            <Logo />
          </h1>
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
        </header>
        <LibraryTabs
          tabs={LISTED}
          value={section.id}
          onChange={(id) => {
            setSent(null);
            setEricTab(id as SectionId);
          }}
          label={ERIC_COPY.tabsLabel}
          idBase={ERIC_TABS_ID}
          orientation="vertical"
          className="eric-tabs"
        />
      </div>
      {/* Profile is her initials at the top right, as on the phone (Kate, 4 Dec). */}
      <Link href={sectionHref("profile")} className="lite-bar__me mvp-desk__me" aria-label={ME} aria-current={section.id === "profile" ? "page" : undefined}>
        <span aria-hidden="true">{initials(loop.account.name, loop.account.lastName)}</span>
      </Link>
      <div role="tabpanel" id={`${ERIC_TABS_ID}-panel`} aria-labelledby={section.id === "profile" ? undefined : `${ERIC_TABS_ID}-tab-${section.id}`} aria-label={section.id === "profile" ? section.label : undefined} className="eric-panel">
        {section.id === "home" ? (
          <div className="mvp-desk__home">
            <HomeToday />
          </div>
        ) : section.id === "presence" ? (
          <PresenceTab headingId="eric-panel-heading" onGo={go} openWin={addWin} onOpenedWin={() => setAddWin(null)} />
        ) : section.id === "advisor" ? (
          sent?.tab === "advisor" && "reopen" in sent ? (
            // A draft she wrote here before, opened again from the Library: the Growth Advisor's
            // studio, until the Library joins its drafts with the Workshop's in stage 5.
            <GrowthAdvisorTab
              key={sent.reopen}
              headingId="eric-panel-heading"
              reopen={written.find((w) => w.id === sent.reopen)}
              today={loop.today}
              onSave={keep}
            />
          ) : (
            // Erik Lite's Workshop, at every size.
            <div className="mvp-desk__workshop">
              <Workshop key={`${params.get("target")}-${params.get("opp")}`} />
            </div>
          )
        ) : section.id === "insights" ? (
          <InsightsTab headingId="eric-panel-heading" onPitch={(o) => go({ tab: "advisor", target: o.pitch, from: o.id })} onTalk={() => go({ tab: "advisor" })} onWrite={(target) => go({ tab: "advisor", target })} welcome={null} saved={saved} onToggleSave={toggleSaved} deadlines={deadlines} onDeadlines={setDeadlines} />
        ) : section.id === "profile" ? (
          <ProfileTab headingId="eric-panel-heading" onPresence={() => go({ tab: "presence" })} />
        ) : section.id === "library" ? (
          <LibraryTab
            headingId="eric-panel-heading"
            key={(sent?.tab === "library" && sent.kind) || "library"}
            initialKind={(sent?.tab === "library" && sent.kind) || known || undefined}
            saved={saved}
            own={own}
            written={written}
            onAdd={addOwn}
            onRemove={removeOwn}
            onMake={() => go({ tab: "advisor" })}
            onOpenWritten={(id) => go({ tab: "advisor", reopen: id }, "studio-draft-heading")}
            onOpenInsights={() => go({ tab: "insights" })}
          />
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

