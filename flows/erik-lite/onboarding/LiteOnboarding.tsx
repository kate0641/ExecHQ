"use client";

import { Suspense, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CodeField } from "@/components/form/CodeField";
import { Input } from "@/components/form/Input";
import { Sheet } from "@/components/layout/Sheet";
import { AccountPicker } from "@/components/login/AccountPicker";
import { MailNotification } from "@/components/login/MailNotification";
import { ProviderButtons } from "@/components/login/ProviderButtons";
import { SignInEmail } from "@/components/login/SignInEmail";
import { DetailPanel } from "@/components/profile/DetailPanel";
import { GuidePage, type SkyGlow } from "@/components/onboarding/GuidePage";
import { Notice } from "@/components/onboarding/Notice";
import { WelcomeSplit } from "@/components/onboarding/WelcomeSplit";
import { ProductIntro } from "@/components/onboarding/ProductIntro";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import {
  useOnboardingFlow,
  type AccountRoute,
  type OnboardingFlow,
  type OnboardingStep,
} from "@/flows/erik-lite/onboarding/shared";
import { loopActions } from "@/lib/loop-store";
import { useLiteLoop } from "@/flows/erik-lite/records";
import { liteHref, toLite } from "@/flows/erik-lite/href";
import { NorthStar } from "./NorthStar";
import { saveNorthStar, type NorthStarSaved } from "@/flows/erik-lite/plan/welcome";
import { PlanReady } from "./PlanReady";
import { useStatusBarTone } from "@/lib/device-tone";
import { useStepNav } from "@/lib/step-nav";
import { useViewport } from "@/lib/viewport-context";
import {
  DONE_C1,
  EDIT_FLOW_COPY,
  GUIDE_C3,
  SIGNUP_PROVIDER_ACCOUNTS,
  checkEmail,
  isValidInviteCode,
} from "@/mock/onboarding";
import {
  EMAIL_DELAY_MS,
  LOGIN_COPY,
  LOGIN_PROVISIONAL,
  RESEND_SECONDS,
  SIGN_IN_CODE,
  isAcceptedCode,
  WRONG_CODE_TRIES,
  type Provider,
} from "@/mock/login";

/**
 * ExecEngine Lite's onboarding, cut down from Concept 3 (Kate, 2 Dec): Welcome, What ExecEngine is,
 * Account (and Check your email for a typed address), Your north star, and Your plan, where it ends.
 * Picking a plan, I can't decide's long way, the reflections, the questions, the old plan page and
 * the first story draft are cut. The real onboarding (flows/onboarding) keeps all of them.
 *
 * Pages map to the shared step they belong to, so a step-bar jump fills in everything before it.
 */
type PageId = "welcome" | "about" | "account" | "verify" | "north" | "ready";

interface Page {
  id: PageId;
  /** The step bar's name for it. */
  label: string;
  /** The shared step it belongs to, for jumps and for the flow's own state. */
  step: OnboardingStep;
  /** Left out of the step bar: reached from another page, not jumped to. */
  offBar?: boolean;
  /** Reached only from another page, never by moving on. */
  aside?: boolean;
  /** After onboarding: the plan's first step, begun from the plan page if she likes.
   *  No progress line, since it is the product rather than setup. */
  branch?: boolean;
}

const PAGES: Page[] = [
  { id: "welcome", label: "Welcome", step: "account" },
  { id: "about", label: "What ExecEngine is", step: "account" },
  { id: "account", label: "Account", step: "account" },
  // The emailed code, for a typed address only: Google and Apple have
  // confirmed theirs, so Account moves past it (2026-10-08).
  { id: "verify", label: "Check your email", step: "account", offBar: true, aside: true },
  // Lite: her north star, as a conversation (Kate, 2 Dec): where she is and where she's going.
  { id: "north", label: "Your north star", step: "direction" },
  // Lite: the end of onboarding, after Get started: her plan and its first move (Kate, 2 Dec).
  // Everything the real onboarding asks after this is cut from Lite.
  { id: "ready", label: "Your plan", step: "plan" },
];
/** Steps with no drawer, flooded navy so the flow alternates quiet screens with ExecEngine moments. */
const NAVY_PAGES = new Set<string>(["about", "ready"]);

