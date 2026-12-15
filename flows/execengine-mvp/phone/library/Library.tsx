"use client";

import { kindOf } from "@/flows/execengine-mvp/phone/workshop/kinds";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { CloseButton } from "@/components/primitives/CloseButton";
import { Sheet } from "@/components/layout/Sheet";
import { ConfirmDialog } from "@/components/layout/ConfirmDialog";
import { Button } from "@/components/primitives/Button";
import { Input } from "@/components/form/Input";
import { VersionHistory } from "@/components/playbook/VersionHistory";
import { VERSION_COPY } from "@/mock/playbook";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { AddOwn, type OwnItem } from "@/flows/execengine-mvp/desktop/AddOwn";
import { publisherName } from "@/mock/briefing";
import { INSIGHTS_COPY, LIBRARY_PANE_COPY, OPPORTUNITIES } from "@/mock/desktop";
import { useAwaiting } from "@/flows/execengine-mvp/phone/home/awaiting";
import { useDayBar } from "@/flows/execengine-mvp/phone/home/day-bar";
import { dayDate, onDay, type DoneItem } from "@/flows/execengine-mvp/phone/home/home-days";
import { addOwn, markSubmitted, removeOwn, renameOwn, restoreVersion, toggleDraft, toggleSaved, useHome, type LogEntry, type SavedDraft } from "@/flows/execengine-mvp/store";
import { LogChat, stillWaiting } from "@/flows/execengine-mvp/phone/home/LogChat";
import { feedItem, type FeedItem } from "@/flows/execengine-mvp/phone/insights/feed";
import { profileFileId, removeProfileFile, useProfileFiles } from "@/flows/execengine-mvp/phone/profile-files";
import { sectionHref, workshopHref } from "@/flows/execengine-mvp/sections";
import { StepActions } from "@/components/onboarding/StepActions";

/**
 * The Content Library on the phone, from the 12/2 direction's reading pane. One list, newest
 * first (her files from setting up last), with search and a chip a kind: what she wrote in the Workshop and kept (Drafts), what
 * she sent, posted or went to and hasn't logged (Awaiting Feedback, with Log what happened on the
 * row), what she has logged, what she saved from the feed, and what she added herself. Tapping a
 * row opens it full screen, with what she can do with it at the foot. Home's View all opens it on
 * Awaiting Feedback (`&show=awaiting`).
 */

const A = LIBRARY_PANE_COPY.add;

