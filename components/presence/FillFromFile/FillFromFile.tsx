"use client";

import { useId, useRef } from "react";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";

export type FillFromFileStatus = "idle" | "reading" | "filled";

export interface FillFromFileProps {
  status: FillFromFileStatus;
  /** The file she picked, once there is one. */
  fileName?: string;
  /** A file was picked. Only its name is passed on: nothing is read. */
  onChoose: (fileName: string) => void;
  /** Put back what the cards said before. */
  onUndo: () => void;
  labels: {
    heading: string;
    /** The heading once it has filled them in. */
    filledHeading: string;
    body: string;
    choose: string;
    hint: string;
    reading: (fileName: string) => string;
    filled: (fileName: string) => string;
    undo: string;
  };
  /** The catalogue's way to show a state it cannot hold on its own. */
  demo?: "hover" | "focus";
  className?: string;
}

/**
 * A callout over Core Strengths and Leadership Impact: share a screenshot (her LinkedIn profile, say),
 * a resume or a review, and ExecEngine fills those two cards in from it. While it reads, it says so;
 * once it has, it names the file and offers Undo. An upload, not a connection: she picks the file.
 *
 * In the prototype the picker is real, but the file is never read or sent: only its name is kept.
 */
export function FillFromFile({ status, fileName = "", onChoose, onUndo, labels, demo, className }: FillFromFileProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const headingId = useId();
  const hintId = useId();
  return (
    <section className={["fill-file", className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <div className="fill-file__top">
        <span className="fill-file__mark" aria-hidden="true">
          <Icon name={status === "filled" ? "success" : "spark"} size={20} />
        </span>
        <h4 className="fill-file__heading" id={headingId}>
          {status === "filled" ? labels.filledHeading : labels.heading}
        </h4>
      </div>
      <div className="fill-file__text">
        <input
          ref={inputRef}
          type="file"
          className="u-visually-hidden"
          accept="image/*,.pdf,.doc,.docx,application/pdf"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Cleared, so choosing the same file again still counts as a choice.
            event.target.value = "";
            if (file) onChoose(file.name);
          }}
        />
        {status === "idle" ? (
          <>
            <p className="fill-file__body">{labels.body}</p>
            <Button
              variant="secondary"
              size="sm"
              className={["fill-file__choose", demo ? `is-${demo}` : null].filter(Boolean).join(" ")}
              onClick={() => inputRef.current?.click()}
              aria-describedby={hintId}
            >
              <Icon name="upload" size={16} />
              {labels.choose}
            </Button>
            <p className="fill-file__hint" id={hintId}>
              {labels.hint}
            </p>
          </>
        ) : null}
        <output className="fill-file__status" aria-live="polite">
          {status === "reading" ? labels.reading(fileName) : status === "filled" ? labels.filled(fileName) : ""}
        </output>
        {status === "reading" ? <span className="fill-file__bar" aria-hidden="true" /> : null}
        {status === "filled" ? (
          <button type="button" className="link link--standalone fill-file__undo" onClick={onUndo}>
            <Icon name="undo" size={16} />
            {labels.undo}
          </button>
        ) : null}
      </div>
    </section>
  );
}

export default FillFromFile;
