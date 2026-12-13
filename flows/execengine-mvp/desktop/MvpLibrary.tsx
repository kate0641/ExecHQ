"use client";

import { useRef, useState } from "react";
import { Badge } from "@/components/primitives/Badge";
import { Sheet } from "@/components/layout/Sheet";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { LIBRARY_PANE_COPY } from "@/mock/eric";
import { AddOwn } from "@/flows/execengine-mvp/desktop/AddOwn";
import { LogChat } from "@/flows/execengine-mvp/phone/home/LogChat";
import { dayDate, type DoneItem } from "@/flows/execengine-mvp/phone/home/home-days";
import { FILTERS, LIB_COPY, RemoveAsk, isFilter, rowMatches, shownFilter, removeRow, rowParts, useLibraryRows, type Filter, type Row } from "@/flows/execengine-mvp/phone/library/Library";
import { addOwn, useHome } from "@/flows/execengine-mvp/store";

const A = LIBRARY_PANE_COPY.add;
const TABS = "mvp-library";

const COPY = {
  heading: "Content Library",
  listLabel: "Your library",
  matches: (n: number) => `${n} ${n === 1 ? "match" : "matches"}`,
};

/**
 * The Content Library on the desktop: the Main Hub's reading pane, with Erik Lite's states as its
 * tabs, since they say what to do next. All, Drafts (what she kept in the Workshop), Awaiting
 * Feedback (with Log what happened), Logged, Saved and Yours. The list at the left, with search;
 * the one she picks reads in full at the right, with what she can do with it. The phone shows the
 * same rows, opening full screen.
 */
export function MvpLibrary({
  headingId,
  show,
  open,
  onMake,
}: {
  headingId: string;
  /** A link can open it on a state, as Home's View all does: `&show=awaiting`. */
  show?: string | null;
  /** A link can open it on one thing, as Presence's links to her files do: `&open=<id>`. */
  open?: string | null;
  /** Make something new: the Workshop. */
  onMake: () => void;
}) {
  const home = useHome();
  const rows = useLibraryRows();
  const [filter, setFilter] = useState<Filter>(isFilter(show ?? null) ? (show as Filter) : "all");
  const [query, setQuery] = useState("");
  const [chosenId, setChosenId] = useState<string | null>(open ?? null);
  const [adding, setAdding] = useState(false);
  const [logging, setLogging] = useState<DoneItem | null>(null);
  const [said, setSaid] = useState("");
  const [copied, setCopied] = useState("");
  const paneHeading = useRef<HTMLHeadingElement>(null);

  const count = (f: Filter) => (f === "all" ? rows.length : rows.filter((r) => r.filter === f).length);
  const q = query.trim().toLowerCase();
  const shown = rows.filter((r) => (filter === "all" || r.filter === filter) && rowMatches(r, q));
  const chosen = shown.find((r) => r.id === chosenId) ?? shown[0];

  const choose = (id: string) => {
    setChosenId(id);
    setCopied("");
    requestAnimationFrame(() => paneHeading.current?.focus());
  };

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // A prototype: where the clipboard is refused, it still says what would happen.
    }
    setCopied(LIB_COPY.copied);
  }
  const [asking, setAsking] = useState<Row | null>(null);
  function remove(row: Row) {
    removeRow(row);
    setAsking(null);
    setChosenId(null);
    setSaid(LIB_COPY.removed(row.title));
  }

  const parts = chosen ? rowParts(chosen, { onCopy: copy, onRemove: setAsking, onLog: setLogging }) : null;

  return (
    <div className="eric-library reading mvp-library">
      <div className="reading__head">
        <div className="studio__head">
          <h2 className="eric-panel__heading" id={headingId}>
            {COPY.heading}
          </h2>
          <p className="eric-section__text">{LIB_COPY.lead(rows.length)}</p>
        </div>
        <div className="reading__head-actions">
          <Button size="sm" onClick={onMake}>
            <Icon name="plus" size={16} />
            {LIB_COPY.make}
          </Button>
          <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => setAdding(true)}>
            <Icon name="upload" size={16} />
            {A.button}
          </Button>
        </div>
      </div>
      <output className="reading__said">{said}</output>

      {rows.length === 0 ? (
        <p className="eric-section__text">{LIB_COPY.empty}</p>
      ) : (
        <div className="reading__grid">
          <div className="reading__side">
            <div className="library-search__field">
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
            <p className={q ? "library__matches" : "u-visually-hidden"} aria-live="polite">
              {q ? (shown.length ? COPY.matches(shown.length) : LIB_COPY.noneQuery(query.trim())) : ""}
            </p>
            <LibraryTabs
              tabs={FILTERS.filter((f) => shownFilter(f.id, filter, count)).map((f) => ({ id: f.id, label: f.label, count: count(f.id) }))}
              value={filter}
              onChange={(id) => {
                setFilter(id as Filter);
                setChosenId(null);
              }}
              label={LIB_COPY.filters}
              idBase={TABS}
              className="reading__tabs"
            />
            <div role="tabpanel" id={`${TABS}-panel`} aria-labelledby={`${TABS}-tab-${filter}`}>
              {shown.length ? (
                <ul className="reading__list list-gap--cards" aria-label={COPY.listLabel}>
                  {shown.map((row) => (
                    <li key={row.id}>
                      <button type="button" className="reading-row" aria-current={row.id === chosen?.id ? "true" : undefined} onClick={() => choose(row.id)}>
                        <span className="reading-row__top">
                          <span className="eric-signal__label">{row.eyebrow}</span>
                          {row.filter === "awaiting" ? <Badge>{FILTERS.find((f) => f.id === "awaiting")?.label}</Badge> : null}
                        </span>
                        <b className="reading-row__title">{row.title}</b>
                        <span className="reading-row__lead">{row.lead}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="eric-section__text reading__none">{q ? LIB_COPY.noneQuery(query.trim()) : LIB_COPY.none}</p>
              )}
            </div>
          </div>

          <section className="reading-pane card" aria-labelledby="reading-pane-heading">
            {chosen && parts ? (
              <>
                <div className="reading-pane__top">
                  <span className="reading-pane__disc" aria-hidden="true">
                    <Icon name={chosen.icon} size={20} />
                  </span>
                  <div>
                    <p className="eric-signal__label">{chosen.eyebrow}</p>
                    <h3 className="reading-pane__title" id="reading-pane-heading" ref={paneHeading} tabIndex={-1}>
                      {chosen.title}
                    </h3>
                  </div>
                </div>
                <div className="reading-pane__doc mvp-library__doc">
                  {parts.body}
                  {parts.foot ? <div className="reading-pane__actions">{parts.foot}</div> : null}
                </div>
                <output className="reading-pane__copied">{copied}</output>
              </>
            ) : null}
          </section>
        </div>
      )}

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
              setChosenId(item.id);
              setSaid(A.added(item.title));
            }}
          />
        ) : null}
      </Sheet>

      <RemoveAsk row={asking} onRemove={remove} onKeep={() => setAsking(null)} />

      {logging ? (
        <LogChat
          item={logging}
          onClose={() => {
            setLogging(null);
            // Back to what she was reading, not the top of the page.
            requestAnimationFrame(() => paneHeading.current?.focus());
          }}
        />
      ) : null}
    </div>
  );
}
