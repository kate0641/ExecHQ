"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/primitives/Button";
import { Input } from "@/components/form/Input";
import { loopActions } from "@/lib/loop-store";
import { MAYA } from "@/mock/account";

/**
 * Her organization, from Profile: she joins one with the access code her program sent, or leaves
 * the one she is in. Leaving keeps her account and everything in it; she is only taken out of
 * its totals. Any code that isn't empty is taken, as in onboarding, so a reviewer can type anything.
 */
export const ORG_COPY = {
  join: "Join an organization",
  joinName: "Join an organization with an access code",
  codeLabel: "Access code",
  codeHint: "From your program’s invitation email.",
  joinButton: "Join",
  cancel: "Cancel",
  missing: "Enter your access code.",
  joined: (name: string) => `You’ve joined ${name}. It sees only totals for the whole group.`,
  leave: "Leave",
  leaveLabel: "Leave the organization",
  leaveName: (name: string) => `Leave ${name}`,
  leaveBody: "Your account and everything in it stay yours.",
  leaveHeading: (name: string) => `Leave ${name}?`,
  leaveAsk: (name: string) => `Your account and everything in it stay yours. ${name} stops counting you in its totals. To join again, you’ll need an access code.`,
  leaveConfirm: "Leave",
  stay: "Stay a member",
  left: (name: string) => `You’ve left ${name}. This account is yours alone.`,
};

/** She joins with a code: the program it belongs to, from today. Only its last four are kept. */
export function joinOrg(code: string, today: string) {
  const clean = code.replace(/[^a-z0-9]/gi, "").toUpperCase();
  loopActions.updateAccount({ org: { ...MAYA.org!, joinedOn: today, code: clean.slice(-4) } });
}

export function leaveOrg() {
  loopActions.updateAccount({ org: undefined });
}

/** Join an organization: a button, then the code's field with Join and Cancel. Focus goes to the
 *  field as it opens, and back to the button if she cancels. */
export function JoinOrg({ today, onJoined, onCancel, className }: { today: string; onJoined: (name: string) => void; /** In a Sheet: opens on its form, and Cancel ends it. */ onCancel?: () => void; className?: string }) {
  const [open, setOpen] = useState(Boolean(onCancel));
  const [code, setCode] = useState("");
  const [tried, setTried] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) box.current?.querySelector("input")?.focus({ preventScroll: true });
    else if (wasOpen.current) box.current?.querySelector("button")?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);
  const missing = tried && !code.trim();
  return (
    <div ref={box} className={className}>
      {open ? (
        <form
          className="org-join"
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            if (!code.trim()) return;
            joinOrg(code, today);
            onJoined(MAYA.org!.name);
          }}
        >
          <Input
            label={ORG_COPY.codeLabel}
            hint={ORG_COPY.codeHint}
            value={code}
            autoComplete="off"
            onChange={(event) => setCode(event.target.value)}
            error={missing ? ORG_COPY.missing : undefined}
          />
          <div className="who-box__actions">
            <Button type="submit" size="sm">
              {ORG_COPY.joinButton}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setCode("");
                setTried(false);
                if (onCancel) return onCancel();
                setOpen(false);
              }}
            >
              {ORG_COPY.cancel}
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="secondary" size="sm" aria-label={ORG_COPY.joinName} onClick={() => setOpen(true)}>
          {ORG_COPY.join}
        </Button>
      )}
    </div>
  );
}
