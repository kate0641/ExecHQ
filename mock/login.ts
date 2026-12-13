/**
 * Words the Login concept uses, and the prototype's stand-ins for what a real
 * login would receive.
 *
 * Decisions on 2026-09-28: Google and Apple sit beside the email route, which reopens the brief's "personal email only" (flagged
 * below). The screen says the same thing whether or not an address has an
 * account, so it never reveals who is a member. After login the reviewer
 * lands on Home.
 *
 * Changed 2026-09-29 (Kate): the email route is a one-time code, not a link.
 * The email carries a 6-digit code and no button; she types it in the app,
 * which also works the same on any device.
 *
 * Nothing is sent. The email is drawn on screen so reviewers can see its
 * neutral subject line, which is the brief's lock-screen privacy rule.
 */

import { MAYA } from "@/mock/account";
import { GUIDE_C3 } from "@/mock/onboarding";

/** The code in the drawn email. */
export const SIGN_IN_CODE = "482913";

/** The one code a reviewer types to see the wrong-code error. */
export const WRONG_CODE = "000000";

/** Any six digits sign in, so a reviewer never has to open the drawn email
 *  to move on (Kate, 2026-11-13; was only SIGN_IN_CODE, 2026-10-08). 000000
 *  still shows the wrong-code error. Prototype only: the product checks the
 *  real code. */
export function isAcceptedCode(code: string): boolean {
  return /^\d{6}$/.test(code) && code !== WRONG_CODE;
}

/** Wrong tries before a code stops working and shows as expired. */
export const WRONG_CODE_TRIES = 5;

/** How long the resend waits, in seconds. Short, so reviewers can try it. */
export const RESEND_SECONDS = 30;

/** When the email arrives after it is asked for, in milliseconds. */
export const EMAIL_DELAY_MS = 1600;

export type Provider = "google" | "apple";

/** An account a provider's own picker might offer. `matches` is whether its
 *  address is the one on Maya's ExecEngine account. */
export interface ProviderAccount {
  id: string;
  title: string;
  detail: string;
  matches: boolean;
}

export const PROVIDER_ACCOUNTS: Record<Provider, ProviderAccount[]> = {
  google: [
    { id: "personal", title: MAYA.email, detail: "Personal: the address on her ExecEngine account", matches: true },
    { id: "work", title: "maya.chen@northwind.example", detail: "Work: her employer’s Google account", matches: false },
  ],
  apple: [
    { id: "share", title: "Share my email", detail: MAYA.email, matches: true },
    { id: "hide", title: "Hide my email", detail: "Apple makes up a relay address", matches: false },
  ],
};

