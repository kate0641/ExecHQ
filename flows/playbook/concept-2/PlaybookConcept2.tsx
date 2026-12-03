"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { LibraryFolder } from "@/components/playbook/LibraryFolder";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { Icon } from "@/components/primitives/Icon";
import { ToolPicker } from "@/components/playbook/ToolPicker";
import type { LibraryItem } from "@/lib/library";
import { fullDate } from "@/lib/loop";
import { conceptHref } from "@/lib/manifest";
import { useViewport } from "@/lib/viewport-context";
import type { ArtifactKind } from "@/mock/loop";
import { LIBRARY_COPY, POSITIONING_FILTERS, STATUS_FILTERS, TOOL_ORDER, TOOLS } from "@/mock/playbook";
import { Logo } from "@/components/primitives/Logo";
import { ERIC_COPY, ERIC_TABS, type EricTabId, type WelcomePart } from "@/mock/eric";
import { TITLE_ID, useLead, usePlaybookPage } from "../usePlaybookPage";
import { GrowthAdvisorTab } from "./GrowthAdvisorTab";
import type { OwnItem } from "./AddOwn";
import { InsightsTab, type Deadline } from "./InsightsTab";
import { LibraryTab } from "./LibraryTab";
import { PresenceTab, type PresenceGo } from "./PresenceTab";
import { showWelcomeAgain, useWelcome, Welcome, WELCOME_HEADING } from "./Welcome";
import { ProfileTab } from "./ProfileTab";

const F = LIBRARY_COPY.folders;
const OPEN_HEADING = "library-folder-open";
const ALL = "all";
const STATUS_TABS = "library-status";
const ERIC_TABS_ID = "eric-sections";

/** Where a button sent her: the Pitch Builder on a target, opportunities of a kind, or a folder. */
type Sent = PresenceGo | { tab: "library"; kind?: ArtifactKind };

/** "3 · 2 drafts · 1 waiting to hear": how many, and where they stand. */
/**
 * A folder's list under its status as tabs
 *: All, each
 * status the folder holds something in, and Closed always, each with its
 * count. Keyed by folder, so opening another starts on All.
 */
function FolderList({
  items,
  list,
  emptyBody,
  mixed = false,
  action,
}: {
  items: readonly LibraryItem[];
  list: (items: readonly LibraryItem[], options: { folder?: boolean; mixed?: boolean }) => ReactNode;
  emptyBody: string;
  /** Several folders in one list (web's All tab): each row names its folder. */
  mixed?: boolean;
  /** At the right of the bar, or under an empty folder's line: Start (web). */
  action?: ReactNode;
}) {
  const [status, setStatus] = useState(ALL);
  if (items.length === 0)
    return action ? (
      <div className="library-folder-open__empty-start">
        <p className="library-folder-open__empty">{emptyBody}</p>
        {action}
      </div>
    ) : (
      <p className="library-folder-open__empty">{emptyBody}</p>
    );
  // Each status the folder holds, and the last (Closed, or Archived for
  // statements) always, so what she put away can always be found
  //.
  const filters = !mixed && items[0]?.record.kind === "positioning" ? POSITIONING_FILTERS : STATUS_FILTERS;
  const last = filters[filters.length - 1].id;
  const present = filters.filter((s) => s.id === last || items.some((i) => s.states.includes(i.record.state)));
  const inStatus = (id: string) => items.filter((i) => present.find((s) => s.id === id)?.states.includes(i.record.state));
  const chosen = present.find((s) => s.id === status);
  const shown = chosen ? inStatus(chosen.id) : items;
  return (
    <>
      {/* No count over the tabs: All already says how many (designer,
          2026-10-28). Start stays at the bar's right on web. */}
      {action ? <div className="library-folder-open__bar">{action}</div> : null}
      {/* Status as tabs across the folder, the last flush right (designer,
          2026-10-28), in place of a button that dropped into a menu. */}
      <LibraryTabs
        tabs={[{ id: ALL, label: F.all, count: items.length }, ...present.map((s) => ({ id: s.id, label: s.label, count: inStatus(s.id).length }))]}
        value={chosen?.id ?? ALL}
        onChange={setStatus}
        label={F.filter}
        idBase={STATUS_TABS}
        className="library-tabs--spread"
      />
      <div role="tabpanel" id={`${STATUS_TABS}-panel`} aria-labelledby={`${STATUS_TABS}-tab-${chosen?.id ?? ALL}`}>
        {/* A tab with nothing in it, Closed at 0, says so in Kate's words. */}
        {shown.length ? (
          list(shown, mixed ? { mixed: true } : { folder: true })
        ) : (
          <p className="library-folder-open__empty">{F.noneInStatus(chosen?.label ?? F.all)}</p>
        )}
      </div>
    </>
  );
}