type Frame = Pick<ComponentProps<typeof GuidePage>, "headingId" | "part" | "file" | "sky" | "glow" | "progress">;

/** The sky's glow moves round the panel from one page to the next. */
const GLOW_FOR: Partial<Record<PageId, SkyGlow>> = {
  account: "top-right",
  verify: "bottom-right",
};

/** The progress line: how far through the pages she moves on through, Welcome excluded. The emailed
 *  code shows the fill of Account, the page it came from. */
const PROGRESS_PAGES = PAGES.filter((page) => !page.aside && page.id !== "welcome").map((page) => page.id);
function progressAt(id: PageId): number | undefined {
  const at = PROGRESS_PAGES.indexOf(id === "verify" ? "account" : id);
  return at < 0 ? undefined : (at + 1) / PROGRESS_PAGES.length;
}

const STEP_NAV = PAGES.filter((page) => !page.offBar).map((page) => ({ id: page.id, label: page.label }));
/** Changing her direction from the Plan: her north star again. */
const EDIT_STEP_NAV = STEP_NAV.filter((entry) => entry.id === "north");
const pageIndex = (id: PageId) => PAGES.findIndex((page) => page.id === id);
/** The step bar entry a page falls under: itself, or the last one before it. */
function barEntry(id: PageId): PageId {
  for (let i = pageIndex(id); i >= 0; i--) if (!PAGES[i].offBar) return PAGES[i].id;
  return "welcome";
}

/**
 * Lite's onboarding, or its edit mode: `?edit=1` (Change your direction, on the Plan) opens it on
 * her north star, and Get started saves it and goes back to the Plan.
 */
export function LiteOnboarding() {
  return (
    <Suspense fallback={null}>
      <OnboardingEntry />
    </Suspense>
  );
}

function OnboardingEntry() {
  const editing = useSearchParams().has("edit");
  return <OnboardingGuide key={editing ? "edit" : "new"} edit={editing} />;
}