export const LIB_COPY = {
  heading: "Content Library",
  lead: (n: number) => `${n} ${n === 1 ? "thing" : "things"} you’ve written, sent, saved or added.`,
  make: "Make something new",
  search: "Search your library",
  filters: "Show",
  all: "All",
  empty: "Nothing here yet. What you write in the Workshop, send, save from Insights or add yourself lands here.",
  none: "Nothing here matches.",
  noneQuery: (q: string) => `Nothing matches “${q}”.`,
  logIt: "Log what happened",
  logItName: (title: string) => `Log what happened: ${title}`,
  close: "Close",
  copy: "Copy text",
  copied: "Copied to your clipboard.",
  remove: "Remove from Library",
  removed: (title: string) => `Removed “${title}” from your Library.`,
  /** A draft goes back to the Workshop, at its revise step. */
  continueIt: "Continue in Workshop",
  continueName: (title: string) => `Continue in Workshop: ${title}`,
  /** A pitch with no deadline is marked submitted here, as one with a deadline is in Upcoming. */
  sentIt: "Sent it?",
  markSubmitted: "Mark as submitted",
  markSubmittedName: (name: string) => `Mark your pitch to ${name} as submitted`,
  /** A version she isn't looking at is shown here, over the draft. */
  showingVersion: (n: number) => `Showing version ${n}.`,
  /** Her own things can be renamed. */
  rename: "Rename",
  renameName: (title: string) => `Rename ${title}`,
  renameLabel: "Name",
  renameSave: "Save",
  renameCancel: "Cancel",
  renameMissing: "Give it a name.",
  renamed: (title: string) => `Renamed “${title}”.`,
  /** Asked every time, before anything is removed. */
  ask: {
    heading: (row: Row) =>
      row.kind === "draft"
        ? "Remove this draft?"
        : row.kind === "profile" || (row.kind === "own" && row.own.kind === "file")
          ? "Remove this file?"
          : row.kind === "own"
            ? "Remove this link?"
            : row.kind === "saved"
              ? "Remove this pick?"
              : "Remove this?",
    body: (row: Row) =>
      `“${row.title}” will be gone from your Library. This can’t be undone.${row.kind === "profile" ? " What ExecEngine filled in from it stays." : ""}`,
    confirm: "Remove",
    cancel: "Keep it",
  },
  awaiting: "Awaiting feedback",
  saved: "Saved",
  draft: "Draft",
  loggedTag: "Logged",
  yours: "Yours",
  fromSetup: "From setting up",
  kept: (on: number) => `Kept ${onDay(on)}`,
  logged: "What you logged",
  yourDraft: "Your draft",
  nothingSaid: "Logged, with every question skipped.",
  draftOf: (target: string, on?: number) => `Draft · ${target}${on ? ` · kept ${onDay(on)}` : ""}`,
  pitch: "Pitch this",
  writeIt: "Write it",
  visit: "Visit site",
  startFrom: "Start from",
  whyFits: "Why it fits",
  fromOnboarding: "File · Your resume and LinkedIn",
  profileLead: "ExecEngine reads it for your record.",
  profileBody: "You added this when you set up ExecEngine. It reads it for what you’ve done, so your statement, your pitches and your Next Moves start from your record. Change your files from your Positioning Statement.",
  toStatement: "Go to your Positioning Statement",
};

export type Filter = "all" | "drafts" | "awaiting" | "logged" | "saved" | "own";
export const FILTERS: { id: Filter; label: string; icon?: IconName }[] = [
  { id: "all", label: LIB_COPY.all },
  { id: "drafts", label: "Drafts", icon: "document" },
  { id: "awaiting", label: "Awaiting Feedback", icon: "clock" },
  { id: "logged", label: "Logged", icon: "check" },
  { id: "saved", label: "Saved", icon: "bookmark" },
  { id: "own", label: "Yours", icon: "attach" },
];
/** Every tab always shows, with its count, so she sees where things will go even when one is empty. */
const ALWAYS: readonly Filter[] = ["all", "drafts", "awaiting", "logged", "saved", "own"];
export const shownFilter = (id: Filter, current: Filter, count: (f: Filter) => number) => ALWAYS.includes(id) || id === current || count(id) > 0;
export const isFilter = (v: string | null): v is Filter => FILTERS.some((f) => f.id === v);

const DONE_ICON: Record<DoneItem["kind"], IconName> = { pitch: "send", post: "linkedin", event: "people" };
const TARGET_ICON: Record<string, IconName> = { "LinkedIn post": "linkedin", Stages: "mic", Shows: "mic", Press: "document" };
const DONE_TAG: Record<DoneItem["kind"], { kind: RowTag["kind"]; word: string }> = {
  pitch: { kind: "pitch", word: "Pitch" },
  post: { kind: "post", word: "Post" },
  event: { kind: "attend", word: "Event" },
};
const KIND_TAG = { Post: "post", Pitch: "pitch", Press: "press" } as const;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** "Pitch · sent Dec 20" → "Sent Dec 20": the label row already says Pitch. */
const whenOf = (detail: string) => cap(detail.split(" · ").slice(1).join(" · ") || detail);

/** The label row of a Library card: the action card's own (dot, kind, status). */
export function RowLabel({ tag }: { tag: RowTag }) {
  return (
    <span className={`action-card__top library-card__top${tag.kind ? ` action-card--kind-${tag.kind}` : ""}`}>
      {tag.kind ? <span className="action-card__dot" aria-hidden="true" /> : null}
      <span className="action-card__label">
        <span className="action-card__type">{tag.word}</span>
        {tag.status ? <span className="action-card__notice">{tag.status}</span> : null}
      </span>
    </span>
  );
}

