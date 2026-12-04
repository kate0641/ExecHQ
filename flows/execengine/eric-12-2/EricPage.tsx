"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { Logo } from "@/components/primitives/Logo";
import { TITLE_ID } from "@/flows/playbook/usePlaybookPage";
import { useLoop } from "@/lib/loop-store";
import { useViewport } from "@/lib/viewport-context";
import { ERIC_COPY, ERIC_TABS, type EricTabId } from "@/mock/eric";
import type { OwnItem } from "./AddOwn";
import { GrowthAdvisorTab } from "./GrowthAdvisorTab";
import { InsightsTab, type Deadline } from "./InsightsTab";
import { LibraryTab } from "./LibraryTab";
import { sampleWritten, type WrittenItem } from "./written";
import { PresenceTab, type PresenceGo } from "./PresenceTab";
import { ProfileTab } from "./ProfileTab";
import { CheckIn, Welcome } from "./Welcome";
import { useEricVisit } from "@/lib/eric-visit";

const ERIC_TABS_ID = "eric-sections";

/** Where a button sent her: the Pitch Builder on a target, opportunities of a kind, or a folder. */
type Sent = PresenceGo | { tab: "library"; kind?: "pitch" | "thought-leadership" } | { tab: "advisor"; spark: string } | { tab: "advisor"; reopen: string };

/**
 * ExecEngine, Eric 12/2: the product on the desktop. It began as the Playbook's web layout and
 * has its own flow since 3 Dec. The logo heads a rail of five tabs: Insights & Opportunities, where
 * she lands, then Presence & Signal Data, Growth Advisor, Content Library and Profile. A folder named in the
 * address (`?folder=`) opens on the Content Library. What she does here lasts across the tabs:
 * what she saved, added and put on her deadlines. It is designed for the
 * web so far; the phone and tablet versions are to come, and until then they say so.
 */
function EricPageInner() {
  const params = useSearchParams();
  const asked = params.get("folder");
  // The Library's two kinds: what the Growth Advisor writes.
  const known = asked === "pitch" || asked === "thought-leadership" ? asked : null;
  const [ericTab, setEricTab] = useState<EricTabId>(known ? "library" : "insights");
  // The rail closes to its icons, so the tab's content gets the width.
  const [railOpen, setRailOpen] = useState(true);
  // Where a button on Presence sent her: the Pitch Builder on a target, or opportunities of a kind.
  const [sent, setSent] = useState<Sent | null>(null);
  // What she saved in Insights: the Content Library lists it too.
  const [saved, setSaved] = useState<string[]>([]);
  const toggleSave = (id: string) => setSaved((all) => (all.includes(id) ? all.filter((x) => x !== id) : [id, ...all]));
  // What she added to the library herself, and her deadlines.
  const [own, setOwn] = useState<OwnItem[]>([]);
  // What she wrote in the Growth Advisor and saved: the Content Library lists it, newest first.
  const loop = useLoop();
  const [written, setWritten] = useState<WrittenItem[]>(() => sampleWritten(loop.today));
  // Saving puts a draft at the top; saving one already there updates it in place of the old one.
  const keep = (item: WrittenItem) => setWritten((all) => [item, ...all.filter((w) => w.id !== item.id)]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  // The box on top of Insights & Opportunities, in the state the dock picked. It can't be closed.
  const visit = useEricVisit();
  const [checkIn, setCheckIn] = useState(false);
  // What she did from the box in the state the dock picked: the next thing takes its
  // place. A new pick starts again.
  const [passedIn, setPassedIn] = useState<{ state: string | null; ids: string[] }>({ state: null, ids: [] });
  const passed = passedIn.state === visit?.state ? passedIn.ids : [];
  const setPassed = (update: (all: string[]) => string[]) => setPassedIn({ state: visit?.state ?? null, ids: update(passed) });
  // A win she chose to add from the box: Presence opens its form with it.
  const [addWin, setAddWin] = useState<string | null>(null);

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

  /** A link in the welcome opens its part of ExecEngine. */
  function openPart(part: EricTabId) {
    if (part === "presence") go({ tab: "presence" });
    else if (part === "advisor") go({ tab: "advisor" });
    else if (part === "library") go({ tab: "library" });
    else go({ tab: "insights" });
  }

  // On top of Insights & Opportunities, where she lands.
  const welcome = visit ? (
    <Welcome
      state={visit.state}
      actions={{
        onPitch: (o) => go({ tab: "advisor", target: o.pitch, from: o.id }),
        onAddWin: (win) => (setAddWin(win), go({ tab: "presence" }, "presence-where")),
        onCheckIn: () => setCheckIn(true),
        passed,
        onPassed: setPassed,
      }}
      onOpen={openPart}
    />
  ) : null;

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
          <PresenceTab headingId="eric-panel-heading" onGo={go} openWin={addWin} onOpenedWin={() => setAddWin(null)} />
        ) : section.id === "advisor" ? (
          <GrowthAdvisorTab
            key={(sent?.tab === "advisor" && ("spark" in sent ? sent.spark : "reopen" in sent ? sent.reopen : (sent.from ?? sent.target))) || "advisor"}
            headingId="eric-panel-heading"
            initialTarget={sent?.tab === "advisor" && "target" in sent ? sent.target : undefined}
            initialSpark={sent?.tab === "advisor" && "spark" in sent ? sent.spark : undefined}
            initialFrom={sent?.tab === "advisor" && "from" in sent ? sent.from : undefined}
            reopen={sent?.tab === "advisor" && "reopen" in sent ? written.find((w) => w.id === sent.reopen) : undefined}
            today={loop.today}
            onSave={keep}
          />
        ) : section.id === "insights" ? (
          <InsightsTab headingId="eric-panel-heading" onPitch={(o) => go({ tab: "advisor", target: o.pitch, from: o.id })} onTalk={() => go({ tab: "advisor" })} welcome={welcome} saved={saved} onToggleSave={toggleSave} deadlines={deadlines} onDeadlines={setDeadlines} />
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
            onAdd={(item) => setOwn((all) => [...all, item])}
            onRemove={(id) => setOwn((all) => all.filter((x) => x.id !== id))}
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
      <CheckIn open={checkIn} onClose={() => setCheckIn(false)} />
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
