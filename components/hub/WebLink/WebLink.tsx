"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useViewport } from "@/lib/viewport-context";

/**
 * A hub link that opens its page at web width: it switches the viewport toggle to Web as it is
 * followed, so a product page that would open on the phone opens on the desktop layout instead.
 */
export function WebLink({ onClick, ...props }: ComponentProps<typeof Link>) {
  const { setViewport } = useViewport();
  return (
    <Link
      {...props}
      onClick={(event) => {
        setViewport("web");
        onClick?.(event);
      }}
    />
  );
}

export default WebLink;