/** One row: what it is, and what it holds for its full view. */
/** A card's label row, as on Home's cards: the kind's dot and word, then where it stands in label blue
 *  ("• Pitch · Awaiting feedback"). No kind, no dot: her own files show their word alone. */
export type RowTag = { kind?: "read" | "pitch" | "post" | "attend" | "press"; word: string; status?: string };
export type Row = { id: string; filter: Exclude<Filter, "all">; icon: IconName; eyebrow: string; tag: RowTag; when?: string; title: string; lead: string } & (
  | { kind: "draft"; draft: SavedDraft }
  | { kind: "done"; done: DoneItem; log?: LogEntry; /** The draft she wrote for it, kept with it. */ draft?: SavedDraft }
  | { kind: "saved"; item: FeedItem }
  | { kind: "own"; own: OwnItem }
  | { kind: "profile"; name: string }
);

/** A saved id as the feed knows it, or an opportunity the feed doesn't carry (a LinkedIn one). */
function savedItem(id: string): FeedItem | undefined {
  const found = feedItem(id);
  if (found) return found;
  const opp = OPPORTUNITIES.find((o) => o.id === id);
  return opp ? { kind: "pitch", id, opp } : undefined;
}

function savedRow(item: FeedItem): Row {
  const base = { id: item.id, filter: "saved" as const, kind: "saved" as const, item };
  const saved = LIB_COPY.saved;
  if (item.kind === "read")
    return { ...base, icon: "book", eyebrow: `Read · ${publisherName(item.read.publisherId)}`, tag: { kind: "read", word: "Read", status: saved }, when: publisherName(item.read.publisherId), title: item.read.title, lead: item.read.reason };
  if (item.kind === "pitch")
    return { ...base, icon: "send", eyebrow: `Opportunity · ${INSIGHTS_COPY.opportunities.kinds[item.opp.kind]}`, tag: { kind: "pitch", word: "Pitch", status: saved }, when: INSIGHTS_COPY.opportunities.kinds[item.opp.kind], title: item.opp.name, lead: item.opp.why };
  if (item.kind === "post") return { ...base, icon: "linkedin", eyebrow: "Post idea", tag: { kind: "post", word: "Post", status: saved }, title: item.post.title, lead: item.post.why };
  return { ...base, icon: "calendar", eyebrow: `Event · ${item.event.where}`, tag: { kind: "attend", word: "Event", status: saved }, when: item.event.where, title: item.event.name, lead: item.event.why };
}

/** Everything in her Library, one row each, for the phone's list and the desktop's reading pane:
 *  her files from onboarding, what she added, the drafts she kept in the Workshop, what she sent
 *  (awaiting feedback, or logged) and what she saved from the feed. */
