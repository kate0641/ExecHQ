"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Sheet } from "@/components/layout/Sheet";
import { Button } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { AddOwn, type OwnItem } from "@/flows/execengine-mvp/desktop/AddOwn";
import { publisherName } from "@/mock/briefing";
import { INSIGHTS_COPY, LIBRARY_PANE_COPY, OPPORTUNITIES } from "@/mock/eric";
import { useAwaiting } from "@/flows/execengine-mvp/phone/home/awaiting";
import { useDayBar } from "@/flows/execengine-mvp/phone/home/day-bar";
import { dayDate, type DoneItem } from "@/flows/execengine-mvp/phone/home/home-days";
import { addOwn, removeOwn, toggleDraft, toggleSaved, useHome, type LogEntry, type SavedDraft } from "@/flows/execengine-mvp/store";
import { LogChat } from "@/flows/execengine-mvp/phone/home/LogChat";
import { feedItem, type FeedItem } from "@/flows/execengine-mvp/phone/insights/feed";
import { profileFileId, removeProfileFile, useProfileFiles } from "@/flows/execengine-mvp/phone/profile-files";
import { sectionHref } from "@/flows/execengine-mvp/sections";

/**
 * The Content Library on the phone (Erik, 3 Dec), from Eric 12/2's reading pane. One list, newest
 * first, with search and a chip a kind: what she wrote in the Workshop and kept (Drafts), what
 * she sent, posted or went to and hasn't logged (Awaiting Feedback, with Log what happened on the
 * row), what she has logged, what she saved from the feed, and what she added herself. Tapping a
 * row opens it full screen, with what she can do with it at the foot. Home's View all opens it on
 * Awaiting Feedback (`&show=awaiting`).
 */

const A = LIBRARY_PANE_COPY.add;

const COPY = {
  eyebrow: "Content Library",
  heading: "Everything you’ve made",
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
  awaiting: "Awaiting feedback",
  logged: "What you logged",
  nothingSaid: "Logged, with every question skipped.",
  draftOf: (target: string, on?: number) => `Draft · ${target}${on ? ` · kept Day ${on}` : ""}`,
  pitch: "Pitch this",
  writeIt: "Write it",
  visit: "Visit site",
  startFrom: "Start from",
  whyFits: "Why it fits",
  fromOnboarding: "File · Your resume and LinkedIn",
  profileLead: "ExecEngine reads it for your record.",
  profileBody: "You added this when you set up ExecEngine. It reads it for what you’ve done, so your statement, your pitches and your plan start from your record. Change your files from your Positioning Statement.",
  toStatement: "Go to your Positioning Statement",
};

type Filter = "all" | "drafts" | "awaiting" | "logged" | "saved" | "own";
const FILTERS: { id: Filter; label: string; icon?: IconName }[] = [
  { id: "all", label: COPY.all },
  { id: "drafts", label: "Drafts", icon: "document" },
  { id: "awaiting", label: "Awaiting Feedback", icon: "clock" },
  { id: "logged", label: "Logged", icon: "check" },
  { id: "saved", label: "Saved", icon: "bookmark" },
  { id: "own", label: "Yours", icon: "attach" },
];
const isFilter = (v: string | null): v is Filter => FILTERS.some((f) => f.id === v);

const DONE_ICON: Record<DoneItem["kind"], IconName> = { pitch: "send", post: "linkedin", event: "people" };
const TARGET_ICON: Record<string, IconName> = { "LinkedIn post": "linkedin", Stages: "mic", Shows: "mic", Press: "document" };

/** One row: what it is, and what it holds for its full view. */
type Row = { id: string; filter: Exclude<Filter, "all">; icon: IconName; eyebrow: string; title: string; lead: string } & (
  | { kind: "draft"; draft: SavedDraft }
  | { kind: "done"; done: DoneItem; log?: LogEntry }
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
  if (item.kind === "read")
    return { ...base, icon: "book", eyebrow: `Read · ${publisherName(item.read.publisherId)}`, title: item.read.title, lead: item.read.reason };
  if (item.kind === "pitch")
    return { ...base, icon: "send", eyebrow: `Opportunity · ${INSIGHTS_COPY.opportunities.kinds[item.opp.kind]}`, title: item.opp.name, lead: item.opp.why };
  if (item.kind === "post") return { ...base, icon: "linkedin", eyebrow: "Post idea", title: item.post.title, lead: item.post.why };
  return { ...base, icon: "calendar", eyebrow: `Event · ${item.event.where}`, title: item.event.name, lead: item.event.why };
}

