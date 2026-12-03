"use client";

import { useState, type ReactNode } from "react";
import { HubPanel } from "@/components/hub/HubPanel";
import { Icon } from "@/components/primitives/Icon";

export interface ArchiveDrawerProps {
  /** How many archived items, for the button's line. */
  count: number;
  /** One line under the drawer's heading: what was archived, and when. */
  lead: ReactNode;
  children: ReactNode;
}

/**
 * The file hub's Archive: everything superseded on 3 Dec, behind one button at the foot of the
 * hub, in a drawer from the left like the dock's hub panel (the dock is on the right). Built on
 * HubPanel, so it is a modal dialog: focus moves in, Escape and the backdrop close it, and focus
 * returns to the button.
 */
export function ArchiveDrawer({ count, lead, children }: ArchiveDrawerProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="hub-archive__open" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span className="hub-archive__icon" aria-hidden="true">
          <Icon name="folder" size={20} />
        </span>
        <span className="hub-archive__text">
          <span className="hub-archive__title">Open the archive</span>
          <span className="hub-archive__count">{count} archived flows, pages, briefs and notes</span>
        </span>
        <Icon name="chevron" size={16} />
      </button>
      <HubPanel
        open={open}
        onClose={() => setOpen(false)}
        title="Archive"
        closeLabel="Close the archive"
        titleId="hub-archive-title"
        className="hub-panel--wide"
      >
        <div className="hub-archive__lead t-measure">{lead}</div>
        {children}
      </HubPanel>
    </>
  );
}

export default ArchiveDrawer;
