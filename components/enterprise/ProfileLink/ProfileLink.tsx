"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { conceptHref } from "@/lib/manifest";
import { PROFILE_LINK_COPY as C, SPONSOR_PERSON } from "@/mock/enterprise";

/** The admin profile: the Admin Dashboard MVP's on its pages, the archived one elsewhere. */
const PROFILE = conceptHref("sponsor-profile", "concept-1");
const MVP_PROFILE = conceptHref("admin-mvp", "profile");

export interface ProfileLinkProps {
  person?: { name: string; initials: string };
  /** Catalogue only: shows a state a static page can't reach. */
  demo?: "hover" | "focus" | "active" | "current";
  className?: string;
}

/**
 * The sponsor's initials at the right of the enterprise header, opening
 * their profile. It replaces the account menu: with Your profile and Sign out
 * its only choices, and Sign out at the foot of the profile, a menu was one
 * step too many. On the profile itself it says so.
 */
export function ProfileLink({ person = SPONSOR_PERSON, demo, className }: ProfileLinkProps) {
  const pathname = usePathname();
  const href = pathname?.startsWith("/admin-mvp/") ? MVP_PROFILE : PROFILE;
  const current = demo === "current" || pathname === href;
  const state = demo && demo !== "current" ? `is-${demo}` : null;
  return (
    <Link
      href={href}
      className={["profile-link", state, className].filter(Boolean).join(" ")}
      aria-current={current ? "page" : undefined}
      title={C.title}
    >
      <span aria-hidden="true">{person.initials}</span>
      <span className="u-visually-hidden">{C.label(person.name)}</span>
    </Link>
  );
}

export default ProfileLink;
