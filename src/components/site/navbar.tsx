"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { navigation, site, telLink } from "@/features/site";
import { useBackCloses } from "@/lib/back-closes";
import { cn } from "@/lib/utils";
import { HomeLink } from "./home-link";
import { Logo } from "./logo";

/** The floating bar at the top of every page. The open menu of phones and tablets has the same one in the same place, so it seems to stay while the menu opens around it. */
const Pill = ({ children, onHome }: { children: ReactNode; onHome?: () => void }) => (
  <div className="pointer-events-auto relative mx-3 flex h-16 items-center justify-between rounded-full border border-white/15 bg-[#262220] pl-4 pr-[0.4375rem] text-white shadow-[0_10px_30px_-12px_rgb(0_0_0/0.7)] sm:mx-6 lg:mx-auto lg:w-[calc(100%-4rem)] lg:max-w-[71rem]">
    <HomeLink replace={!!onHome} onClick={onHome} aria-label="New Tech, home" className="flex min-h-11 items-center"><Logo inverse /></HomeLink>
    {children}
    <span aria-hidden="true" className="read-line" />
  </div>
);
const Lines = () => <span aria-hidden="true" className="menu-lines"><span /><span /></span>;
const round = "grid size-12 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.07] transition-colors hover:bg-white/15 active:bg-white/20";

export function Navbar() {
  const pathname = usePathname();
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    // A tablet that is turned can become wide enough for the full bar.
    const wide = window.matchMedia("(min-width: 64rem)"), widen = () => { if (wide.matches) menu.current?.close(); };
    wide.addEventListener("change", widen);
    return () => wide.removeEventListener("change", widen);
  }, []);
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);
  const close = () => menu.current?.close();
  const leave = useBackCloses(opened, close);
  /** The new page takes the place of the open menu in the history, so Back returns to the page the menu was opened on. */
  const follow = (href: string) => (event: MouseEvent) => {
    if (pathname === href) { event.preventDefault(); window.scrollTo({ top: 0, behavior: "instant" }); } else leave();
    close();
  };
  const open = () => {
    // With a notice above it, the bar stands lower. The menu's own bar starts from there.
    menu.current!.style.setProperty("--bar", `${Math.max(0, bar.current!.getBoundingClientRect().top)}px`);
    menu.current!.showModal();
    setOpened(true);
  };

  return (
    <header ref={bar} className="pointer-events-none sticky top-0 z-40 -mb-20 h-20 pt-2 text-white">
      <Pill>
        <button type="button" className={cn(round, "lg:hidden")} aria-label="Open menu" aria-haspopup="dialog" onClick={open}><Lines /></button>
        {/* Laptops have room for every link. */}
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(item.href)} className="rounded-full px-4 py-2.5 font-semibold text-stone-200 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-signal forced-colors:aria-[current=page]:underline">{item.label}</Link>
          ))}
          <Link href="/#enquire" className="group ml-2 inline-flex h-12 items-center gap-3 rounded-full bg-signal pl-5 pr-1.5 font-semibold text-cyan-950 transition-colors hover:bg-cyan-300">Enquire now<span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-ink text-signal"><ArrowRight className="size-[1.125rem] transition-transform group-hover:translate-x-0.5" /></span></Link>
        </nav>
      </Pill>
      <dialog ref={menu} onClose={() => setOpened(false)} aria-label="Menu" className="site-menu">
        <Pill onHome={() => { if (pathname !== "/") leave(); close(); }}><button type="button" className={round} aria-label="Close menu" onClick={close}><Lines /></button></Pill>
        <div className="menu-body">
          <nav aria-label="Mobile">
            <ul className="menu-list">
              {navigation.map((item, index) => (
                <li key={item.href} className="menu-item" style={{ "--at": index } as CSSProperties}>
                  <Link href={item.href} replace onClick={follow(item.href)} aria-current={current(item.href)} className="group flex items-center justify-between gap-4 border-b border-white/15 font-display font-semibold tracking-tight transition-colors hover:text-signal aria-[current=page]:border-signal aria-[current=page]:text-signal">{item.label}<ArrowRight strokeWidth={1.75} className="size-[1.1em] shrink-0 text-signal transition-transform group-hover:translate-x-1 group-active:translate-x-2" aria-hidden="true" /></Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu-item flex flex-wrap gap-3" style={{ "--at": navigation.length } as CSSProperties}>
            <Link href="/#enquire" replace onClick={follow("/#enquire")} className="inline-flex min-h-14 items-center gap-4 rounded-full bg-signal py-1.5 pl-6 pr-1.5 text-lg font-semibold text-cyan-950 transition-colors hover:bg-cyan-300">Enquire now<span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-ink text-signal"><ArrowRight className="size-5" /></span></Link>
            <a href={telLink(site.phones[0]!)} aria-label={`Call us, ${site.phones[0]}`} className="inline-flex min-h-14 min-w-14 items-center justify-center gap-2.5 rounded-full border border-white/30 text-lg min-[375px]:px-6 font-semibold transition-colors hover:bg-white/10"><Phone className="size-5 text-signal" aria-hidden="true" /><span className="max-[374px]:sr-only">Call us</span></a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
