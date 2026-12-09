"use client";

import { useEffect, useRef, useState } from "react";
import { CodeField } from "@/components/form/CodeField";
import { Button } from "@/components/primitives/Button";
import { loopActions } from "@/lib/loop-store";
import { isAcceptedCode } from "@/mock/login";
import { PROFILE_COPY as P } from "@/mock/profile";

const C = P.account.emailCode;

/**
 * A new email, confirmed by a code sent to it before it changes, as onboarding does. Shown in
 * place of the account fields once she saves a different address. Any six digits but 000000
 * work in the prototype; production checks the real code.
 */
export function EmailCode({ email, current, className, onDone }: { email: string; current: string; className?: string; onDone: (said: string) => void }) {
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const [said, setSaid] = useState("");
  // It opens as the next step, where the code is the only thing to do.
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.querySelector("input")?.focus(), []);
  return (
    <div className={className} ref={box}>
      <p className="eprof__value">
        <b>{C.heading}</b>
      </p>
      <p className="eprof__muted">{C.lede(email)}</p>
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
            loopActions.updateAccount({ email });
            onDone(C.changed(email));
            return;
          }
          setCode("");
          setWrong(true);
        }}
      />
      <div className="eprof__actions">
        <Button
          variant="secondary"
          onClick={() => {
            setCode("");
            setWrong(false);
            setSaid(C.resent);
          }}
        >
          {C.resend}
        </Button>
        <Button variant="secondary" onClick={() => onDone(C.kept(current))}>
          {C.keep}
        </Button>
      </div>
      <output className="eprof__said">{said}</output>
    </div>
  );
}