export function useLibraryRows(): Row[] {
  const home = useHome();
  const awaiting = useAwaiting();
  const files = useProfileFiles();
  // A draft she sent goes with what she sent: one entry, out of Drafts and into Awaiting Feedback,
  // then Logged, with what she logs about it under the draft.
  const draftFor = (done: DoneItem) => home.drafts.find((d) => d.id === done.draft || (d.opp !== undefined && done.id === `submitted-${d.opp}`));
  const sent = new Set(awaiting.map((done) => draftFor(done)?.id).filter(Boolean));
  // An event she saved and then went to is one entry: what she went to, awaiting feedback.
  const went = new Set(awaiting.map((done) => done.saved).filter(Boolean));
  // Newest first: what she sent, posted, went to or drafted, by the day she did it; then what she
  // saved, the latest save first; then what she added herself; her files from setting up last.
  const made = [
    ...home.drafts.filter((draft) => !sent.has(draft.id)).map((draft) => ({ day: draft.on ?? home.day, row: draftRow(draft) })),
    ...awaiting.map((done) => ({ day: done.on, row: doneRow(done) })),
  ].sort((a, b) => b.day - a.day);
  function draftRow(draft: SavedDraft): Row {
    return {
      id: draft.id,
      filter: "drafts",
      kind: "draft",
      draft,
      icon: TARGET_ICON[draft.target] ?? "document",
      eyebrow: LIB_COPY.draftOf(kindOf(draft.target), draft.on),
      tag: { kind: KIND_TAG[kindOf(draft.target)], word: kindOf(draft.target), status: LIB_COPY.draft },
      when: draft.on ? LIB_COPY.kept(draft.on) : undefined,
      title: draft.title,
      lead: draft.paragraphs[0] ?? "",
    };
  }
  function doneRow(done: DoneItem): Row {
    const log = home.logs[done.id];
    return {
      id: done.id,
      filter: log ? "logged" : "awaiting",
      kind: "done",
      done,
      log,
      draft: draftFor(done),
      icon: DONE_ICON[done.kind],
      eyebrow: done.detail,
      tag: { ...DONE_TAG[done.kind], status: log ? LIB_COPY.loggedTag : LIB_COPY.awaiting },
      when: whenOf(done.detail),
      title: done.title,
      // Awaiting feedback is said once, in the label row; a logged one shows what she said.
      lead: log ? (log.lines[0]?.said ?? LIB_COPY.nothingSaid) : "",
    };
  }
  return [
    ...made.map((m) => m.row),
    ...[...home.saved].reverse().flatMap((id) => {
      const item = went.has(id) ? undefined : savedItem(id);
      return item ? [savedRow(item)] : [];
    }),
    ...[...home.own].reverse().map(
      (own): Row => ({
        id: own.id,
        filter: "own",
        kind: "own",
        own,
        icon: own.kind === "file" ? "attach" : "link",
        eyebrow: `${own.kind === "file" ? A.fileKind : A.linkKind} · ${A.pill}`,
        tag: { word: own.kind === "file" ? A.fileKind : A.linkKind, status: LIB_COPY.yours },
        title: own.title,
        lead: own.note || own.tags.join(" · ") || own.source,
      })
    ),
    ...files.map(
      (name): Row => ({
        id: profileFileId(name),
        filter: "own",
        kind: "profile",
        name,
        icon: /\.pdf$/i.test(name) ? "document" : "image",
        eyebrow: LIB_COPY.fromOnboarding,
        tag: { word: "File", status: LIB_COPY.fromSetup },
        title: name,
        lead: LIB_COPY.profileLead,
      })
    ),
  ];
}

/** A draft in full, with Mark as submitted when it was for an opportunity, and the versions
 *  before this one under it: she can look at any, and bring one back. */
