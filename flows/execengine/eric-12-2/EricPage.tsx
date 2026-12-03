"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { Logo } from "@/components/primitives/Logo";
import { TITLE_ID, usePlaybookPage } from "@/flows/playbook/usePlaybookPage";
import { useViewport } from "@/lib/viewport-context";
import type { ArtifactKind } from "@/mock/loop";
import { TOOL_ORDER } from "@/mock/playbook";
import { ERIC_COPY, ERIC_TABS, type EricTabId, type WelcomePart } from "@/mock/eric";
import type { OwnItem } from "./AddOwn";
import { GrowthAdvisorTab } from "./GrowthAdvisorTab";
import { InsightsTab, type Deadline } from "./InsightsTab";
import { LibraryTab } from "./LibraryTab";
import { PresenceTab, type PresenceGo } from "./PresenceTab";
import { ProfileTab } from "./ProfileTab";
import { showWelcomeAgain, useWelcome, Welcome, WELCOME_HEADING } from "./Welcome";

const ERIC_TABS_ID = "eric-sections";

/** Where a button sent her: the Pitch Builder on a target, opportunities of a kind, or a folder. */
type Sent = PresenceGo | { tab: "library"; kind?: ArtifactKind };

/**
 * ExecEngine, Eric 12/2: the product on the desktop. It began as the Playbook's web layout and
 * has its own flow since 3 Dec. The logo heads a rail of five tabs: Presence & Signal Data,
 * Growth Advisor, Insights & Opportunities, Content Library and Profile. A folder named in the
 * address (`?folder=`) opens on the Content Library. What she does here lasts across the tabs:
 * what she saved, added, put on her deadlines and the sources she stopped. It is designed for the
 * web so far; the phone and tablet versions are to come, and until then they say so.
 */
