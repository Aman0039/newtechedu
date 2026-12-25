"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { handheld, onPageBack } from "@/lib/back-closes";
import { cn } from "@/lib/utils";

/** The part of the browser's Navigation API used here. Browsers without it keep their usual Back. */
interface Navigation extends EventTarget { currentEntry: { index: number } | null }
interface EntryChange extends Event { navigationType: string | null; from: { index: number } }

const KEY = "nt-going-home";
const QUICK = 600; // Milliseconds between two presses that belong together.
const flag = { set: () => { try { sessionStorage.setItem(KEY, "1"); } catch { /* Private mode. */ } }, take: () => { try { const found = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); return !!found; } catch { return false; } } };

/**
 * On phones and tablets, two quick presses of Back open the home page as the first page of the visit, so the next press leaves the website.
 * A website cannot close the browser itself.
 */
export function DoubleBack() {
  const router = useRouter();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const navigation = (window as unknown as { navigation?: Navigation }).navigation;
    if (!navigation?.currentEntry || !window.matchMedia(handheld).matches) return;
    let last = 0, back = false, going = false, hide: ReturnType<typeof setTimeout> | undefined;
    const arrive = () => {
      flag.take(); going = false;
      if (window.location.pathname !== "/" || window.location.hash) router.replace("/");
      // The browser would show the part of the page that was on screen last time.
      requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" })));
      setShown(true); clearTimeout(hide); hide = setTimeout(() => setShown(false), 4000);
    };
    const moved = (event: Event) => { const { navigationType, from } = event as EntryChange; back = navigationType === "traverse" && from.index > navigation.currentEntry!.index; };
    const pressed = (event: PopStateEvent) => {
      if (going) { setTimeout(arrive); return; } // After Next.js has dealt with the same event.
      const twice = back && last > 0 && event.timeStamp - last < QUICK;
      last = back && !twice ? event.timeStamp : 0;
      if (!twice) return;
      const { index } = navigation.currentEntry!; // Counted from the first page of this visit.
      if (index === 0) { setTimeout(arrive); return; }
      going = true; flag.set(); window.history.go(-index);
    };
    // The first page of the visit may have to load again. Then this starts anew, or the browser wakes the old page.
    const woken = (event: PageTransitionEvent) => { if (event.persisted && flag.take()) arrive(); };
    if (flag.take()) setTimeout(arrive);
    navigation.addEventListener("currententrychange", moved);
    window.addEventListener("pageshow", woken);
    const stop = onPageBack(pressed);
    return () => { clearTimeout(hide); navigation.removeEventListener("currententrychange", moved); window.removeEventListener("pageshow", woken); stop(); };
  }, [router]);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4">
      <p className={cn("rounded-full border border-white/15 bg-[#262220] px-5 py-3 font-semibold text-white shadow-lg transition-opacity duration-200", !shown && "invisible opacity-0")}>{shown && "Press Back again to exit"}</p>
    </div>
  );
}
