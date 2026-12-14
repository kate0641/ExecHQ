"use client";

import { Suspense } from "react";
import { useViewport } from "@/lib/viewport-context";
import { DesktopFrame } from "./desktop/DesktopFrame";
import { useDayBarControl } from "./phone/home/day-bar";
import { PhoneSections } from "./phone/home/PhoneHome";
import { MvpMenu } from "./phone/MvpMenu";
import { Notices } from "./Notices";

/**
 * ExecEngine MVP: one product with a desktop layout and a phone layout. The desktop gets the
 * side rail; the tablet and phone get the menu and the phone screens. Both read and write one
 * store, so what she does on one shows on the other. The reviewer's day bar (Day 1, 3, 7, 20) is
 * declared here, once, so it stays as she moves between sections.
 */
function Sized() {
  const { viewport } = useViewport();
  useDayBarControl();
  if (viewport === "web")
    return (
      <>
        <DesktopFrame />
        <Notices />
      </>
    );
  return (
    // This class hides the app chrome's navigation and the chat bar; the MVP has no chat.
    <div className="mvp-phone playbook-page--desk">
      <PhoneSections />
      <MvpMenu />
      <Notices />
    </div>
  );
}

// The section is read from the address, which needs a Suspense boundary.
export function ExecEngineMvp() {
  return (
    <Suspense fallback={null}>
      <Sized />
    </Suspense>
  );
}

export default ExecEngineMvp;
