"use client";

import { useId, useRef } from "react";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { TextLink } from "@/components/primitives/TextLink";

export type FillFromFileStatus = "idle" | "reading" | "filled";

/** One of her files, as the Content Library keeps it: its name and where it opens there. */
export interface FillFromFileItem {
  name: string;
  href: string;
}

export interface FillFromFileProps {
  status: FillFromFileStatus;
  /** Her resume and screenshots, as they are in her Content Library. None yet, it is the offer. */
  files?: readonly FillFromFileItem[];
  /** What it is reading, or read: the file she just picked, or all of hers. */
  readFrom?: string;
  /** A file was picked. Only its name is passed on: nothing is read. */
  onChoose: (fileName: string) => void;
  /** Fill the cards in from the files she already has. */
  onFill?: () => void;
  /** Put back what the cards said before. */
  onUndo: () => void;
  labels: {
    heading: string;
    /** The heading once she has files in her Library. */
    addedHeading: string;
    /** The heading once it has filled them in. */
    filledHeading: string;
    body: string;
    addedBody: string;
    choose: string;
    addAnother: string;
    fill: string;
    /** The list of her files, for screen readers. */
    filesLabel: string;
    /** After each file's name, for screen readers: where the link goes. */
    inLibrary: string;
    reading: (what: string) => string;
    filled: (what: string) => string;
    undo: string;
  };
  /** The catalogue's way to show a state it cannot hold on its own. */
  demo?: "hover" | "focus";
  className?: string;
}

const isImage = (name: string) => /\.(png|jpe?g|heic|gif|webp)$/i.test(name);

/**
 * A callout over the cards of Who you are, about her resume and LinkedIn screenshots. With none
 * yet, it offers to take one and fill in her core strengths and leadership impact from it. Once she
 * has some, it lists them, each a link to it in her Content Library, with Fill in from these and
 * Add another. While it reads, it says so; once it has, it names what it read and offers Undo.
 * An upload, not a connection: she picks the file.
 *
 * In the prototype the picker is real, but the file is never read or sent: only its name is kept.
 */
export function FillFromFile({ status, files = [], readFrom = "", onChoose, onFill, onUndo, labels, demo, className }: FillFromFileProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const headingId = useId();
  const has = files.length > 0;
  const demoClass = demo ? `is-${demo}` : null;
  return (
    <section className={["fill-file", className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <div className="fill-file__top">
        <span className="fill-file__mark" aria-hidden="true">
          <Icon name={status === "filled" ? "success" : has ? "attach" : "spark"} size={20} />
        </span>
        <h4 className="fill-file__heading" id={headingId}>
          {status === "filled" ? labels.filledHeading : has ? labels.addedHeading : labels.heading}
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
        {status === "idle" ? <p className="fill-file__body">{has ? labels.addedBody : labels.body}</p> : null}
        <output className="fill-file__status" aria-live="polite">
          {status === "reading" ? labels.reading(readFrom) : status === "filled" ? labels.filled(readFrom) : ""}
        </output>
        {status === "reading" ? <span className="fill-file__bar" aria-hidden="true" /> : null}
        {has ? (
          <ul className="fill-file__files" aria-label={labels.filesLabel}>
            {files.map((file) => (
              <li key={file.name} className="fill-file__file">
                <Icon name={isImage(file.name) ? "image" : "document"} size={16} />
                <TextLink href={file.href} srSuffix={labels.inLibrary}>
                  {file.name}
                </TextLink>
              </li>
            ))}
          </ul>
        ) : null}
        {status === "idle" ? (
          <div className="fill-file__actions">
            {has ? (
              <>
                <button type="button" className="link link--standalone fill-file__another" onClick={() => inputRef.current?.click()}>
                  <Icon name="upload" size={16} />
                  {labels.addAnother}
                </button>
                {onFill ? (
                  <Button variant="secondary" size="sm" className={["fill-file__choose", demoClass].filter(Boolean).join(" ")} onClick={onFill}>
                    <Icon name="spark" size={16} />
                    {labels.fill}
                  </Button>
                ) : null}
              </>
            ) : (
              <Button variant="secondary" size="sm" className={["fill-file__choose", demoClass].filter(Boolean).join(" ")} onClick={() => inputRef.current?.click()}>
                <Icon name="upload" size={16} />
                {labels.choose}
              </Button>
            )}
          </div>
        ) : null}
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