function EricPageInner() {
  // Her drafts, and where each opens, are the Playbook's.
  const p = usePlaybookPage("concept-2");
  const params = useSearchParams();
  const asked = params.get("folder") as ArtifactKind | null;
  const known = asked && TOOL_ORDER.includes(asked) ? asked : null;
  const [ericTab, setEricTab] = useState<EricTabId>(known ? "library" : "presence");
  // The rail closes to its icons, so the tab's content gets the width.
  const [railOpen, setRailOpen] = useState(true);
  // Where a button on Presence sent her: the Pitch Builder on a target, or opportunities of a kind.
  const [sent, setSent] = useState<Sent | null>(null);
  // What she saved in Insights: the Content Library lists it too.
  const [saved, setSaved] = useState<string[]>([]);
  const toggleSave = (id: string) => setSaved((all) => (all.includes(id) ? all.filter((x) => x !== id) : [id, ...all]));
  // What she added to the library herself, her deadlines, and the sources she stopped.
  const [own, setOwn] = useState<OwnItem[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [dropped, setDropped] = useState<string[]>([]);
  // The welcome: her first visits, until she closes it.
  const [welcomeShown, closeWelcome] = useWelcome();

  /** A button opens another tab, set up for it, and focus moves to its heading, or to the part of
   *  it the button named. */
  function go(to: Sent | { tab: "presence" }, focusId = "eric-panel-heading") {
    setSent(to.tab === "presence" ? null : to);
    setEricTab(to.tab);
    setArrived((n) => ({ n: n.n + 1, id: focusId }));
  }
  // Once the tab it opened has rendered, focus moves to where it was sent.
  const [arrived, setArrived] = useState({ n: 0, id: "eric-panel-heading" });
  useEffect(() => {
    if (!arrived.n) return;
    const target = document.getElementById(arrived.id);
    if (!target) return;
    if (!target.matches("a, button, input, [tabindex]")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [arrived]);

  /** A line of the welcome opens what it describes. */
  function openPart(part: WelcomePart) {
    if (part === "signals") go({ tab: "presence" }, "presence-where");
    else if (part === "goals") go({ tab: "presence" }, "who-goals-heading");
    else if (part === "positioning") go({ tab: "library", kind: "positioning" });
    else go({ tab: "insights" });
  }

  const section = ERIC_TABS.find((t) => t.id === ericTab) ?? ERIC_TABS[0];

  return (
    <div className={["playbook-page playbook-page--c2 playbook-page--rail playbook-page--eric", railOpen ? null : "is-rail-closed"].filter(Boolean).join(" ")}>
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
          tabs={ERIC_TABS}
          value={section.id}
          onChange={(id) => {
            setSent(null);
            setEricTab(id as EricTabId);
          }}
          label={ERIC_COPY.tabsLabel}
          idBase={ERIC_TABS_ID}
          orientation="vertical"
          className="eric-tabs"
        />
      </div>
      <div role="tabpanel" id={`${ERIC_TABS_ID}-panel`} aria-labelledby={`${ERIC_TABS_ID}-tab-${section.id}`} className="eric-panel">
        {section.id === "presence" ? (
          <PresenceTab
            headingId="eric-panel-heading"
            onGo={go}
            welcome={
              welcomeShown ? (
                <Welcome
                  onOpen={openPart}
                  onClose={() => {
                    closeWelcome();
                    setArrived((n) => ({ n: n.n + 1, id: "eric-panel-heading" }));
                  }}
                />
              ) : null
            }
          />
        ) : section.id === "advisor" ? (
          <GrowthAdvisorTab key={(sent?.tab === "advisor" && sent.target) || "advisor"} headingId="eric-panel-heading" initialTarget={sent?.tab === "advisor" ? sent.target : undefined} />
        ) : section.id === "insights" ? (
          <InsightsTab key={(sent?.tab === "insights" && sent.kind) || "insights"} headingId="eric-panel-heading" initialKind={sent?.tab === "insights" ? sent.kind : undefined} onPitch={(target) => go({ tab: "advisor", target })} saved={saved} onToggleSave={toggleSave} deadlines={deadlines} onDeadlines={setDeadlines} dropped={dropped} onDropped={setDropped} />
        ) : section.id === "profile" ? (
          <ProfileTab
            headingId="eric-panel-heading"
            onPresence={() => go({ tab: "presence" })}
            onShowWelcome={() => {
              showWelcomeAgain();
              go({ tab: "presence" }, WELCOME_HEADING);
            }}
          />
        ) : section.id === "library" ? (
          <LibraryTab
            headingId="eric-panel-heading"
            items={p.empty ? [] : p.all}
            key={(sent?.tab === "library" && sent.kind) || "library"}
            initialKind={(sent?.tab === "library" && sent.kind) || known || undefined}
            artifactHref={p.artifactHref}
            saved={saved}
            own={own}
            onAdd={(item) => setOwn((all) => [...all, item])}
            onRemove={(id) => setOwn((all) => all.filter((x) => x.id !== id))}
            onMake={() => go({ tab: "advisor" })}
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

/** The phone and tablet, until their versions are designed: what this is, and a way to the web
 *  layout from where she is. */
function NotYet() {
  const { viewport, setViewport } = useViewport();
  const N = ERIC_COPY.notYet;
  return (
    // The Main Hub's class hides the navigation and the chat bar here too: no chat in V1.
    <div className="destination-stub playbook-page--eric">
      <h1 className="destination-stub__heading">{N.heading}</h1>
      <p className="destination-stub__body">{N.body(viewport === "tablet" ? "tablet" : "phone")}</p>
      <Button variant="secondary" onClick={() => setViewport("web")}>
        {N.show}
      </Button>
    </div>
  );
}

function EricPageSized() {
  return useViewport().viewport === "web" ? <EricPageInner /> : <NotYet />;
}

// `?folder=` is read from the address, which needs a Suspense boundary or a full page load stays blank.
export function EricPage() {
  return (
    <Suspense fallback={null}>
      <EricPageSized />
    </Suspense>
  );
}

export default EricPage;
