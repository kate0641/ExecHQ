"use client";

import { Suspense } from "react";
import { useViewport } from "@/lib/viewport-context";
import { DesktopFrame } from "./desktop/EricPage";
import { useDayBarControl } from "./phone/home/day-bar";
import { PhoneSections } from "./phone/home/PhoneHome";
import { MvpMenu } from "./phone/MvpMenu";
import { Notices } from "./Notices";

/**
 * ExecEngine MVP: the Main Hub and Erik Lite as one product. The desktop gets the
 * Main Hub's rail; the tablet and phone get Erik's menu and his screens. Both read and write one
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
    // The Main Hub's class keeps the old navigation and the chat bar off: no chat in V1.
    <div className="mvp-phone playbook-page--eric">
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
