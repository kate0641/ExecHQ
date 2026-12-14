"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Checkbox } from "@/components/form/Checkbox";
import { CodeField } from "@/components/form/CodeField";
import { Input } from "@/components/form/Input";
import { Sheet } from "@/components/layout/Sheet";
import { AccountPicker } from "@/components/login/AccountPicker";
import { MailNotification } from "@/components/login/MailNotification";
import { ProviderButtons } from "@/components/login/ProviderButtons";
import { SignInEmail } from "@/components/login/SignInEmail";
import { Notice } from "@/components/onboarding/Notice";
import { WelcomeSplit } from "@/components/onboarding/WelcomeSplit";
import { DetailPanel } from "@/components/profile/DetailPanel";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { useStatusBarTone } from "@/lib/device-tone";
import { MVP_HREF } from "@/flows/execengine-mvp/sections";
import { conceptHref } from "@/lib/manifest";
import { MAYA } from "@/mock/account";
import { loopActions } from "@/lib/loop-store";
import {
  EMAIL_DELAY_MS,
  LOGIN_COPY as C,
  LOGIN_PROVISIONAL,
  MVP_RECOVERY_COPY as R,
  PROVIDER_ACCOUNTS,
  RESEND_SECONDS,
  SIGN_IN_CODE,
  isAcceptedCode,
  WRONG_CODE_TRIES,
  looksLikeEmail,
  type Provider,
  type ProviderAccount,
} from "@/mock/login";

/**
 * ExecEngine MVP, the login: how a member who already has an account gets back in. A copy of
 * Erik Lite's Login (itself Login Concept 1 — Open page, one centred screen on web), brought back
 * for the MVP; the original stays archived as it was.
 *
 * The same welcome as the start of onboarding: a dark panel with the wordmark,
 * one serif line and the promise, over (phone) or beside (tablet, web) a
 * white sheet with the sign-in. A pill field, a full-width Log in button, and
 * Google and Apple as traditional buttons, with a line about privacy at the
 * foot. After the first screen the panel shrinks to a band on the phone, so
 * the form stays in reach.
 *
 * A one-time code is the main way in. After it is asked for, the email
 * arrives as the phone's notification; tapping it opens the drawn email in a
 * sheet, as another app would, and the six digits in it are typed here.
 * Google and Apple open a stand-in for their own pickers, which offer
 * the case that matters: a work account, or a hidden relay address.
 *
 * Can't get into that inbox? sends a code to her backup email, if she added one in Profile, then
 * she chooses a new email and confirms it with its own code. Without a backup, the support team
 * moves the account.
 *
 * A successful sign-in goes to the MVP's Home; New to ExecEngine? goes to the MVP's onboarding.
 * Nothing is sent and nothing is stored.
 */

const HOME = MVP_HREF;
const ONBOARDING = conceptHref("execengine-mvp", "onboarding");
const HEADING = "login-heading";

type Screen = "sign-in" | "inbox" | "expired" | "other-account" | "lost" | "backup-code" | "new-email" | "new-code";
type SheetId = Provider | "email" | "recovery" | "private" | null;

