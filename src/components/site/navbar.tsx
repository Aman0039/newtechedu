"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { navigation } from "@/features/site";
import { cn } from "@/lib/utils";
import { HomeLink } from "./home-link";
import { Logo } from "./logo";

export function Navbar() {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);
  const close = () => menu.current?.close();

  return (
    <header className={cn("sticky top-0 z-40 border-b bg-ink text-white transition-colors", scrolled ? "border-white/15" : "border-transparent")}>
      <div className="shell flex h-16 items-center justify-between gap-6 lg:h-18">
        <HomeLink aria-label="New Tech, home" className="flex"><Logo inverse /></HomeLink>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(item.href)} className="rounded-lg px-3.5 py-2.5 font-semibold text-stone-300 hover:bg-white/10 hover:text-white aria-[current=page]:text-signal aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8">{item.label}</Link>
          ))}
          <Button asChild className="ml-3 bg-signal text-cyan-950 hover:bg-cyan-300"><Link href="/#enquire">Enquire</Link></Button>
        </nav>
        <Button variant="ghost" size="icon" className="hover:bg-white/10 hover:text-white lg:hidden" aria-label="Open menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}><Menu className="size-6" /></Button>
      </div>
      <dialog ref={menu} aria-label="Menu" className="m-0 h-dvh max-h-none w-full max-w-none bg-ink text-white backdrop:bg-ink">
        <div className="shell flex h-16 items-center justify-between"><HomeLink onClick={close} aria-label="New Tech, home" className="flex"><Logo inverse /></HomeLink><button type="button" onClick={close} aria-label="Close menu" className="grid size-11 place-items-center rounded-lg hover:bg-white/10"><X className="size-6" /></button></div>
        <nav aria-label="Mobile" className="shell mt-6 flex flex-col">
          {navigation.map((item) => <Link key={item.href} href={item.href} onClick={close} aria-current={current(item.href)} className="border-b border-white/10 py-4 font-display text-2xl font-bold aria-[current=page]:text-signal">{item.label}</Link>)}
          <Button asChild size="lg" className="mt-8 bg-signal text-cyan-950 hover:bg-cyan-300"><Link href="/#enquire" onClick={close}>Enquire about admission</Link></Button>
        </nav>
      </dialog>
    </header>
  );
}
