"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { CodeField } from "@/components/form/CodeField";
import { Input } from "@/components/form/Input";
import { Button } from "@/components/primitives/Button";
import { isAcceptedCode, looksLikeEmail } from "@/mock/login";

/**
 * Her backup email: optional, added in Profile and confirmed by a code sent to it. If she can't
 * get into her main email, Login sends a code here and she sets a new main one. Without one, the
 * support team checks it's her and moves the account. Kept in this browser; nothing is sent.
 */
const STORAGE_KEY = "exechq-execengine-mvp-backup-email";

export const BACKUP_COPY = {
  label: "Backup email",
  none: "Not added",
  why: "If you can’t get into your main email, we send a code here so you can get back in.",
  add: "Add",
  change: "Change",
  addName: "Add a backup email",
  changeName: "Change your backup email",
  fieldHint: "A personal address you can always get into. Not the one you log in with.",
  save: "Send a code",
  cancel: "Cancel",
  remove: "Remove backup email",
  missing: "Enter an email, or cancel.",
  invalid: "Check the email. It should look like name@example.com.",
  sameAsMain: "That’s the email you log in with. Use a different one.",
  confirmHeading: "Confirm your backup email",
  confirmLede: (email: string) => `We’ve sent a 6-digit code to ${email}. It’s added once you enter it. The code works for 10 minutes.`,
  codeLabel: "Type the code from the email.",
  wrong: "That code doesn’t match. Check the latest email and try again.",
  resend: "Send it again",
  resent: "Sent again.",
  dontAdd: "Don’t add it",
  added: (email: string) => `Saved. Your backup email is ${email}.`,
  unchanged: "Saved. Nothing changed.",
  notAdded: "Your backup email wasn’t changed.",
  removed: "Removed. Without a backup email, our support team can still help you get back in.",
} as const;

const C = BACKUP_COPY;
const listeners = new Set<() => void>();

function read(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function write(value: string) {
  try {
    if (value) window.localStorage.setItem(STORAGE_KEY, value);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be off; the change then holds for the visit only.
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Her backup email, or "" when she hasn't added one. */
export function useBackupEmail(): string {
  return useSyncExternalStore(subscribe, read, () => "");
}

type RowProps = { label: string; children: ReactNode; end?: ReactNode };

/**
 * The backup email in Profile's account group, drawn with the page's own row. Add or Change opens
 * a field in place; Send a code shows the code step; the code adds it. Remove is in the field's
 * step, so it is never one tap from the row. Focus goes into each step as it opens, and back to
 * the row's button when it closes.
 */
export function BackupEmail({
  main,
  Row,
  formClassName,
  mutedClassName,
  lineClassName,
  saidClassName,
  onSaid,
  onClose,
}: {
  main: string;
  /** Inline, as a row with Add or Change. Without it, it opens straight on its form (in a
   *  Sheet, from a settings row) and `onClose` ends it. */
  Row?: (props: RowProps) => ReactNode;
  onClose?: () => void;
  formClassName: string;
  mutedClassName: string;
  lineClassName: string;
  saidClassName: string;
  /** What it says when a step closes, for the group's own message line. */
  onSaid: (said: string) => void;
}) {
  const backup = useBackupEmail();
  const [step, setStep] = useState<"view" | "edit" | "code">(Row ? "view" : "edit");
  const [draft, setDraft] = useState(Row ? "" : backup);
  const [error, setError] = useState<string>();
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const [said, setSaid] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const opened = useRef(false);

  useEffect(() => {
    if (!opened.current) {
      opened.current = true;
      return;
    }
    // The row has no wrapper of its own, so the list's dividers still fall between rows.
    const target =
      step === "view"
        ? document.querySelector<HTMLElement>(`[aria-label="${C.addName}"], [aria-label="${C.changeName}"]`)
        : box.current?.querySelector<HTMLElement>("input");
    target?.focus({ preventScroll: step === "view" });
  }, [step]);

  function close(message: string) {
    setSaid("");
    onSaid(message);
    setError(undefined);
    setCode("");
    setWrong(false);
    if (!Row) return onClose?.();
    setStep("view");
  }

  if (step === "code") {
    return (
      <div ref={box} className={formClassName}>
        <p>
          <b>{C.confirmHeading}</b>
        </p>
        <p className={mutedClassName}>{C.confirmLede(draft)}</p>
        <CodeField
          label={C.codeLabel}
          value={code}
          error={wrong ? C.wrong : undefined}
          onChange={(value) => {
            setCode(value);
            setWrong(false);
            setSaid("");
            if (value.length < 6) return;
            if (isAcceptedCode(value)) {
              write(draft);
              close(C.added(draft));
              return;
            }
            setCode("");
            setWrong(true);
          }}
        />
        <div className="eprof__actions">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCode("");
              setWrong(false);
              setSaid(C.resent);
            }}
          >
            {C.resend}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => close(C.notAdded)}>
            {C.dontAdd}
          </Button>
        </div>
        <output className={saidClassName}>{said}</output>
      </div>
    );
  }

  if (step === "edit") {
    return (
      <div ref={box}>
        <form
          className={formClassName}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const value = draft.trim();
            const problem = !value
              ? C.missing
              : !looksLikeEmail(value)
                ? C.invalid
                : value.toLowerCase() === main.toLowerCase()
                  ? C.sameAsMain
                  : undefined;
            setError(problem);
            if (problem) return;
            if (value.toLowerCase() === backup.toLowerCase()) return close(C.unchanged);
            setDraft(value);
            setStep("code");
          }}
        >
          <Input
            label={C.label}
            hint={C.fieldHint}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={draft}
            error={error}
            onChange={(event) => {
              setDraft(event.target.value);
              setError(undefined);
            }}
          />
          <div className="eprof__actions">
            <Button type="submit" size="sm">
              {C.save}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => close("")}>
              {C.cancel}
            </Button>
          </div>
          {backup ? (
            <button
              type="button"
              className="link link--standalone"
              onClick={() => {
                write("");
                close(C.removed);
              }}
            >
              {C.remove}
            </button>
          ) : null}
        </form>
      </div>
    );
  }

  if (!Row) return null;
  return (
    <Row
        label={C.label}
        end={
          <Button
            variant="secondary"
            size="sm"
            aria-label={backup ? C.changeName : C.addName}
            onClick={() => {
              setDraft(backup);
              setSaid("");
              onSaid("");
              setStep("edit");
            }}
          >
            {backup ? C.change : C.add}
          </Button>
        }
      >
        {backup || <span className={mutedClassName}>{C.none}</span>}
        <span className={`${mutedClassName} ${lineClassName}`}>{C.why}</span>
    </Row>
  );
}