export const LOGIN_COPY = {
  /** What ExecEngine is, in the same words as the start of onboarding. */
  /** The same serif line and promise as onboarding's Welcome, from one place,
   *  so the front door and the way back in say the same thing. */
  welcome: { quote: GUIDE_C3.welcome.quote, lede: GUIDE_C3.welcome.lede },

  signIn: {
    kicker: "Welcome back",
    heading: "Log in to ExecEngine",
    emailLabel: "Your email",
    keep: "Keep me logged in on this device",
    send: "Log in",
    or: "or",
    providers: { google: "Google", apple: "Apple" } satisfies Record<Provider, string>,
    providerLabel: (name: string) => `Continue with ${name}`,
    newHere: "New to ExecEngine?",
    start: "Start here",
    empty: "Enter your email address to get a login code.",
    malformed: "That doesn’t look like an email address. Check it and try again.",
  },

  inbox: {
    heading: "Enter your code",
    lede: (email: string) =>
      `If there’s an account for ${email}, we’ve sent a 6-digit code. It works for 10 minutes.`,
    codeLabel: "Type the code from the email.",
    codeName: "Six-digit code from the email",
    /** Under the boxes after a wrong code. */
    wrongCode: "That code doesn’t match. Check the latest email and try again.",
    resendIn: (seconds: number) => `Send it again in ${seconds}s`,
    resend: "Send it again",
    resent: "Sent again.",
    otherAddress: "Use a different address",
    nothing: "Nothing arrived? Check your junk folder.",
    lostAccess: "Can’t get into that inbox?",
    arrived: "New email from ExecEngine: Your login code.",
  },

  /** The drawn email. The subject and preview say nothing about her career. */
  email: {
    app: "Mail",
    back: "Inbox",
    from: "ExecEngine",
    subject: "Your login code",
    preview: "Here’s the code you asked for.",
    to: (email: string) => `to ${email} · now`,
    codeLead: "Type this code in ExecEngine to log in:",
    footer:
      "This code works for 10 minutes and only once. If you didn’t ask for it, you can ignore this email. No one can log in without it.",
    tryExpired: "Open it again after 10 minutes",
    note: "The subject and preview say nothing about her career, so nothing private shows on a lock screen.",
    noteLabel: "Note",
  },

  expired: {
    heading: "That code has expired",
    lede: (email: string) => `Login codes work for 10 minutes and only once. We can send a new one to ${email}.`,
    send: "Send a new code",
  },

  otherAccount: {
    heading: "That’s a different account",
    lede: "No ExecEngine account uses that address. Log in with the email you used when you joined, or start fresh.",
    back: "Log in with my email",
    fresh: "Start fresh",
  },

  picker: {
    heading: (name: string) => `Continue with ${name}`,
    lede: (name: string) => `In the product, ${name}’s own window opens here. This stands in for it.`,
  },

  /** The line at the foot of the page, and what "Learn more" opens. */
  private: {
    line: "Private to you.",
    more: "Learn more",
    heading: "Only you see this",
    rows: [
      { who: "Your organization", body: "If you joined through your organization, it sees only totals for the whole group. Never you or your work." },
      { who: "Your colleagues", body: "Nothing is shared with the people you work with." },
      { who: "Your network", body: "Nothing is posted, and no one is told you’re here." },
    ],
    close: "Got it",
  },

  recovery: {
    heading: "Can’t get into that inbox?",
    body: "Your account is tied to your personal email so it always stays with you. If you’ve lost access to it, write to us from any address and we’ll check it’s you before moving the account.",
    close: "Close",
  },

  close: "Close",
  signedIn: "Logged in.",
} as const;

/** Open questions, shown on the page as flagged notes. */
export const LOGIN_PROVISIONAL = {
  label: "Open",
  work: "This is a work Google account. The brief says personal email only, and a provider can’t tell us which is which.",
  relay:
    "With Hide My Email, Apple gives us a relay address, so it can’t match the email already on her account. How to link the two is for the client.",
  recovery: "The recovery route and how we check who someone is are still to be decided.",
  marks: "Drawn stand-ins. The real buttons follow Google’s and Apple’s own brand rules.",
} as const;

/** Shape only, like onboarding's check: something, an @, a dot after it. */
export function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/**
 * The MVP's way back in when her main inbox is gone (Eric, 9 December): a code to the backup
 * email she added in Profile, then a new main email, confirmed by its own code. Without a
 * backup, the support team checks it's her and moves the account. Nothing says whether her
 * account has a backup, so no one can find out from Login.
 */
export const MVP_RECOVERY_COPY = {
  lost: {
    heading: "Can’t get into that inbox?",
    lede: "If you added a backup email in Profile, we can send a code there. Then you choose a new email to log in with.",
    send: "Send a code to my backup email",
    noBackup: "No backup email?",
    back: "Back to my code",
  },
  backupCode: {
    heading: "Enter the code from your backup email",
    lede: (email: string) =>
      `If the account for ${email} has a backup email, we’ve sent a 6-digit code to it. It works for 10 minutes.`,
    codeLabel: "Type the code from your backup email.",
  },
  newEmail: {
    heading: "Choose your new email",
    lede: "This becomes the email you log in with. We’ll send a code to it, to make sure it’s yours.",
    label: "New email",
    send: "Send a code",
    same: "That’s the email you can’t get into. Use a different one.",
  },
  newCode: {
    heading: "Confirm your new email",
    lede: (email: string) => `We’ve sent a 6-digit code to ${email}. It works for 10 minutes.`,
    codeLabel: "Type the code from the email.",
  },
  done: (email: string) => `Logged in. Your email is now ${email}. We’ve let your old address and your backup know.`,
  support: {
    heading: "No backup email?",
    body: "Write to support@execengine.com from any address. Our support team checks details only you would know, then moves your account to a new email. Both addresses are told when it changes.",
    close: "Close",
  },
} as const;
