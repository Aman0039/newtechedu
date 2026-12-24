"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Megaphone, X } from "lucide-react";

const KEY = "nt-notice-closed";
const subscribe = (update: () => void) => { window.addEventListener("nt-notice", update); return () => window.removeEventListener("nt-notice", update); };
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export function NoticeBar({ id, title, slug }: { id: string; title: string; slug: string }) {
  const closed = useSyncExternalStore(subscribe, read, () => null) === id;
  if (closed) return null;
  const close = () => { try { localStorage.setItem(KEY, id); } catch { /* Private mode: it simply shows again next time. */ } window.dispatchEvent(new Event("nt-notice")); };
  return (
    <aside data-notice-bar aria-label="Latest notice" className="bg-primary text-white">
      <div className="shell flex items-center gap-3 py-1.5">
        <Megaphone className="size-4 shrink-0 text-amber-300" aria-hidden="true" />
        <Link href={`/notices/${slug}`} className="min-w-0 flex-1 py-1.5 text-sm font-semibold underline-offset-4 hover:underline sm:text-base">{title}</Link>
        <button type="button" onClick={close} aria-label="Close notice" className="grid size-11 shrink-0 place-items-center rounded-lg text-cyan-100 hover:bg-white/10 hover:text-white"><X className="size-5" /></button>
      </div>
    </aside>
  );
}
