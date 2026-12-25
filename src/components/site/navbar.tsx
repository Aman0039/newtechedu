"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { navigation, site, telLink } from "@/features/site";
import { useBackCloses } from "@/lib/back-closes";
import { cn } from "@/lib/utils";
import { HomeLink } from "./home-link";
import { Logo } from "./logo";

/** The floating bar of phones and tablets. The open menu has the same one in the same place, so it seems to stay while the menu opens around it. */
const Pill = ({ children, onHome }: { children: ReactNode; onHome?: () => void }) => (
  <div className="pointer-events-auto relative mx-3 flex h-16 items-center justify-between rounded-full border border-white/15 bg-[#262220] pl-4 pr-[0.4375rem] text-white shadow-[0_10px_30px_-12px_rgb(0_0_0/0.7)] sm:mx-6">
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
  const [scrolled, setScrolled] = useState(false);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    // A tablet that is turned can become wide enough for the full bar.
    const wide = window.matchMedia("(min-width: 64rem)"), widen = () => { if (wide.matches) menu.current?.close(); };
    wide.addEventListener("change", widen);
    return () => { window.removeEventListener("scroll", update); wide.removeEventListener("change", widen); };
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
    <header ref={bar} className={cn("sticky top-0 z-40 text-white transition-colors max-lg:pointer-events-none max-lg:-mb-20 max-lg:h-20 max-lg:pt-2 lg:border-b lg:bg-ink", scrolled ? "border-white/15" : "border-transparent")}>
      <div className="lg:hidden"><Pill><button type="button" className={round} aria-label="Open menu" aria-haspopup="dialog" onClick={open}><Lines /></button></Pill></div>
      <div className="shell hidden h-18 items-center justify-between gap-6 lg:flex">
        <HomeLink aria-label="New Tech, home" className="flex"><Logo inverse /></HomeLink>
        <nav aria-label="Main" className="flex items-center gap-1">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(item.href)} className="rounded-lg px-3.5 py-2.5 font-semibold text-stone-300 hover:bg-white/10 hover:text-white aria-[current=page]:text-signal aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8">{item.label}</Link>
          ))}
          <Button asChild className="ml-3 bg-signal text-cyan-950 hover:bg-cyan-300"><Link href="/#enquire">Enquire</Link></Button>
        </nav>
      </div>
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
