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
import { ALERT_COPY, ALERT_ORDER, ERIC_COPY, ERIC_TABS, INSIGHTS_COPY, OPPORTUNITIES, SIGNAL_DATA_COPY, VISIT_ALERTS, type EricAlertKind, type EricTabId } from "@/mock/eric";
import { whenPhrase } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import { useOpenWin } from "./open-win";
import type { OwnItem } from "./AddOwn";
import { GrowthAdvisorTab } from "./GrowthAdvisorTab";
import { InsightsTab, type Deadline } from "./InsightsTab";
import { LibraryTab } from "./LibraryTab";
import { PresenceTab, type PresenceGo } from "./PresenceTab";
import { ProfileTab } from "./ProfileTab";
import { CheckIn, Welcome, type TopAlert } from "./Welcome";
import { closeForThisVisit, useEricVisit } from "@/lib/eric-visit";

const ERIC_TABS_ID = "eric-sections";

/** Where a button sent her: the Pitch Builder on a target, opportunities of a kind, or a folder. */
type Sent = PresenceGo | { tab: "library"; kind?: ArtifactKind } | { tab: "advisor"; spark: string };

/**
 * ExecEngine, Eric 12/2: the product on the desktop. It began as the Playbook's web layout and
 * has its own flow since 3 Dec. The logo heads a rail of five tabs: Insights & Opportunities, where
 * she lands, then Presence & Signal Data, Growth Advisor, Content Library and Profile. A folder named in the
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
  const [ericTab, setEricTab] = useState<EricTabId>(known ? "library" : "insights");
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
  // The box on top of Insights & Opportunities: every visit, until she closes it for that visit.
  const visit = useEricVisit();
  // The alert it leads with after her first visit: the most urgent open on this visit. Once she
  // acts on one, the next leads.
  const loop = useLoop();
  const openWin = useOpenWin();
  const [acted, setActed] = useState<EricAlertKind[]>([]);
  const [checkIn, setCheckIn] = useState(false);
  // A win she chose to add here: Presence opens its form with it.
  const [addWin, setAddWin] = useState<string | null>(null);
  const alertKind =
    visit && visit.n > 1
      ? ALERT_ORDER.find(
          (kind) =>
            VISIT_ALERTS[(visit.n - 2) % VISIT_ALERTS.length].includes(kind) &&
            !acted.includes(kind) &&
            (kind !== "win" || openWin.win)
        )
      : undefined;
  const act = (kind: EricAlertKind) => setActed((all) => [...all, kind]);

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

  let alert: TopAlert | null = null;
  if (alertKind === "deadline") {
    const due = OPPORTUNITIES.find((o) => o.id === ALERT_COPY.deadline.opportunity)!;
    const action = INSIGHTS_COPY.feed.pitch[due.pitch];
    alert = {
      kind: "deadline",
      text: ALERT_COPY.deadline.text(due.name, due.deadline ?? ""),
      actions: [{ label: action, name: INSIGHTS_COPY.feed.pitchName(action, due.name), primary: true, onClick: () => (act("deadline"), go({ tab: "advisor", target: due.pitch })) }],
    };
  } else if (alertKind === "win" && openWin.win) {
    const win = openWin.win;
    const SD = SIGNAL_DATA_COPY;
    alert = {
      kind: "win",
      text: win.kind === "post" ? SD.winPost(win.name, whenPhrase(win.on, loop.today)) : SD.winPitch(win.name, whenPhrase(win.on, loop.today), openWin.signal),
      actions: [
        { label: SD.addIt, name: SD.addItName(openWin.signal), primary: true, onClick: () => (setAddWin(win.id), go({ tab: "presence" }, "presence-where")) },
        { label: SD.notNow, name: SD.notNowName(openWin.signal), onClick: openWin.setAside },
      ],
    };
  } else if (alertKind === "checkin") {
    alert = {
      kind: "checkin",
      text: ALERT_COPY.checkin.text,
      actions: [{ label: ALERT_COPY.checkin.action, primary: true, onClick: () => (act("checkin"), setCheckIn(true)) }],
    };
  } else if (alertKind === "news") {
    alert = {
      kind: "news",
      text: ALERT_COPY.news.text,
      actions: [{ label: ALERT_COPY.news.action, primary: true, onClick: () => (act("news"), go({ tab: "library" })) }],
    };
  }

  // On top of Insights & Opportunities, where she lands.
  const welcome = visit && !visit.closed ? (
    <Welcome
      visit={visit.n}
      alert={alert}
      moves={{
        onPitch: (target) => go({ tab: "advisor", target }),
        onSpark: (spark) => go({ tab: "advisor", spark }),
        onSignals: () => go({ tab: "presence" }, "presence-where"),
      }}
      onOpen={openPart}
      onClose={() => {
        closeForThisVisit();
        setArrived((n) => ({ n: n.n + 1, id: "eric-panel-heading" }));
      }}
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
            key={(sent?.tab === "advisor" && ("spark" in sent ? sent.spark : sent.target)) || "advisor"}
            headingId="eric-panel-heading"
            initialTarget={sent?.tab === "advisor" && "target" in sent ? sent.target : undefined}
            initialSpark={sent?.tab === "advisor" && "spark" in sent ? sent.spark : undefined}
          />
        ) : section.id === "insights" ? (
          <InsightsTab key={(sent?.tab === "insights" && sent.kind) || "insights"} headingId="eric-panel-heading" initialKind={sent?.tab === "insights" ? sent.kind : undefined} onPitch={(target) => go({ tab: "advisor", target })} welcome={welcome} saved={saved} onToggleSave={toggleSave} deadlines={deadlines} onDeadlines={setDeadlines} dropped={dropped} onDropped={setDropped} />
        ) : section.id === "profile" ? (
          <ProfileTab headingId="eric-panel-heading" onPresence={() => go({ tab: "presence" })} />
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
