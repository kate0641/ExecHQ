"use client";

import { Button } from "@/components/primitives/Button";
import { Sheet } from "@/components/layout/Sheet";
import { useId } from "react";

export interface ConfirmDialogProps {
  open: boolean;
  /** The question, e.g. "Sign out?". Also the dialog's name. */
  heading: string;
  /** What happens if she goes ahead. */
  body?: string;
  /** The button that does it, e.g. "Sign out". */
  confirm: string;
  /** The button that keeps things as they are, e.g. "Stay signed in". */
  cancel: string;
  /** `danger` when going ahead deletes something. */
  tone?: "default" | "danger";
  onConfirm: () => void;
  /** Cancel, Escape and a tap outside all call this. */
  onCancel: () => void;
  /** Catalogue only: drawn in place. */
  inline?: boolean;
}

/**
 * One short question before something that can't be taken back: signing out,
 * removing a draft. A card in the middle of the screen, over the page, with
 * the action first and the way back under it.
 */
export function ConfirmDialog({ open, heading, body, confirm, cancel, tone = "default", onConfirm, onCancel, inline }: ConfirmDialogProps) {
  const headingId = useId();
  return (
    <Sheet open={open} onClose={onCancel} label={heading} size="modal" inline={inline} className="confirm-dialog">
      <h2 className="lite-modal__title confirm-dialog__title" id={headingId} tabIndex={-1}>
        {heading}
      </h2>
      {body ? <p className="lite-modal__lede">{body}</p> : null}
      <div className="lite-modal__actions">
        <Button fullWidth variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm}>
          {confirm}
        </Button>
        <Button fullWidth variant="secondary" onClick={onCancel}>
          {cancel}
        </Button>
      </div>
    </Sheet>
  );
}

export default ConfirmDialog;