function DraftBody({ draft }: { draft: SavedDraft }) {
  const home = useHome();
  const versions = [...(draft.versions ?? []), { title: draft.title, paragraphs: draft.paragraphs, on: draft.at ?? draft.on ?? home.day, what: draft.what }];
  const latest = versions.length;
  const [showing, setShowing] = useState(latest);
  const [said, setSaid] = useState("");
  const shown = versions[Math.min(showing, latest) - 1];
  const opp = draft.opp ? OPPORTUNITIES.find((o) => o.id === draft.opp) : undefined;
  const sent = opp ? home.deadlines.some((d) => d.id === opp.id && d.submitted) : false;
  return (
    <>
      {showing !== latest ? <p className="ework-draft__changed">{LIB_COPY.showingVersion(showing)}</p> : null}
      <div className="ework-draft__doc">
        {shown.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {opp && !sent ? (
        <p className="elib-view__sent">
          {LIB_COPY.sentIt}{" "}
          <Button
            variant="secondary"
            size="sm"
            aria-label={LIB_COPY.markSubmittedName(opp.name)}
            // The draft moves to Awaiting Feedback with the pitch; the green bar says so.
            onClick={() => markSubmitted(opp.id)}
          >
            {LIB_COPY.markSubmitted}
          </Button>
        </p>
      ) : null}
      <output className="u-visually-hidden">{said}</output>
      {latest > 1 ? (
        <VersionHistory
          className="elib-view__versions"
          versions={versions.map((v, i) => ({ n: i + 1, when: onDay(v.on), what: v.what ?? (i === 0 ? "First draft" : VERSION_COPY.number(i + 1)) }))}
          showing={Math.min(showing, latest)}
          onView={setShowing}
          onRestore={(n) => {
            restoreVersion(draft.id, n - 1, VERSION_COPY.restoredWhat(n));
            setShowing(latest + 1);
            setSaid(VERSION_COPY.restored(n));
            // The button she pressed is gone: focus goes to the first of the list's buttons.
            requestAnimationFrame(() => document.querySelector<HTMLElement>(".elib-view__versions button")?.focus());
          }}
        />
      ) : null}
    </>
  );
}

/** Her own file or link, renamed: Rename opens the name in a field, with Save and Cancel. */
function RenameOwn({ own }: { own: OwnItem }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(own.title);
  const [tried, setTried] = useState(false);
  const [said, setSaid] = useState("");
  // Focus goes to the field as it opens, and back to Rename as it closes: what had it is gone.
  const box = useRef<HTMLDivElement>(null);
  const wasEditing = useRef(false);
  useEffect(() => {
    if (editing) box.current?.querySelector("input")?.focus({ preventScroll: true });
    else if (wasEditing.current) box.current?.querySelector("button")?.focus({ preventScroll: true });
    wasEditing.current = editing;
  }, [editing]);
  return <div ref={box}>{renameParts()}</div>;
  function renameParts() {
  if (!editing)
    return (
      <p className="elib-view__rename">
        <button type="button" className="link link--standalone" aria-label={LIB_COPY.renameName(own.title)} onClick={() => setEditing(true)}>
          <Icon name="edit" size={16} />
          {LIB_COPY.rename}
        </button>
        <output className="u-visually-hidden">{said}</output>
      </p>
    );
  return (
    <form
      className="elib-view__rename-form"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (!name.trim()) return;
        renameOwn(own.id, name.trim());
        setSaid(LIB_COPY.renamed(name.trim()));
        setEditing(false);
      }}
    >
      <Input
        label={LIB_COPY.renameLabel}
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={tried && !name.trim() ? LIB_COPY.renameMissing : undefined}
      />
      <StepActions
        className="who-box__actions"
        size="sm"
        secondaryLabel={LIB_COPY.renameCancel}
        onSecondary={() => {
          setName(own.title);
          setTried(false);
          setEditing(false);
        }}
        primaryLabel={LIB_COPY.renameSave}
        primaryType="submit"
      />
    </form>
  );
  }
}

/** Keys that hold no words she would search for. */
const NOT_SEARCHED = new Set(["id", "icon", "filter", "kind", "opp", "on", "href", "image", "url"]);

/** Every word in a row, for search: the title and two lines, and also a draft's full text, a
 *  file's tags and note, and what she logged. */
function wordsIn(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || value === null || value === undefined || typeof value === "boolean") return "";
  if (Array.isArray(value)) return value.map(wordsIn).join(" ");
  if (typeof value === "object")
    return Object.entries(value as Record<string, unknown>)
      .filter(([key]) => !NOT_SEARCHED.has(key))
      .map(([, v]) => wordsIn(v))
      .join(" ");
  return "";
}

/** Whether a row matches what she typed, already trimmed and lower-cased. */
export function rowMatches(row: Row, q: string): boolean {
  return !q || wordsIn(row).toLowerCase().includes(q);
}

/** The question before anything is removed. */
export function RemoveAsk({ row, onRemove, onKeep }: { row: Row | null; onRemove: (row: Row) => void; onKeep: () => void }) {
  return (
    <ConfirmDialog
      open={row !== null}
      tone="danger"
      heading={row ? LIB_COPY.ask.heading(row) : ""}
      body={row ? LIB_COPY.ask.body(row) : ""}
      confirm={LIB_COPY.ask.confirm}
      cancel={LIB_COPY.ask.cancel}
      onConfirm={() => row && onRemove(row)}
      onCancel={onKeep}
    />
  );
}