function OnboardingGuide({ edit }: { edit: boolean }) {
  const flow = useOnboardingFlow();
  const loop = useLiteLoop();
  const { state, dispatch } = flow;
  const headingId = useId();
  const router = useRouter();

  // Changing her direction from the Plan opens on her north star.
  const [pageId, setPageId] = useState<PageId>(edit ? "north" : "welcome");
  const { viewport } = useViewport();
  // The welcome and the navy steps are navy edge to edge on a phone, so the status bar is too.
  useStatusBarTone((pageId === "welcome" || NAVY_PAGES.has(pageId)) && viewport !== "web" ? "inverse" : "default");
  // Lite: her north star as Get started left it, for the last page.
  const [northSaid, setNorthSaid] = useState<NorthStarSaved | null>(null);

  /** Moves on, keeping the shared flow's step in step with the page. */
  function goTo(id: PageId) {
    const target = PAGES[pageIndex(id)];
    if (target.step !== state.step) dispatch({ type: "go-to", step: target.step });
    setPageId(id);
  }
  /** The next page she moves on to, passing pages reached only from another. */
  const next = () => {
    let i = pageIndex(pageId) + 1;
    while (i < PAGES.length - 1 && PAGES[i].aside) i++;
    goTo(PAGES[Math.min(i, PAGES.length - 1)].id);
  };

  useStepNav(edit ? EDIT_STEP_NAV : STEP_NAV, barEntry(pageId), (id) => {
    const target = PAGES[pageIndex(id as PageId)];
    flow.jumpTo(target.step);
    setPageId(target.id);
  });

  // Focus moves to the new page's heading, never on first paint.
  const previous = useRef(pageId);
  useEffect(() => {
    if (previous.current === pageId) return;
    previous.current = pageId;
    document.getElementById(headingId)?.focus();
  }, [pageId, headingId]);

  function frame(): Frame {
    return { headingId, sky: true, glow: GLOW_FOR[pageId], progress: progressAt(pageId) };
  }

  /** Home, with its first-visit tour. */
  function goHome() {
    router.push(toLite(`${DONE_C1.homeHref}?tour=1`));
  }

  switch (pageId) {
    case "welcome": {
      // Both ways in (Kate, 2026-11-13): someone with an account goes to Login.
      const logIn = (
        <p className="guide__login">
          {GUIDE_C3.welcome.haveAccount}{" "}
          <Link className="link" href={liteHref("login", "concept-1")}>
            {GUIDE_C3.welcome.logIn}
          </Link>
        </p>
      );
      // On web the welcome splits, as Login's does: the wordmark and the serif
      // line on a dark panel, the statement and the way in on the sheet.
      if (viewport === "web")
        return (
          <WelcomeSplit
            quote={GUIDE_C3.welcome.quote}
            title={GUIDE_C3.welcome.title}
            description={GUIDE_C3.welcome.lede}
            headingId={headingId}
            primaryLabel={GUIDE_C3.welcome.cta}
            onPrimary={next}
            footer={logIn}
            centred
          />
        );
      return (
        <GuidePage
          cover
          wordmark
          headingId={headingId}
          title={GUIDE_C3.welcome.title}
          lede={GUIDE_C3.welcome.lede}
          primaryLabel={GUIDE_C3.welcome.cta}
          onPrimary={next}
          after={logIn}
        >
          <p className="guide__quote">{GUIDE_C3.welcome.quote}</p>
        </GuidePage>
      );
    }

    case "about": {
      const c = GUIDE_C3.about;
      return (
        <GuidePage
          {...frame()}
          navy
          kicker={c.kicker}
          title={c.title}
          lede={c.lede}
          primaryLabel={c.cta}
          onPrimary={next}
        >
          <ProductIntro points={c.points} toolsLabel={c.toolsLabel} tools={c.tools} privacy={c.privacy} />
        </GuidePage>
      );
    }

    case "account":
      return (
        <AccountPage
          flow={flow}
          frame={frame()}
          onDone={(confirmed) => (confirmed ? next() : goTo("verify"))}
        />
      );

    case "verify":
      return (
        <VerifyPage
          flow={flow}
          behind={<AccountPage flow={flow} frame={frame()} onDone={() => {}} />}
          onDone={next}
          onOtherAddress={() => goTo("account")}
        />
      );

    case "north":
      return (
        <NorthStar
          frame={{ headingId, progress: edit ? undefined : progressAt(pageId) }}
          onDone={(said) => {
            // Get started (Kate, 2 Dec): her direction and role are saved, then her plan.
            dispatch({ type: "set-direction", direction: said.direction, source: said.source });
            loopActions.updateAccount({
              direction: said.direction,
              jobTitle: said.role || undefined,
              towardShort: undefined,
              towardVerb: undefined,
            });
            saveNorthStar({ statement: said.statement, direction: said.direction });
            // Changing it from the Plan goes back to the Plan.
            if (edit) return router.push(toLite(EDIT_FLOW_COPY.backTo));
            setNorthSaid({ statement: said.statement, direction: said.direction });
            goTo("ready");
          }}
        />
      );

    case "ready":
      return (
        <PlanReady
          frame={{ headingId }}
          statement={northSaid?.statement ?? ""}
          direction={northSaid?.direction ?? loop.account.direction}
          onWork={(href) => router.push(href ?? liteHref("plan", "concept-3"))}
          onHome={goHome}
        />
      );
  }
}

/** What every page component is handed. */
interface PageProps {
  flow: OnboardingFlow;
  frame: Frame;
  onDone: () => void;
}

