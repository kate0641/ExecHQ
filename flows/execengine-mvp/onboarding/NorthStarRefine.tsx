"use client";

import { useState } from "react";
import { Button } from "@/components/primitives/Button";
import { Sheet } from "@/components/layout/Sheet/Sheet";
import { Icon } from "@/components/primitives/Icon";

/**
 * Erik Lite: Refine It on her north star. A sheet that rises from the foot of the
 * screen with three questions on one page, a form rather than a conversation: Core Strengths,
 * Leadership Impact and Biggest Obstacles, each a list of answers she can pick several of. Any can
 * be left blank. Update my north star rewrites it with what she picked; the close button, Escape
 * or a tap outside leaves it as it was.
 */

export interface RefineQuestion {
  id: string;
  /** The topic's name, above the question. */
  topic: string;
  ask: string;
  options: readonly string[];
}

const COPY = {
  label: "Refine your north star",
  close: "Close",
  title: "Three questions to hone your north star and enhance my guidance.",
  lede: "Skip any you aren’t ready to answer.",
  pickAny: "Pick all that fit",
  save: "Update my north star",
};

const HEADING = "north-refine-title";

export function NorthStarRefine({
  open,
  questions,
  initial,
  onClose,
  onSave,
  returnFocusTo,
}: {
  open: boolean;
  questions: readonly RefineQuestion[];
  /** What she picked last time, so reopening it picks up where she was. */
  initial: Record<string, string[]>;
  onClose: () => void;
  onSave: (answers: Record<string, string[]>) => void;
  returnFocusTo?: () => HTMLElement | null;
}) {
  const [picked, setPicked] = useState<Record<string, string[]>>(initial);
  const toggle = (id: string, option: string) =>
    setPicked((all) => {
      const now = all[id] ?? [];
      return { ...all, [id]: now.includes(option) ? now.filter((o) => o !== option) : [...now, option] };
    });

  return (
    <Sheet open={open} onClose={onClose} label={COPY.label} className="sheet--tall north-refine" returnFocusTo={returnFocusTo}>
      <div className="north-refine__bar">
        <button type="button" className="north-refine__close" title={COPY.close} onClick={onClose}>
          <Icon name="close" size={20} />
          <span className="u-visually-hidden">{COPY.close}</span>
        </button>
      </div>
      <div className="north-refine__body">
        <h2 className="north-refine__title" id={HEADING} tabIndex={-1}>
          {COPY.title}
        </h2>
        <p className="north-refine__lede">{COPY.lede}</p>
        {questions.map((q, index) => (
          <fieldset className="north-refine__question" key={q.id}>
            <legend className="north-refine__ask">
              <span className="north-refine__topic">
                {index + 1}. {q.topic}
              </span>
              {q.ask}
            </legend>
            <p className="north-refine__hint">{COPY.pickAny}</p>
            <div className="north-agent__cards">
              {q.options.map((option) => {
                const on = picked[q.id]?.includes(option) ?? false;
                return (
                  <button key={option} type="button" className="north-agent__card" aria-pressed={on} onClick={() => toggle(q.id, option)}>
                    <span className="north-agent__card-text">{option}</span>
                    <span className="north-agent__card-check" aria-hidden="true">
                      {on ? <Icon name="check" size={14} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="north-refine__foot">
        <Button className="north-refine__save" onClick={() => onSave(picked)}>
          {COPY.save}
        </Button>
      </div>
    </Sheet>
  );
}
