import type { ReactNode } from "react";
import { Icon } from "@/components/primitives/Icon";

export interface DeadlineStripItem {
  id: string;
  /** The day it is due, short: "Jan 15". */
  due?: string;
  name: string;
  /** She has started a draft for it: pressing it continues the draft instead of opening it. */
  started?: boolean;
}

export interface DeadlineStripProps {
  heading: string;
  headingId: string;
  /** Soonest first. */
  items: readonly DeadlineStripItem[];
  /** The one opened under the strip, if any. */
  openId?: string | null;
  /** Opens or closes one under the strip. */
  onToggle: (id: string) => void;
  /** Continues the draft of one she has started. */
  onContinue: (id: string) => void;
  onRemove: (id: string) => void;
  labels: { started: string; empty: string; remove: (name: string) => string };
  /** What shows under the strip for the opened one: its card and its buttons. */
  opened?: ReactNode;
  /** Catalogue only: shows the first chip in a state a static page can't reach. */
  demo?: "hover" | "focus";
}

/**
 * Her deadlines across the top of Insights: one chip each, its date and name, soonest first.
 * Pressing one opens its card under the strip (or, once a draft is started, goes on with the
 * draft); the cross takes it off her deadlines.
 */
export function DeadlineStrip({ heading, headingId, items, openId, onToggle, onContinue, onRemove, labels, opened, demo }: DeadlineStripProps) {
  return (
    <section className="feed-deadline-strip" aria-labelledby={headingId}>
      <h3 className="feed-deadline-strip__heading" id={headingId}>
        {heading}
      </h3>
      {items.length ? (
        <ul className="feed-deadline-strip__list">
          {items.map((item, i) => {
            const cls = ["feed-deadline-strip__open", demo && i === 0 ? `is-${demo}` : null].filter(Boolean).join(" ");
            return (
              <li key={item.id} className="feed-deadline-strip__item">
                {item.started ? (
                  <button type="button" className={cls} onClick={() => onContinue(item.id)}>
                    {item.due ? <b>{item.due}</b> : null}
                    <span>{item.name}</span>
                    <span className="feed-deadline-strip__started">{labels.started}</span>
                  </button>
                ) : (
                  <button type="button" className={cls} aria-expanded={openId === item.id} aria-controls={`${headingId}-card`} onClick={() => onToggle(item.id)}>
                    {item.due ? <b>{item.due}</b> : null}
                    <span>{item.name}</span>
                    <Icon name={openId === item.id ? "chevron-up" : "chevron-down"} size={16} />
                  </button>
                )}
                <button type="button" className="feed-deadline-strip__remove" onClick={() => onRemove(item.id)}>
                  <Icon name="close" size={16} />
                  <span className="u-visually-hidden">{labels.remove(item.name)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="eric-section__text">{labels.empty}</p>
      )}
      {opened ? (
        <div className="feed-deadline-strip__card" id={`${headingId}-card`}>
          {opened}
        </div>
      ) : null}
    </section>
  );
}

export default DeadlineStrip;