/** What the user said, back on the page, with the way to change it. */
/** What she said, with Change at the top right. On its own it sits in a card;
 *  `inCard` when a reads card already holds it. */
function Said({
  value,
  onChange,
  label,
  inCard = false,
}: {
  value: string;
  onChange: () => void;
  label?: string;
  inCard?: boolean;
}) {
  const said = (
    <div className="guide__said">
      <div className="read-head">
        <span className="guide__said-label">{label ?? GUIDE_C3.drawer.said}</span>
        <button
          type="button"
          className="edit-link"
          aria-label={`${GUIDE_C3.drawer.change}: ${label ?? GUIDE_C3.drawer.said}`}
          onClick={onChange}
        >
          <span className="edit-link__label">{GUIDE_C3.drawer.change}</span>
        </button>
      </div>
      <span className="guide__said-value">{value}</span>
    </div>
  );
  return inCard ? said : <div className="card card--reads">{said}</div>;
}

/**
 * The account: Google or Apple, or a personal email, and the invite code,
 * which everyone has (Kate, 2026-11-12). A work address is asked against, not
 * refused, and a code only changes who pays. A typed address is confirmed by a code on the next page; Google and
 * Apple, as on Login, have confirmed theirs, so `onDone` says which it was.
 */
function AccountPage({
  flow,
  frame,
  onDone,
}: Omit<PageProps, "onDone" | "drawer"> & { onDone: (confirmed: boolean) => void }) {
  const { state, dispatch } = flow;
  const c = GUIDE_C3.account;
  const names = LOGIN_COPY.signIn.providers;
  const [email, setEmail] = useState(state.answers.email ?? "");
  const [code, setCode] = useState(state.answers.inviteCode ?? "");
  // Google or Apple, once an account is picked in its window.
  const [route, setRoute] = useState<AccountRoute>(state.answers.accountRoute ?? "email");
  const [picker, setPicker] = useState<Provider | null>(null);
  // Everyone has an invite code, so it is a required field of its own (Kate, 2026-11-12).
  const [codeError, setCodeError] = useState(false);
  const [verdict, setVerdict] = useState<ReturnType<typeof checkEmail> | null>(null);
  const codeBox = useRef<HTMLDivElement>(null);
  const emailBox = useRef<HTMLDivElement>(null);
  // Set by Change on a Google or Apple address: the field it gives way to
  // takes the cursor, so focus is not lost with the button.
  const refocus = useRef(false);
  useEffect(() => {
    if (route !== "email" || !refocus.current) return;
    refocus.current = false;
    emailBox.current?.querySelector("input")?.focus();
  }, [route]);

  const via = route === "email" ? null : route;

  const ready = Boolean(email.trim()) && Boolean(code.trim());

  function submit() {
    if (!ready) return;
    const codeOk = isValidInviteCode(code);
    const check = checkEmail(email);
    setCodeError(!codeOk);
    setVerdict(check === "ok" ? null : check);
    if (!codeOk || check !== "ok") return;
    const address = email.trim();
    // Confirmed already: Google or Apple, or the address the code confirmed.
    const confirmed = via !== null || (state.answers.emailVerified && state.answers.email === address);
    dispatch({ type: "set-invite-code", code: code.trim() });
    dispatch({ type: "set-email", email: address, route });
    onDone(confirmed);
  }

  // Lite: the account is set up on the page itself, not in a drawer
  // (Kate, 2026-12-02). Continue stays pinned at the page's foot.
  return (
    <>
      <GuidePage
        {...frame}
        kicker={c.kicker}
        title={c.title}
        primaryLabel={c.cta}
        primaryDisabled={!ready}
        onPrimary={submit}
      >
        <div className="lite-account">
            {via ? (
              <Said
                label={c.viaLabel(names[via])}
                value={email}
                onChange={() => {
                  refocus.current = true;
                  setRoute("email");
                  setEmail("");
                }}
              />
            ) : (
              <>
                <ProviderButtons onChoose={setPicker} />
                <p className="login__or">{c.or}</p>
                <div ref={emailBox}>
                  <Input
                    label={c.ask}
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    hint={c.emailHint}
                    value={email}
                    error={
                      verdict === "empty"
                        ? "We need an email address to create the account."
                        : verdict === "malformed"
                          ? "That does not look like an email address."
                          : undefined
                    }
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setVerdict(null);
                    }}
                  />
                </div>
              </>
            )}
            <div ref={codeBox}>
              <Input
                label={c.inviteField}
                required
                autoComplete="off"
                hint={c.inviteHint}
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setCodeError(false);
                }}
              />
            </div>
            {codeError ? (
              <Notice tone="explain" title="We do not recognize that code" live>
                Check it against the invitation you were sent. A code only changes who pays, never what you get.
              </Notice>
            ) : null}
        </div>
      </GuidePage>
      <Sheet
        open={picker !== null}
        onClose={() => setPicker(null)}
        label={picker ? LOGIN_COPY.picker.heading(names[picker]) : ""}
      >
        {picker ? (
          <DetailPanel
            heading={LOGIN_COPY.picker.heading(names[picker])}
            headingId="account-picker-heading"
            lead={c.pickerLede(names[picker])}
            onClose={() => setPicker(null)}
          >
            <AccountPicker
              accounts={SIGNUP_PROVIDER_ACCOUNTS[picker]}
              onChoose={(account) => {
                const picked = SIGNUP_PROVIDER_ACCOUNTS[picker].find((a) => a.id === account.id);
                if (!picked) return;
                setEmail(picked.email);
                setVerdict(null);
                setRoute(picker);
                setPicker(null);
              }}
            />
            <p className="login__small">{LOGIN_PROVISIONAL.marks}</p>
          </DetailPanel>
        ) : null}
      </Sheet>
    </>
  );
}

