"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { TextLink } from "@/components/primitives/TextLink";

/**
 * `empty`: no files yet, the offer. `reading`: reading what she gave it. `filled`: her files, and
 * what it filled in from them (onboarding reads what she uploads, so she lands here). `updating`:
 * taking out old files and adding new ones, before it fills in again.
 */
export type FillFromFileStatus = "empty" | "reading" | "filled" | "updating";

/** One of her files, as the Content Library keeps it: its name and where it opens there. */
export interface FillFromFileItem {
  name: string;
  href: string;
}

export interface FillFromFileProps {
  status: FillFromFileStatus;
  /** Her resume and screenshots: as kept, or as she is changing them while updating. */
  files?: readonly FillFromFileItem[];
  /** What it is reading, or read from: "your resume and 2 screenshots". */
  readFrom?: string;
  /** A file was picked: the first one, or another while updating. Only its name is passed on. */
  onChoose: (fileName: string) => void;
  /** Update: change the files. */
  onUpdate: () => void;
  /** Take a file out: from the list as kept, this starts an update without it (Save or Cancel). */
  onRemove: (fileName: string) => void;
  /** While updating: keep the change and fill in again from what's left. */
  onSave: () => void;
  /** While updating: leave the files as they were. */
  onCancel: () => void;
  labels: {
    heading: string;
    filledHeading: string;
    updatingHeading: string;
    readingHeading: string;
    body: string;
    filled: (what: string) => string;
    updatingBody: string;
    choose: string;
    update: string;
    updateName: string;
    addAnother: string;
    save: string;
    cancel: string;
    /** The list of her files, for screen readers. */
    filesLabel: string;
    /** After each file's name, for screen readers: where the link goes. */
    inLibrary: string;
    reading: (what: string) => string;
    remove: (name: string) => string;
    /** Updating, with every file taken out. */
    noneLeft: string;
  };
  /** The catalogue's way to show a state it cannot hold on its own. */
  demo?: "hover" | "focus" | "remove-hover" | "remove-focus";
  className?: string;
}

const isImage = (name: string) => /\.(png|jpe?g|heic|gif|webp)$/i.test(name);

/**
 * A callout over the cards of Who you are, about her resume and LinkedIn screenshots. With none
 * yet, it offers to take one and fill in her core strengths and leadership impact from it. With
 * some (from onboarding, which reads them, or added here) it says it filled those in from them,
 * lists them, each a link to it in her Content Library with an × to take it out, and offers Update.
 * An × starts an update without that file. Updating, each file keeps its ×, and an empty box with a plus after them brings in a new one; Save keeps the change, in her Library
 * too, and fills in again from what's left, and Cancel leaves them as they were. An upload, not a
 * connection: she picks the file.
 *
 * In the prototype the picker is real, but the file is never read or sent: only its name is kept.
 */
export function FillFromFile({ status, files = [], readFrom = "", onChoose, onUpdate, onRemove, onSave, onCancel, labels, demo, className }: FillFromFileProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const updateRef = useRef<HTMLButtonElement>(null);
  const has = files.length > 0;
  const demoClass = demo === "hover" || demo === "focus" ? `is-${demo}` : null;

  // Into Update, the heading takes focus so its change is read; out of it, focus goes back to
  // Update. Each × goes with its file, so the heading takes focus then too.
  const was = useRef(status);
  const fileCount = useRef(files.length);
  useEffect(() => {
    if (status === "updating" && was.current !== "updating") headingRef.current?.focus();
    else if (status === "filled" && was.current === "updating") updateRef.current?.focus();
    // Save or Choose went while it read; if focus went with it, it lands on Update.
    else if (status === "filled" && was.current === "reading" && document.activeElement === document.body) updateRef.current?.focus();
    else if (status === "updating" && files.length < fileCount.current) headingRef.current?.focus();
    was.current = status;
    fileCount.current = files.length;
  }, [status, files.length]);

  const heading =
    status === "updating" ? labels.updatingHeading : status === "reading" ? labels.readingHeading : status === "filled" ? labels.filledHeading : labels.heading;
  const pick = () => inputRef.current?.click();

  return (
    <section className={["fill-file", `fill-file--${status}`, className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <div className="fill-file__top">
        <span className="fill-file__mark" aria-hidden="true">
          <Icon name={status === "filled" ? "success" : status === "empty" ? "spark" : "attach"} size={20} />
        </span>
        <h4 className="fill-file__heading" id={headingId} ref={headingRef} tabIndex={-1}>
          {heading}
        </h4>
        {status === "filled" ? (
          // Filled, the way to change her files is an Edit link on the strip, as on every card beside it.
          <button
            ref={updateRef}
            type="button"
            className={["link link--standalone fill-file__edit", demoClass].filter(Boolean).join(" ")}
            aria-label={labels.updateName}
            onClick={onUpdate}
          >
            {labels.update}
          </button>
        ) : null}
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
        {status === "empty" ? <p className="fill-file__body">{labels.body}</p> : null}
        {status === "filled" ? <p className="fill-file__body">{labels.filled(readFrom)}</p> : null}
        {status === "updating" ? <p className="fill-file__body">{has ? labels.updatingBody : labels.noneLeft}</p> : null}
        <output className="fill-file__status" aria-live="polite">
          {status === "reading" ? labels.reading(readFrom) : ""}
        </output>
        {status === "reading" ? <span className="fill-file__bar" aria-hidden="true" /> : null}
        {has && status !== "empty" ? (
          <ul className="fill-file__files list-gap--tight" aria-label={labels.filesLabel}>
            {files.map((file, i) => (
              <li key={file.name} className="fill-file__file">
                <Icon name={isImage(file.name) ? "image" : "document"} size={16} />
                {status === "updating" ? (
                  <span className="fill-file__name">{file.name}</span>
                ) : (
                  <TextLink href={file.href} srSuffix={labels.inLibrary}>
                    {file.name}
                  </TextLink>
                )}
                {status === "updating" || status === "filled" ? (
                  <button
                    type="button"
                    className={["fill-file__remove", i === 0 && demo?.startsWith("remove-") ? `is-${demo.slice(7)}` : null].filter(Boolean).join(" ")}
                    onClick={() => onRemove(file.name)}
                  >
                    <Icon name="close" size={16} />
                    <span className="u-visually-hidden">{labels.remove(file.name)}</span>
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        {status === "updating" ? (
          // After her files, an empty box of the same size with a plus: where another one goes.
          <button type="button" className="fill-file__add" onClick={pick}>
            <Icon name="plus" size={20} />
            <span className="u-visually-hidden">{labels.addAnother}</span>
          </button>
        ) : null}
        {status === "empty" ? (
          <div className="fill-file__actions">
            <Button variant="secondary" size="sm" className={["fill-file__choose", demoClass].filter(Boolean).join(" ")} onClick={pick}>
              <Icon name="upload" size={16} />
              {labels.choose}
            </Button>
          </div>
        ) : null}
        {status === "updating" ? (
          <div className="fill-file__actions">
            <span className="fill-file__end">
              <button type="button" className="link link--standalone fill-file__cancel" onClick={onCancel}>
                {labels.cancel}
              </button>
              <Button variant="primary" size="sm" className={["fill-file__save", demoClass].filter(Boolean).join(" ")} onClick={onSave}>
                {labels.save}
              </Button>
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default FillFromFile;