/**
 * Playbook, Concept 2 — Starter row. Approved 19 October.
 *
 * On a phone or tablet (tablet follows the phone, Kate 15 Oct) the tools are
 * one row of four that fits the width, each an icon over a short name, so
 * nothing scrolls. Under them, the tool her next plan step needs, as one row
 * (Concept 1's "Next on your plan", brought over 14 Oct). Finding the right
 * tool isn't on the page: it is the advisor's first prompt on the Playbook,
 * "Which tool do I need?" (14 Oct). The library is four folders, one per
 * tool (option A, chosen 11 October), filed by ExecEngine: each says how many it
 * holds, where they stand and when it last changed. The folders are 2×2 and
 * one opens as its own page (`?folder=`), newest first, with a Back to the
 * Playbook (option A with option B's next-step line, Kate, 13 Oct). The
 * magnifying glass beside Library opens search in a sheet, its matches
 * updating as she types, across every folder (14 Oct).
 *
 * On web (option A, Tools rail, Kate 15 Oct) a column down the left holds
 * the title, the four tools as rows with what each makes, then Next on your
 * plan under them, and stays in view as the page scrolls. The rest of the
 * width is the library: a search field beside its heading, the folders as
 * tabs (All first, or the folder `?folder=` names), and the chosen tab's
 * list with how many, the Status menu and, in a folder, its Start.
 *
 * Either way each row is the title, then its status and when she last
 * touched it as a tag; tapping it opens it (14 Oct). A tool or an artifact
 * opens in the Playbook flow (Concept 3, the Interview).
 */
function Concept2Page() {
  const p = usePlaybookPage("concept-2");
  const lead = useLead();
  const compact = useViewport().viewport !== "web";
  const router = useRouter();
  const params = useSearchParams();
  const asked = params.get("folder") as ArtifactKind | null;
  const known = asked && TOOL_ORDER.includes(asked) ? asked : null;
  // A folder named in the address opens on the Content Library.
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

  const folders = TOOL_ORDER.map((kind) => {
    const items = p.all.filter((i) => i.record.kind === kind);
    return {
      kind,
      name: F.names[kind],
      items,
      // The card says when the folder last changed and how much is in it;
      // the open folder breaks it down by status.
      summary: items[0] ? F.lastChange(fullDate(items[0].lastOn)) : F.empty,
      date: items.length ? F.items(items.length) : undefined,
    };
  });

  /** The open folder's card: what the tool makes, and Start across it. */
  const card = (kind: ArtifactKind, level: 1 | 2 | 3) => (
    <LibraryFolder
      as="header"
      tool={kind}
      name={F.names[kind]}
      summary={TOOLS[kind].short}
      headingId={OPEN_HEADING}
      headingLevel={level}
      action={
        <Link href={p.toolHref(kind)} className="btn btn--primary btn--md btn--full">
          {TOOLS[kind].start}
          <Icon name="chevron" size={16} />
        </Link>
      }
    />
  );

  if (!compact) {
    const section = ERIC_TABS.find((t) => t.id === ericTab) ?? ERIC_TABS[0];
    // Eric, 2 Dec: on web the Playbook is ExecEngine's home. The logo heads a column of five
    // tabs; the library is one of them, Content Library.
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

  const openFolder = known ? folders.find((f) => f.kind === known) : undefined;

  // A phone's folder page (option A, chosen 13 Oct): a bar with Back (the
  // name only once, as the title, Kate 13 Oct), a large title and when it
  // last changed, replaced 14 Oct by option A: the tool's card with Start,
  // then how many with the Status menu, then the list.
  if (openFolder) {
    return (
      <div className="playbook-page playbook-page--c2 folder-page">
        <div className="folder-page__bar">
          <Link href={conceptHref("playbook", "concept-2")} className="text-link">
            <Icon name="chevron-left" size={16} />
            {F.backToPlaybook}
          </Link>
        </div>
        {card(openFolder.kind, 1)}
        <FolderList key={openFolder.kind} items={openFolder.items} list={p.list} emptyBody={F.emptyBody(TOOLS[openFolder.kind].name)} />
        {p.sheet}
      </div>
    );
  }

  return (
    <div className="playbook-page playbook-page--c2">
      {p.header}
      <ToolPicker layout="card" lead={lead} hrefFor={(kind) => p.toolHref(kind)} />
      <section className="library" aria-labelledby={p.libraryId}>
        {p.libraryHeader}
        {p.empty ?? (
          <div className="library-folders">
            {folders.map((f) => (
              <LibraryFolder
                key={f.kind}
                tool={f.kind}
                name={f.name}
                summary={f.summary}
                date={f.date}
                dateLabel=""
                // On a phone or tablet a folder is its own page.
                onOpen={() => router.push(`${conceptHref("playbook", "concept-2")}?folder=${f.kind}`)}
              />
            ))}
          </div>
        )}
      </section>
      {p.sheet}
    </div>
  );
}

// The folder page reads `?folder=` from the address, which needs a Suspense
// boundary or a full page load stays blank.
export function PlaybookConcept2() {
  return (
    <Suspense fallback={null}>
      <Concept2Page />
    </Suspense>
  );
}

export default PlaybookConcept2;
