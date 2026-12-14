"use client";

import { SuccessToast } from "@/components/layout/SuccessToast";
import { SUCCESS_TOAST_COPY as C } from "@/mock/desktop";
import { clearNotice, useNotice, type NoticeKind } from "./store";
import { MVP_HREF, sectionHref } from "./sections";

const WHERE: Record<NoticeKind, string> = {
  library: `${sectionHref("library")}&show=saved`,
  upcoming: MVP_HREF,
  drafts: `${sectionHref("library")}&show=drafts`,
  win: sectionHref("presence"),
  submitted: `${sectionHref("library")}&show=awaiting`,
};

/** The green bar at the top of the screen when something she did has been kept, wherever she is. */
export function Notices() {
  const notice = useNotice();
  if (!notice) return null;
  return (
    <SuccessToast
      // A new notice starts its own count.
      key={notice.key}
      message={C[notice.kind].message}
      action={{ label: C[notice.kind].link, href: WHERE[notice.kind], onClick: clearNotice }}
      dismissLabel={C.dismiss}
      onDismiss={clearNotice}
    />
  );
}
