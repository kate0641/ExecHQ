"use client";

import { useRef, type KeyboardEvent } from "react";
import { Icon, type IconName } from "@/components/primitives/Icon";

export interface LibraryTab {
  id: string;
  label: string;
  /** How many it holds, after the name. Left out where a count means nothing (the Playbook's sections on web). */
  count?: number;
  /** An icon in the tool chip before the name, and a line under it (the Playbook's sections on web, Eric 12/2). */
  icon?: IconName;
  detail?: string;
  /** A content kind (read, pitch, post, attend): chosen, its underline takes the kind's colour, as
   *  on the cards' left line and label dot (Insights, 10 Dec). */
  kind?: string;
}

export interface LibraryTabsProps {
  tabs: readonly LibraryTab[];
  /** The chosen tab's id. */
  value: string;
  onChange: (id: string) => void;
  /** The tab list's accessible name. */
  label: string;
  /** The id prefix tying each tab to its panel: tab `${idBase}-tab-${id}`,
   *  panel `${idBase}-panel`. */
  idBase: string;
  /** A row (the default) or a column, as the library's folders on web
   *: a column moves with the up and down arrows. */
  orientation?: "horizontal" | "vertical";
  /** Catalogue only: shows the first unchosen tab in a state a static page can't reach. */
  demo?: "hover" | "focus" | "active";
  className?: string;
}

/**
 * The library's folders as tabs on web (Playbook Concept 2, option A, 15 Oct):
 * All, then one per tool, each with how many it holds. A real tab list: one
 * tab in the Tab order, arrow keys move between them and choose, Home and
 * End go to the ends. The panel is the page's, named by the chosen tab.
 */
export function LibraryTabs({ tabs, value, onChange, label, idBase, orientation = "horizontal", demo, className }: LibraryTabsProps) {
  const column = orientation === "vertical";
  const list = useRef<HTMLDivElement>(null);
  const demoAt = tabs.findIndex((t) => t.id !== value);

  const move = (event: KeyboardEvent<HTMLButtonElement>, at: number) => {
    const last = tabs.length - 1;
    const to =
      event.key === (column ? "ArrowDown" : "ArrowRight") ? (at === last ? 0 : at + 1)
      : event.key === (column ? "ArrowUp" : "ArrowLeft") ? (at === 0 ? last : at - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    if (to < 0) return;
    event.preventDefault();
    onChange(tabs[to].id);
    list.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[to]?.focus();
  };

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      className={["library-tabs", column ? "library-tabs--column" : null, className].filter(Boolean).join(" ")}
    >
      {tabs.map((tab, i) => {
        const chosen = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${idBase}-tab-${tab.id}`}
            aria-selected={chosen}
            aria-controls={`${idBase}-panel`}
            tabIndex={chosen ? 0 : -1}
            className={["library-tabs__tab", tab.kind ? `library-tabs__tab--kind kind--${tab.kind}` : null, demo && i === demoAt ? `is-${demo}` : null].filter(Boolean).join(" ")}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => move(event, i)}
          >
            {tab.icon ? (
              <span className="tool-picker__disc library-tabs__disc" aria-hidden="true">
                <Icon name={tab.icon} size={20} />
              </span>
            ) : null}
            {tab.detail ? (
              <span className="library-tabs__text">
                <span className="library-tabs__name">{tab.label}</span>
                <span className="u-visually-hidden">, </span>
                <span className="library-tabs__detail">{tab.detail}</span>
              </span>
            ) : (
              tab.label
            )}
            {tab.count !== undefined ? <span className="library-tabs__count">{tab.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export default LibraryTabs;
