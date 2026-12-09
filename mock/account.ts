/**
 * The signed-in person every Sprint 2 page shows: Maya Chen, the PRD's pilot
 * persona, carried on from onboarding (same name, email and website as the
 * onboarding mocks).
 *
 * What the account holds follows the Sprint 2 brief's Profile contents:
 * personal email, first and last name, an optional current title, the selected
 * plan, notification settings, and the organization she
 * belongs to, if any. There is no employer or company field, by
 * rule. The current title was added on 2026-09-29 (Kate); like the rest, only
 * she sees it.
 */

/** What ExecEngine can email her about. Email is the only way it reaches her:
 *  there are no app or push notifications, no frequency setting and no quiet
 *  hours. */
export type NotifyTopic = "followUps" | "briefing" | "plan";

/** The organization she belongs to, if one gave her the account. It is never
 *  her employer's view of her: it holds what the organization may see. */
export interface Organization {
  name: string;
  role: string;
  joinedOn: string;
  /** Exactly what the organization can see, in plain words. */
  sees: string[];
  /** What it never sees. */
  never: string[];
  /** The last four of the access code she joined with, when she joined from Profile. */
  code?: string;
}

export interface Account {
  email: string;
  /** First name. It is what the greeting uses. */
  name?: string;
  lastName?: string;
  /** Optional. Her title today, in her own words. Never an employer. */
  jobTitle?: string;
  /** Her direction, in her own words from onboarding. */
  direction: string;
  /** The same direction, short enough to follow "toward" on the homepage:
   *  "leading a team". Written by hand in the
   *  prototype; the product needs a way to make it from her words. */
  towardShort?: string;
  /** The same direction after "How ready do you feel to": "lead a team" (Homepage 4b's weekly check-in, Kate,
   *  2026-10-26). Written by hand, like towardShort. */
  towardVerb?: string;
  plan: {
    id: string;
    name: string;
    formalName: string;
    /** When the plan began. It has no end date (decided 2026-09-29). */
    startedOn: string;
  };
  /** Which topics are emailed to her. Follow-ups off means they only appear
   *  on Home. */
  notify: Record<NotifyTopic, boolean>;
  /** Undefined when she is not part of an organization. */
  org?: Organization;
}

/** "Maya Chen": first and last name together, whichever she has given. */
/** What the organization never sees, as the ExecEngine MVP says it: no plans there. The
 *  archived pages keep each account's own list. */
export const MVP_ORG_NEVER: readonly string[] = ["your name, email and role", "your Positioning Statement, drafts, pitches and Signal Picture"];

/** The ExecEngine MVP's email choice that was Plan and follow-ups. */
/** The ExecEngine MVP's line beside Delete. */
export const MVP_DELETE_BODY = "Removes your Positioning Statement and everything you’ve made.";

export const MVP_FOLLOW_UPS = { label: "Moves and follow-ups", hint: "A question after you use something, and a nudge when a move is due." } as const;

export function fullName(account: Pick<Account, "name" | "lastName">): string {
  return [account.name, account.lastName].map((part) => part?.trim()).filter(Boolean).join(" ");
}

/** Maya as she leaves onboarding: follow-ups on, the Briefing email off (opt-in, per the Sprint 4 brief). The
 *  five homepage states in `mock/homepage.ts` build on this. */
export const MAYA: Account = {
  email: "maya.chen@example.com",
  name: "Maya",
  lastName: "Chen",
  jobTitle: "Senior Director, Campaigns",
  direction:
    "I want to move from running campaigns to leading a team.",
  towardShort: "leading a team",
  towardVerb: "lead a team",
  plan: {
    id: "leadership-scope",
    name: "Step Up",
    formalName: "Increase leadership scope",
    startedOn: "2026-10-05",
  },
  notify: { followUps: true, briefing: true, plan: true },
  org: {
    name: "Northgate Leadership Program",
    role: "Member",
    joinedOn: "2026-09-14",
    sees: ["totals for the whole group, refreshed weekly"],
    never: [
      "your name, email and role",
      "your direction, drafts, progress record and plan",
    ],
  },
};