export function Library({ show, open }: { show?: string | null; open?: string | null }) {
  useDayBar();
  const home = useHome();
  const awaiting = useAwaiting();
  const [filter, setFilter] = useState<Filter>(isFilter(show ?? null) ? (show as Filter) : "all");
  const [query, setQuery] = useState("");
  const files = useProfileFiles();
  const [openId, setOpenId] = useState<string | null>(open ?? null);
  const [logging, setLogging] = useState<DoneItem | null>(null);
  const [adding, setAdding] = useState(false);
  const [said, setSaid] = useState("");

  const rows: Row[] = [
    ...files.map(
      (name): Row => ({
        id: profileFileId(name),
        filter: "own",
        kind: "profile",
        name,
        icon: /\.pdf$/i.test(name) ? "document" : "image",
        eyebrow: COPY.fromOnboarding,
        title: name,
        lead: COPY.profileLead,
      })
    ),
    ...[...home.own].reverse().map(
      (own): Row => ({
        id: own.id,
        filter: "own",
        kind: "own",
        own,
        icon: own.kind === "file" ? "attach" : "link",
        eyebrow: `${own.kind === "file" ? A.fileKind : A.linkKind} · ${A.pill}`,
        title: own.title,
        lead: own.note || own.tags.join(" · ") || own.source,
      })
    ),
    ...home.drafts.map(
      (draft): Row => ({
        id: draft.id,
        filter: "drafts",
        kind: "draft",
        draft,
        icon: TARGET_ICON[draft.target] ?? "document",
        eyebrow: COPY.draftOf(draft.target, draft.on),
        title: draft.title,
        lead: draft.paragraphs[0] ?? "",
      })
    ),
    ...awaiting.map((done): Row => {
      const log = home.logs[done.id];
      return {
        id: done.id,
        filter: log ? "logged" : "awaiting",
        kind: "done",
        done,
        log,
        icon: DONE_ICON[done.kind],
        eyebrow: done.detail,
        title: done.title,
        lead: log ? (log.lines[0]?.said ?? COPY.nothingSaid) : COPY.awaiting,
      };
    }),
    ...home.saved.flatMap((id) => {
      const item = savedItem(id);
      return item ? [savedRow(item)] : [];
    }),
  ];
  const count = (f: Filter) => (f === "all" ? rows.length : rows.filter((r) => r.filter === f).length);
  const q = query.trim().toLowerCase();
  const shown = rows.filter((r) => (filter === "all" || r.filter === filter) && (!q || `${r.title} ${r.lead} ${r.eyebrow}`.toLowerCase().includes(q)));
  const opened = rows.find((r) => r.id === openId) ?? null;

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // A prototype: where the clipboard is refused, it still says what would happen.
    }
    setSaid(COPY.copied);
  }

  function remove(row: Row) {
    if (row.kind === "draft") toggleDraft(row.draft);
    else if (row.kind === "saved") toggleSaved(row.id);
    else if (row.kind === "own") removeOwn(row.id);
    else if (row.kind === "profile") removeProfileFile(row.name);
    setOpenId(null);
    setSaid(COPY.removed(row.title));
  }

  return (
    <div className="ehome elib">
      <header className="ehome__head">
        <p className="ehome__eyebrow">
          <Icon name="folder" size={16} />
          {COPY.eyebrow}
        </p>
        <h1 className="ehome__greeting">{COPY.heading}</h1>
        <p className="ehome__on-tap">{COPY.lead(rows.length)}</p>
        <div className="elib__head-actions">
          <Link className="btn btn--primary btn--sm" href={sectionHref("advisor")}>
            <Icon name="plus" size={16} />
            {COPY.make}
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
        <p className="ehome__empty">{COPY.empty}</p>
      ) : (
        <div className="elib__body">
          <div className="library-search__field elib__search">
            <Icon name="search" size={20} className="library-search__icon" />
            <input
              type="search"
              aria-label={COPY.search}
              placeholder={COPY.search}
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="field__control library-search__input"
            />
          </div>
          <fieldset className="efeed__filters">
            <legend className="u-visually-hidden">{COPY.filters}</legend>
            {FILTERS.filter((f) => f.id === "all" || f.id === filter || count(f.id)).map((f) => (
              <button key={f.id} type="button" className="efeed__filter" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.icon ? <Icon name={f.icon} size={16} /> : null}
                {f.label}
                <span className="efeed__count">{count(f.id)}</span>
              </button>
            ))}
          </fieldset>

          {shown.length ? (
            <ul className="elib__list" aria-label={COPY.eyebrow}>
              {shown.map((row) => (
                <li key={row.id} className={`elib__row elib__row--${row.filter}`}>
                  <span className="elib__icon" aria-hidden="true">
                    <Icon name={row.icon} size={20} />
                  </span>
                  <div className="elib__text">
                    <p className="elib__eyebrow">{row.eyebrow}</p>
                    <button type="button" className="elib__open" aria-haspopup="dialog" onClick={() => setOpenId(row.id)}>
                      {row.title}
                    </button>
                    <p className="elib__lead">{row.lead}</p>
                    {row.kind === "done" && !row.log ? (
                      <Button variant="secondary" size="sm" className="elib__log" aria-haspopup="dialog" aria-label={COPY.logItName(row.title)} onClick={() => setLogging(row.done)}>
                        {COPY.logIt}
                      </Button>
                    ) : null}
                  </div>
                  <Icon name="chevron" size={16} className="elib__chevron" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="ehome__empty">{q ? COPY.noneQuery(query.trim()) : COPY.none}</p>
          )}
        </div>
      )}

      <Sheet open={opened !== null} onClose={() => setOpenId(null)} label={opened?.title ?? ""} className="ehome-takeover elib-view">
        {opened ? <View row={opened} onClose={() => setOpenId(null)} onCopy={copy} onRemove={remove} onLog={(d) => { setOpenId(null); setLogging(d); }} /> : null}
      </Sheet>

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

/** One thing in full: what it is, all of it, and what she can do with it, at the foot. */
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
  let body: ReactNode;
  let foot: ReactNode;
  const removeButton = (
    <Button variant="secondary" onClick={() => onRemove(row)}>
      <Icon name="trash" size={16} />
      {COPY.remove}
    </Button>
  );

  if (row.kind === "draft") {
    body = (
      <div className="ework-draft__doc">
        {row.draft.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    );
    foot = (
      <>
        <Button onClick={() => onCopy(`${row.draft.title}\n\n${row.draft.paragraphs.join("\n\n")}`)}>{COPY.copy}</Button>
        {removeButton}
      </>
    );
  } else if (row.kind === "done") {
    body = row.log ? (
      <div className="elib-view__log">
        <h3 className="elib-view__sub">{COPY.logged}</h3>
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
          <p className="ehome-takeover__desc">{COPY.nothingSaid}</p>
        )}
      </div>
    ) : (
      <p className="ehome-takeover__desc">{COPY.awaiting}. Log how it went, and it’s kept here with it.</p>
    );
    foot = row.log ? null : <Button onClick={() => onLog(row.done)}>{COPY.logIt}</Button>;
  } else if (row.kind === "profile") {
    body = <p className="ehome-takeover__desc">{COPY.profileBody}</p>;
    foot = (
      <>
        <Link className="btn btn--primary btn--md" href={sectionHref("presence")}>
          {COPY.toStatement}
        </Link>
        {removeButton}
      </>
    );
  } else if (row.kind === "own") {
    const own = row.own;
    body = (
      <>
        <p className="ehome-takeover__desc">{own.source}</p>
        {own.tags.length ? (
          <ul className="eric-section__chips" aria-label={A.meta.tags}>
            {own.tags.map((t) => (
              <li key={t} className="eric-section__chip">
                {t}
              </li>
            ))}
          </ul>
        ) : null}
        <p className="ehome-takeover__desc">{own.note || A.noNote}</p>
        <p className="elib-view__note">{A.later}</p>
      </>
    );
    foot = (
      <>
        {own.kind === "link" ? <Button onClick={() => onCopy(own.source)}>{A.copyLink}</Button> : null}
        {removeButton}
      </>
    );
  } else {
    const item = row.item;
    const why = (text: string) => (
      <p className="feed-card__why">
        <b>{COPY.whyFits}</b>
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
          <Link className="btn btn--primary btn--md" href={`${sectionHref("advisor")}&opp=${item.opp.id}`}>
            {COPY.pitch}
          </Link>
          {removeButton}
        </>
      );
    } else if (item.kind === "post") {
      body = (
        <>
          {why(item.post.why)}
          <p className="ehome-takeover__desc">
            <b>{COPY.startFrom}:</b> “{item.post.opener}”
          </p>
        </>
      );
      foot = (
        <>
          <Link className="btn btn--primary btn--md" href={`${sectionHref("advisor")}&target=${encodeURIComponent("LinkedIn post")}`}>
            {COPY.writeIt}
          </Link>
          {removeButton}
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
          <a className="btn btn--primary btn--md" href={item.event.site} target="_blank" rel="noopener noreferrer">
            {COPY.visit}
          </a>
          {removeButton}
        </>
      );
    }
  }

  return (
    <>
      <div className="ehome-takeover__bar ework-draft__bar">
        <p className="ehome-card__eyebrow">{row.eyebrow}</p>
        <button type="button" className="ehome-sheet__close" onClick={onClose}>
          <Icon name="close" size={20} />
          <span className="u-visually-hidden">{COPY.close}</span>
        </button>
      </div>
      <div className="ehome-takeover__body">
        <span className="elib__icon elib__icon--big" aria-hidden="true">
          <Icon name={row.icon} size={24} />
        </span>
        <h2 className="ehome-takeover__title">{row.title}</h2>
        {body}
      </div>
      {foot ? <div className="ehome-takeover__foot elib-view__foot">{foot}</div> : null}
    </>
  );
}