/** Removes a row from her Library: a draft, a saved pick, something she added, or a file. */
export function removeRow(row: Row) {
  if (row.kind === "draft") toggleDraft(row.draft);
  else if (row.kind === "saved") toggleSaved(row.id);
  else if (row.kind === "own") removeOwn(row.id);
  else if (row.kind === "profile") removeProfileFile(row.name);
}

export function Library({ show, open }: { show?: string | null; open?: string | null }) {
  useDayBar();
  const home = useHome();
  const [filter, setFilter] = useState<Filter>(isFilter(show ?? null) ? (show as Filter) : "all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(open ?? null);
  const [logging, setLogging] = useState<DoneItem | null>(null);
  const [adding, setAdding] = useState(false);
  const [said, setSaid] = useState("");
  const rows = useLibraryRows();
  const count = (f: Filter) => (f === "all" ? rows.length : rows.filter((r) => r.filter === f).length);
  const q = query.trim().toLowerCase();
  const shown = rows.filter((r) => (filter === "all" || r.filter === filter) && rowMatches(r, q));
  const opened = rows.find((r) => r.id === openId) ?? null;

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // A prototype: where the clipboard is refused, it still says what would happen.
    }
    setSaid(LIB_COPY.copied);
  }

  const [asking, setAsking] = useState<Row | null>(null);
  function remove(row: Row) {
    removeRow(row);
    setAsking(null);
    setOpenId(null);
    setSaid(LIB_COPY.removed(row.title));
  }

  return (
    <div className="ehome elib elib--mvp">
      <header className="ehome__head">
        <h1 className="ehome__greeting">{LIB_COPY.heading}</h1>
        <p className="ehome__on-tap">{LIB_COPY.lead(rows.length)}</p>
        <div className="elib__head-actions">
          <Link className="btn btn--primary btn--sm" href={workshopHref({ from: "library" })}>
            <Icon name="plus" size={16} />
            {LIB_COPY.make}
          </Link>
          <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => setAdding(true)}>
            <Icon name="upload" size={16} />
            {A.button}
          </Button>
        </div>
      </header>
      <output className="u-visually-hidden" aria-live="polite">
        {said}
      </output>

      {rows.length === 0 ? (
        <p className="ehome__empty">{LIB_COPY.empty}</p>
      ) : (
        <div className="elib__body">
          <div className="library-search__field elib__search">
            <Icon name="search" size={20} className="library-search__icon" />
            <input
              type="search"
              aria-label={LIB_COPY.search}
              placeholder={LIB_COPY.search}
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="field__control library-search__input"
            />
          </div>
          <LibraryTabs
            tabs={FILTERS.filter((f) => shownFilter(f.id, filter, count)).map((f) => ({ id: f.id, label: f.label, count: count(f.id) }))}
            value={filter}
            onChange={(id) => setFilter(id as Filter)}
            label={LIB_COPY.filters}
            idBase="elib-filters"
            className="efeed__tabs"
          />
          <div role="tabpanel" id="elib-filters-panel" aria-labelledby={`elib-filters-tab-${filter}`}>

          {shown.length ? (
            <ul className="elib__list list-gap--cards" aria-label={LIB_COPY.heading}>
              {shown.map((row) => (
                <li key={row.id} className={`elib__row library-card elib__row--${row.filter}`}>
                  <div className="elib__text">
                    <RowLabel tag={row.tag} />
                    <button type="button" className="elib__open library-card__title" aria-haspopup="dialog" onClick={() => setOpenId(row.id)}>
                      {row.title}
                    </button>
                    {row.when ? <p className="library-card__when">{row.when}</p> : null}
                    {row.lead ? <p className="elib__lead library-card__lead">{row.lead}</p> : null}
                    {row.kind === "done" && (!row.log || stillWaiting(row.log)) ? (
                      <Button variant="secondary" size="sm" className="elib__log" aria-haspopup="dialog" aria-label={LIB_COPY.logItName(row.title)} onClick={() => setLogging(row.done)}>
                        {LIB_COPY.logIt}
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ehome__empty">{q ? LIB_COPY.noneQuery(query.trim()) : LIB_COPY.none}</p>
          )}
          </div>
        </div>
      )}

      <Sheet open={opened !== null} onClose={() => setOpenId(null)} label={opened?.title ?? ""} size="full" className="elib-view elib-view--mvp">
        {opened ? <View row={opened} onClose={() => setOpenId(null)} onCopy={copy} onRemove={setAsking} onLog={(d) => { setOpenId(null); setLogging(d); }} /> : null}
      </Sheet>

      <RemoveAsk row={asking} onRemove={remove} onKeep={() => setAsking(null)} />

      <Sheet open={adding} onClose={() => setAdding(false)} label={A.heading}>
        {adding ? (
          <AddOwn
            today={dayDate(home.day)}
            onCancel={() => setAdding(false)}
            onAdd={(item) => {
              addOwn(item);
              setAdding(false);
              setFilter("own");
              setQuery("");
              setSaid(A.added(item.title));
            }}
          />
        ) : null}
      </Sheet>

      {logging ? <LogChat item={logging} onClose={() => setLogging(null)} /> : null}
    </div>
  );
}

/** One thing in full, on the phone: what it is, all of it, and what she can do with it, at the foot. */
function View({
  row,
  onClose,
  onCopy,
  onRemove,
  onLog,
}: {
  row: Row;
  onClose: () => void;
  onCopy: (text: string) => void;
  onRemove: (row: Row) => void;
  onLog: (done: DoneItem) => void;
}) {
  const { body, foot } = rowParts(row, { onCopy, onRemove, onLog });
  return (
    <>
      <div className="ehome-takeover__bar ework-draft__bar">
        <RowLabel tag={row.tag} />
        <CloseButton className="ehome-sheet__close" label={LIB_COPY.close} onClick={onClose} />
      </div>
      <div className="ehome-takeover__body">
        <h2 className="ehome-takeover__title">{row.title}</h2>
        {row.when ? <p className="library-card__when">{row.when}</p> : null}
        {body}
      </div>
      {foot ? <div className="ehome-takeover__foot elib-view__foot">{foot}</div> : null}
    </>
  );
}

/** One thing in full, for the phone's full screen and the desktop's reading pane: all of it, and
 *  what she can do with it. */
export function rowParts(
  row: Row,
  { onCopy, onRemove, onLog }: { onCopy: (text: string) => void; onRemove: (row: Row) => void; onLog: (done: DoneItem) => void }
): { body: ReactNode; foot: ReactNode } {
  let body: ReactNode;
  let foot: ReactNode;
  // Remove is a text link, at the left of what she can do with it.
  const removeButton = (
    <button type="button" className="link link--standalone elib-view__remove" onClick={() => onRemove(row)}>
      {LIB_COPY.remove}
    </button>
  );

  if (row.kind === "draft") {
    body = <DraftBody key={row.draft.id} draft={row.draft} />;
    foot = (
      <>
        {removeButton}
        <Link
          className="btn btn--secondary btn--md"
          href={workshopHref({ draft: row.draft.id, opp: row.draft.opp, from: "library" })}
          aria-label={LIB_COPY.continueName(row.draft.title)}
        >
          {LIB_COPY.continueIt}
        </Link>
        <Button onClick={() => onCopy(`${row.draft.title}\n\n${row.draft.paragraphs.join("\n\n")}`)}>{LIB_COPY.copy}</Button>
      </>
    );
  } else if (row.kind === "done") {
    const draft = row.draft;
    const status = row.log ? (
      <div className="elib-view__log">
        <h3 className="elib-view__sub">{LIB_COPY.logged}</h3>
        {row.log.lines.length ? (
          <dl>
            {row.log.lines.map((line) => (
              <div key={line.ask}>
                <dt>{line.ask}</dt>
                <dd>{line.said}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="ehome-takeover__desc">{LIB_COPY.nothingSaid}</p>
        )}
      </div>
    ) : (
      <p className="ehome-takeover__desc">{LIB_COPY.awaiting}. Log how it went, and it’s kept here with it.</p>
    );
    body = draft ? (
      <>
        {status}
        <div className="elib-view__draft">
          <h3 className="elib-view__sub">{LIB_COPY.yourDraft}</h3>
          <p className="elib-view__draft-title">{draft.title}</p>
          <div className="ework-draft__doc">
            {draft.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </>
    ) : (
      status
    );
    const copyDraft = draft ? (
      <Button variant={row.log ? "primary" : "secondary"} onClick={() => onCopy(`${draft.title}\n\n${draft.paragraphs.join("\n\n")}`)}>
        {LIB_COPY.copy}
      </Button>
    ) : null;
    foot = row.log && !stillWaiting(row.log) ? copyDraft : (
      <>
        {copyDraft}
        <Button onClick={() => onLog(row.done)}>{LIB_COPY.logIt}</Button>
      </>
    );
  } else if (row.kind === "profile") {
    body = <p className="ehome-takeover__desc">{LIB_COPY.profileBody}</p>;
    foot = (
      <>
        {removeButton}
        <Link className="btn btn--primary btn--md" href={sectionHref("presence")}>
          {LIB_COPY.toStatement}
        </Link>
      </>
    );
  } else if (row.kind === "own") {
    const own = row.own;
    body = (
      <>
        <p className="ehome-takeover__desc">{own.source}</p>
        {own.tags.length ? (
          // Words, not chips: tags aren't tapped here.
          <p className="ehome-takeover__desc">
            <span className="u-visually-hidden">{A.meta.tags}: </span>
            {own.tags.join(" · ")}
          </p>
        ) : null}
        <p className="ehome-takeover__desc">{own.note || A.noNote}</p>
        <p className="elib-view__note">{A.later}</p>
        <RenameOwn key={own.id} own={own} />
      </>
    );
    foot = (
      <>
        {removeButton}
        {own.kind === "link" ? <Button onClick={() => onCopy(own.source)}>{A.copyLink}</Button> : null}
      </>
    );
  } else {
    const item = row.item;
    const why = (text: string) => (
      <p className="feed-card__why">
        <b>{LIB_COPY.whyFits}</b>
        {text}
      </p>
    );
    if (item.kind === "read") {
      body = (
        <>
          <p className="ehome-takeover__desc">{item.read.standfirst}</p>
          {why(item.read.reason)}
        </>
      );
      foot = removeButton;
    } else if (item.kind === "pitch") {
      body = (
        <>
          <p className="ehome-takeover__desc">{item.opp.description}</p>
          {why(item.opp.why)}
          {item.opp.deadline ? <p className="ehome-move__date">{item.opp.deadline}</p> : null}
        </>
      );
      foot = (
        <>
          {removeButton}
          <Link className="btn btn--primary btn--md" href={workshopHref({ opp: item.opp.id, from: "library" })}>
            {LIB_COPY.pitch}
          </Link>
        </>
      );
    } else if (item.kind === "post") {
      body = (
        <>
          {why(item.post.why)}
          <p className="ehome-takeover__desc">
            <b>{LIB_COPY.startFrom}:</b> “{item.post.opener}”
          </p>
        </>
      );
      foot = (
        <>
          {removeButton}
          <Link className="btn btn--primary btn--md" href={workshopHref({ target: "LinkedIn post", from: "library" })}>
            {LIB_COPY.writeIt}
          </Link>
        </>
      );
    } else {
      body = (
        <>
          <p className="ehome-takeover__desc">{item.event.value}</p>
          {why(item.event.why)}
          <p className="ehome-move__date">
            {item.event.date} · {item.event.where}
          </p>
        </>
      );
      foot = (
        <>
          {removeButton}
          <a className="btn btn--primary btn--md" href={item.event.site} target="_blank" rel="noopener noreferrer">
            {LIB_COPY.visit}
          </a>
        </>
      );
    }
  }

  return { body, foot };
}
