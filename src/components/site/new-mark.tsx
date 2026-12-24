"use client";

import { useSyncExternalStore } from "react";

const FORTNIGHT = 14 * 86_400_000;
const never = () => () => {};

/** Pages are saved for up to an hour, so the visitor's own clock decides. The script does it before the first paint; React does it when the visitor arrives by a link. */
export function NewMark({ iso }: { iso: string }) {
  const at = Date.parse(iso);
  const isNew = useSyncExternalStore(never, () => Date.now() - at < FORTNIGHT, () => false);
  return (
    <>
      <span hidden={!isNew} suppressHydrationWarning className="rounded-full bg-amber-400 px-3 py-0.5 font-semibold text-amber-950">New</span>
      <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `if(Date.now()-${at}<${FORTNIGHT})document.currentScript.previousElementSibling.hidden=false` }} />
    </>
  );
}