export function MvpLogin() {
  const router = useRouter();

  // The dark panel runs to the top edge of the phone.
  useStatusBarTone("inverse");
  const [screen, setScreen] = useState<Screen>("sign-in");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [keep, setKeep] = useState(true);
  const [sentTo, setSentTo] = useState(MAYA.email);
  const [code, setCode] = useState("");
  // Wrong tries on this code, and whether the last one was wrong.
  const [tries, setTries] = useState(0);
  const [wrong, setWrong] = useState(false);
  const codeBox = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(false);
  const [resendLeft, setResendLeft] = useState(0);
  const [sheet, setSheet] = useState<SheetId>(null);
  const [otherWhy, setOtherWhy] = useState<Provider>("google");
  const [message, setMessage] = useState("");
  // Getting back in without the main inbox: the new email she chooses.
  const [newEmail, setNewEmail] = useState("");
  const [newEmailError, setNewEmailError] = useState<string>();
  const moved = useRef(false);

  // Each screen change moves focus to its heading. Not on first paint.
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    document.getElementById(HEADING)?.focus();
  }, [screen]);

  // The email arrives a moment after it is asked for.
  useEffect(() => {
    if (screen !== "inbox" || arrived) return;
    const timer = window.setTimeout(() => {
      setArrived(true);
      setMessage(C.inbox.arrived);
    }, EMAIL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [screen, arrived, sentTo]);

  // The resend waits a little, so it cannot be pressed over and over.
  useEffect(() => {
    if (resendLeft <= 0) return;
    const timer = window.setTimeout(() => setResendLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendLeft]);

  function send(to: string) {
    setSentTo(to);
    setCode("");
    setTries(0);
    setWrong(false);
    setArrived(false);
    setResendLeft(RESEND_SECONDS);
    setSheet(null);
    setScreen("inbox");
  }

  /** A fresh code for one of the recovery steps. */
  function freshCode(next: Screen) {
    setCode("");
    setTries(0);
    setWrong(false);
    setResendLeft(RESEND_SECONDS);
    setScreen(next);
  }

  function signIn(said: string = C.signedIn) {
    setSheet(null);
    setMessage(said);
    router.push(HOME);
  }

  function chooseAccount(provider: Provider, account: ProviderAccount) {
    if (account.matches) {
      signIn();
      return;
    }
    setOtherWhy(provider);
    setSheet(null);
    setScreen("other-account");
  }

  function sheetContent() {
    if (sheet === "email") {
      return (
        <SignInEmail
          email={sentTo}
          code={SIGN_IN_CODE}
          onBack={() => setSheet(null)}
          onExpired={() => {
            setSheet(null);
            setScreen("expired");
          }}
        />
      );
    }
    if (sheet === "private") {
      return (
        <DetailPanel heading={C.private.heading} headingId="login-sheet-heading" onClose={() => setSheet(null)}>
          <ul className="login__never">
            {C.private.rows.map((row) => (
              <li key={row.who}>
                <Icon name="close" size={16} />
                <span>
                  <b>{row.who}</b>
                  {row.body}
                </span>
              </li>
            ))}
          </ul>
          <Button variant="secondary" fullWidth onClick={() => setSheet(null)}>
            {C.private.close}
          </Button>
        </DetailPanel>
      );
    }
    if (sheet === "recovery") {
      return (
        <DetailPanel heading={R.support.heading} headingId="login-sheet-heading" onClose={() => setSheet(null)}>
          <p className="detail-panel__body">{R.support.body}</p>
          <Button variant="secondary" fullWidth onClick={() => setSheet(null)}>
            {R.support.close}
          </Button>
        </DetailPanel>
      );
    }
    if (sheet === "google" || sheet === "apple") {
      const name = C.signIn.providers[sheet];
      const provider = sheet;
      return (
        <DetailPanel
          heading={C.picker.heading(name)}
          headingId="login-sheet-heading"
          lead={C.picker.lede(name)}
          onClose={() => setSheet(null)}
        >
          <AccountPicker accounts={PROVIDER_ACCOUNTS[provider]} onChoose={(a) => chooseAccount(provider, a)} />
          <p className="login__small">{LOGIN_PROVISIONAL.marks}</p>
        </DetailPanel>
      );
    }
    return null;
  }

  const sheetLabel =
    sheet === "email"
      ? C.email.subject
      : sheet === "recovery"
        ? R.support.heading
        : sheet === "private"
          ? C.private.heading
          : sheet
            ? C.picker.heading(C.signIn.providers[sheet])
            : "";

  /** The six boxes, as on the inbox screen: a wrong code clears them, and after five it stops working. */
  function codeBoxes(label: string, onRight: () => void) {
    return (
      <div ref={codeBox}>
        <CodeField
          label={label}
          value={code}
          error={wrong ? C.inbox.wrongCode : undefined}
          onChange={(value) => {
            setCode(value);
            setWrong(false);
            if (value.length < 6) return;
            if (isAcceptedCode(value)) {
              onRight();
              return;
            }
            const used = tries + 1;
            setTries(used);
            setCode("");
            if (used >= WRONG_CODE_TRIES) {
              setScreen("expired");
              return;
            }
            setWrong(true);
            codeBox.current?.querySelector("input")?.focus();
          }}
        />
      </div>
    );
  }

  /** Send it again, after a short wait, for a recovery code. */
  function resendLink() {
    return resendLeft > 0 ? (
      <span className="login__small">{C.inbox.resendIn(resendLeft)}</span>
    ) : (
      <button
        type="button"
        className="login__link"
        onClick={() => {
          setResendLeft(RESEND_SECONDS);
          setMessage(C.inbox.resent);
        }}
      >
        {C.inbox.resend}
      </button>
    );
  }

  /** What the sheet shows for the current screen. */
  let view: { eyebrow?: string; title: string; description?: string; children: React.ReactNode; footer?: React.ReactNode };

  if (screen === "sign-in") {
    view = {
      eyebrow: C.signIn.kicker,
      title: C.signIn.heading,
      description: C.welcome.lede,
      children: (
        <>
          <form
            className="login__form"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              const value = email.trim();
              if (!value) setEmailError(C.signIn.empty);
              else if (!looksLikeEmail(value)) setEmailError(C.signIn.malformed);
              else send(value);
            }}
          >
            <Input
              variant="pill"
              label={C.signIn.emailLabel}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              error={emailError}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailError(undefined);
              }}
            />
            <Checkbox label={C.signIn.keep} checked={keep} onChange={(event) => setKeep(event.target.checked)} />
            <Button type="submit" fullWidth>
              {C.signIn.send}
            </Button>
          </form>
          <p className="login__small">{C.signIn.or}</p>
          <ProviderButtons onChoose={(p) => setSheet(p)} />
          <p className="login__small login__new">
            {C.signIn.newHere}{" "}
            <Link className="login__link" href={ONBOARDING}>
              {C.signIn.start}
            </Link>
          </p>
        </>
      ),
      footer: (
        <p className="login__privacy">
          <Icon name="lock" size={16} />
          <span>{C.private.line}</span>{" "}
          <button type="button" className="login__link" onClick={() => setSheet("private")}>
            {C.private.more}
          </button>
        </p>
      ),
    };
  } else if (screen === "inbox") {
    view = {
      title: C.inbox.heading,
      description: C.inbox.lede(sentTo),
      children: (
        <>
          <div ref={codeBox}>
            <CodeField
              label={C.inbox.codeLabel}
              value={code}
              error={wrong ? C.inbox.wrongCode : undefined}
              onChange={(value) => {
                setCode(value);
                setWrong(false);
                if (value.length < 6) return;
                if (isAcceptedCode(value)) {
                  signIn();
                  return;
                }
                // Wrong: the boxes clear and the cursor goes back to the
                // first. After five, the code stops working.
                const used = tries + 1;
                setTries(used);
                setCode("");
                if (used >= WRONG_CODE_TRIES) {
                  setScreen("expired");
                  return;
                }
                setWrong(true);
                codeBox.current?.querySelector("input")?.focus();
              }}
            />
          </div>
          <p className="login__actions">
            {resendLeft > 0 ? (
              <span className="login__small">{C.inbox.resendIn(resendLeft)}</span>
            ) : (
              <button
                type="button"
                className="login__link"
                onClick={() => {
                  send(sentTo);
                  setMessage(C.inbox.resent);
                }}
              >
                {C.inbox.resend}
              </button>
            )}
            <button type="button" className="login__link" onClick={() => setScreen("sign-in")}>
              {C.inbox.otherAddress}
            </button>
          </p>
          <p className="login__small">
            {C.inbox.nothing}{" "}
            <button type="button" className="login__link" onClick={() => setScreen("lost")}>
              {C.inbox.lostAccess}
            </button>
          </p>
        </>
      ),
    };
  } else if (screen === "lost") {
    view = {
      title: R.lost.heading,
      description: R.lost.lede,
      children: (
        <div className="login__buttons">
          <Button fullWidth onClick={() => freshCode("backup-code")}>
            {R.lost.send}
          </Button>
          <button type="button" className="login__link" onClick={() => setSheet("recovery")}>
            {R.lost.noBackup}
          </button>
          <button type="button" className="login__link" onClick={() => setScreen("inbox")}>
            {R.lost.back}
          </button>
        </div>
      ),
    };
  } else if (screen === "backup-code") {
    view = {
      title: R.backupCode.heading,
      description: R.backupCode.lede(sentTo),
      children: (
        <>
          {codeBoxes(R.backupCode.codeLabel, () => {
            setNewEmail("");
            setNewEmailError(undefined);
            setScreen("new-email");
          })}
          <p className="login__actions">
            {resendLink()}
            <button type="button" className="login__link" onClick={() => setSheet("recovery")}>
              {R.lost.noBackup}
            </button>
          </p>
        </>
      ),
    };
  } else if (screen === "new-email") {
    view = {
      title: R.newEmail.heading,
      description: R.newEmail.lede,
      children: (
        <form
          className="login__form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const value = newEmail.trim();
            const problem = !value
              ? C.signIn.empty
              : !looksLikeEmail(value)
                ? C.signIn.malformed
                : value.toLowerCase() === sentTo.toLowerCase()
                  ? R.newEmail.same
                  : undefined;
            setNewEmailError(problem);
            if (problem) return;
            setNewEmail(value);
            freshCode("new-code");
          }}
        >
          <Input
            variant="pill"
            label={R.newEmail.label}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={newEmail}
            error={newEmailError}
            onChange={(event) => {
              setNewEmail(event.target.value);
              setNewEmailError(undefined);
            }}
          />
          <Button type="submit" fullWidth>
            {R.newEmail.send}
          </Button>
        </form>
      ),
    };
  } else if (screen === "new-code") {
    view = {
      title: R.newCode.heading,
      description: R.newCode.lede(newEmail),
      children: (
        <>
          {codeBoxes(R.newCode.codeLabel, () => {
            loopActions.updateAccount({ email: newEmail });
            signIn(R.done(newEmail));
          })}
          <p className="login__actions">
            {resendLink()}
            <button type="button" className="login__link" onClick={() => setScreen("new-email")}>
              {C.inbox.otherAddress}
            </button>
          </p>
        </>
      ),
    };
  } else if (screen === "expired") {
    view = {
      title: C.expired.heading,
      description: C.expired.lede(sentTo),
      children: (
        <div className="login__buttons">
          <Button fullWidth onClick={() => send(sentTo)}>
            {C.expired.send}
          </Button>
          <button type="button" className="login__link" onClick={() => setScreen("sign-in")}>
            {C.inbox.otherAddress}
          </button>
        </div>
      ),
    };
  } else {
    view = {
      title: C.otherAccount.heading,
      description: C.otherAccount.lede,
      children: (
        <>
          <Notice tone="explain" label={LOGIN_PROVISIONAL.label}>
            {otherWhy === "apple" ? LOGIN_PROVISIONAL.relay : LOGIN_PROVISIONAL.work}
          </Notice>
          <div className="login__buttons">
            <Button fullWidth onClick={() => setScreen("sign-in")}>
              {C.otherAccount.back}
            </Button>
            <Button variant="secondary" fullWidth onClick={() => router.push(ONBOARDING)}>
              {C.otherAccount.fresh}
            </Button>
          </div>
        </>
      ),
    };
  }

  return (
    <>
      <WelcomeSplit
        quote={C.welcome.quote}
        eyebrow={view.eyebrow}
        title={view.title}
        description={view.description}
        headingId={HEADING}
        footer={view.footer}
        compact={screen !== "sign-in"}
        stackOnTablet
        centred
        // On web, one centred screen, not split, as Erik Lite's (styles/app.css, .erik-login).
        className="erik-login"
        overlay={
          screen === "inbox" && arrived && sheet === null ? (
            <div className="login__notification">
              <MailNotification
                from={C.email.from}
                subject={C.email.subject}
                preview={C.email.preview}
                onOpen={() => setSheet("email")}
              />
            </div>
          ) : null
        }
      >
        <div className="login">{view.children}</div>
      </WelcomeSplit>
      <Sheet open={sheet !== null} onClose={() => setSheet(null)} label={sheetLabel} className={sheet === "email" ? "sheet--tall" : undefined}>
        {sheetContent()}
      </Sheet>
      <output className="u-visually-hidden">{message}</output>
    </>
  );
}

export default MvpLogin;