/**
 * Confirming a typed address: the same 6-digit code as Login, emailed and
 * typed here. The email arrives a moment later as the phone's notification;
 * tapping it opens the drawn email. Login's wrong and expired code screens
 * are used here too (2026-10-08): only the code in the email confirms the
 * address, five wrong tries or the email's "open it again later" show the
 * code expired.
 */
function VerifyPage({
  flow,
  behind,
  onDone,
  onOtherAddress,
}: Pick<PageProps, "flow" | "onDone"> & { behind: ReactNode; onOtherAddress: () => void }) {
  const { state, dispatch } = flow;
  const c = GUIDE_C3.verify;
  const email = state.answers.email ?? "";
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const [tries, setTries] = useState(0);
  const [expired, setExpired] = useState(false);
  const codeBox = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(false);
  const [reading, setReading] = useState(false);
  const [resendLeft, setResendLeft] = useState(RESEND_SECONDS);
  const [message, setMessage] = useState("");

  // The email arrives a moment after it is sent, and again after a resend.
  useEffect(() => {
    if (arrived || expired) return;
    const timer = window.setTimeout(() => {
      setArrived(true);
      setMessage(c.arrived);
    }, EMAIL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [arrived, expired, c.arrived]);

  // The resend waits a little, so it cannot be pressed over and over.
  useEffect(() => {
    if (resendLeft <= 0) return;
    const timer = window.setTimeout(() => setResendLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendLeft]);

  // Expired and back is a change of screen, so focus goes to its heading.
  const wasExpired = useRef(expired);
  useEffect(() => {
    if (wasExpired.current === expired) return;
    wasExpired.current = expired;
    document.getElementById("verify-heading")?.focus();
  }, [expired]);

  function confirm() {
    if (code.length !== 6) return;
    if (!isAcceptedCode(code)) {
      // As on Login: the boxes clear and the cursor goes back to the first.
      // After five wrong tries the code stops working.
      const used = tries + 1;
      setTries(used);
      setCode("");
      if (used >= WRONG_CODE_TRIES) {
        setExpired(true);
        return;
      }
      setWrong(true);
      codeBox.current?.querySelector("input")?.focus();
      return;
    }
    dispatch({ type: "verify-email" });
    onDone();
  }

  /** A new code: the cells cleared, and the email on its way again. */
  function send() {
    setCode("");
    setWrong(false);
    setTries(0);
    setExpired(false);
    setArrived(false);
    setReading(false);
    setResendLeft(RESEND_SECONDS);
  }

  // Lite (Kate, 2026-12-02): a modal over the Account page she just filled
  // in, which stays in view behind it, in place of a page with a drawer. The
  // card rises in and its rows build one after another; the email arrives
  // inside it, above the code. Closing it goes back to Account.
  const headingId = "verify-heading";
  const resend = () => {
    send();
    setMessage(c.resent);
  };
  return (
    <>
      {behind}
      <Sheet
        open={!reading}
        onClose={onOtherAddress}
        label={expired ? LOGIN_COPY.expired.heading : c.title}
        className="sheet--modal lite-verify"
      >
        <button type="button" className="lite-modal__close" title={c.otherAddress} onClick={onOtherAddress}>
          <Icon name="close" size={20} />
          <span className="u-visually-hidden">{c.otherAddress}</span>
        </button>
        <p className="t-eyebrow lite-modal__kicker">{c.kicker}</p>
        {expired ? (
          <>
            <h2 className="lite-modal__title" id={headingId} tabIndex={-1}>
              {LOGIN_COPY.expired.heading}
            </h2>
            <p className="lite-modal__lede">{c.expiredLede(email)}</p>
            <div className="lite-modal__actions">
              <Button fullWidth onClick={resend}>
                {LOGIN_COPY.expired.send}
              </Button>
              <Button variant="secondary" fullWidth onClick={onOtherAddress}>
                {c.otherAddress}
              </Button>
            </div>
          </>
        ) : (
          <>
            <h2 className="lite-modal__title" id={headingId} tabIndex={-1}>
              {c.title}
            </h2>
            <p className="lite-modal__lede">{c.lede(email)}</p>
            <p className="login__small">{c.why}</p>
            {arrived ? (
              <div className="lite-verify__arrived">
                <MailNotification
                  from={LOGIN_COPY.email.from}
                  subject={c.email.subject}
                  preview={c.email.preview}
                  onOpen={() => setReading(true)}
                />
              </div>
            ) : null}
            <div ref={codeBox}>
              <CodeField
                label={c.ask}
                value={code}
                error={wrong ? LOGIN_COPY.inbox.wrongCode : undefined}
                onChange={(value) => {
                  setCode(value);
                  setWrong(false);
                }}
              />
            </div>
            {/* One line, to keep the card short enough for the page behind to show. */}
            <p className="login__small lite-verify__help">
              {c.nothing}{" "}
              {resendLeft > 0 ? (
                c.resendIn(resendLeft)
              ) : (
                <button type="button" className="login__link" onClick={resend}>
                  {c.resend}
                </button>
              )}
            </p>
            <div className="lite-modal__actions">
              <Button fullWidth disabled={code.length !== 6} onClick={confirm}>
                {c.cta}
              </Button>
            </div>
          </>
        )}
      </Sheet>
      <Sheet open={reading} onClose={() => setReading(false)} label={c.email.subject} className="sheet--tall">
        {reading ? (
          <SignInEmail
            email={email}
            code={SIGN_IN_CODE}
            message={c.email}
            headingId="verify-email-heading"
            onBack={() => setReading(false)}
            onExpired={() => {
              setReading(false);
              setExpired(true);
            }}
          />
        ) : null}
      </Sheet>
      <output className="u-visually-hidden">{message}</output>
    </>
  );
}

export default LiteOnboarding;
