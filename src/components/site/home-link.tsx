"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";

/** Always shows the first screen of the home page, even when the visitor is already further down it. */
export function HomeLink({ onClick, ...props }: Omit<ComponentProps<typeof Link>, "href">) {
  const pathname = usePathname();
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (pathname !== "/" || newTab) return; // Next.js opens other pages at the top by itself.
    event.preventDefault();
    if (window.location.hash) window.history.replaceState(null, "", "/");
    window.scrollTo({ top: 0, behavior: "instant" });
    // Keyboard and screen-reader users continue from the top as well.
    document.getElementById("main")?.focus({ preventScroll: true });
  };
  return <Link {...props} href="/" onClick={open} />;
}
