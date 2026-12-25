import { useCallback, useEffect, useRef } from "react";

/**
 * On phones and tablets, the Back button closes whatever is open on top of the page, instead of leaving the page. Laptops keep their usual Back.
 * Opening adds a step to the browser's history with the same address. Back removes that step; closing in any other way removes it as well.
 */
interface Layer { close: () => void; /** Its step is the newest one. */ marked: boolean; href: string; /** A link was followed, and the new page takes the place of the step. */ left: boolean }
const layers: Layer[] = [];
export const handheld = "(width < 64rem), (pointer: coarse)"; // Also a large tablet on its side.
let undoing = 0, waiting: ReturnType<typeof setTimeout> | undefined, listening = false;
let pageBack: ((event: PopStateEvent) => void) | undefined;

/** Hears about every step through the pages themselves, not about pop-ups. */
export function onPageBack(heard: (event: PopStateEvent) => void) {
  listen(); pageBack = heard;
  return () => { pageBack = undefined; };
}

/** Removes the step that a pop-up added. */
function undo() {
  // Browsers put the page back where it was when the pop-up opened. It should stay where it is.
  const top = window.scrollY, stay = () => window.scrollTo({ top, behavior: "instant" });
  window.addEventListener("popstate", () => { stay(); requestAnimationFrame(stay); }, { once: true });
  undoing++;
  window.history.back();
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener("popstate", (event) => {
    if (undoing) { undoing--; return; }
    const top = layers.at(-1);
    if (top) { top.marked = false; top.close(); }
    else if (window.history.state?.ntPopup) window.history.back(); // A step whose pop-up is long gone: nobody wants to press Back twice.
    else pageBack?.(event);
  });
  // The page was loaded again while a pop-up was open. Next.js has to be listening before the step can go.
  setTimeout(() => { if (!layers.length && !undoing && window.history.state?.ntPopup) undo(); });
}

function mark(layer: Layer) {
  // Closed and opened again in the same moment: the step is still there.
  if (waiting) { clearTimeout(waiting); waiting = undefined; } else window.history.pushState({ ...window.history.state, ntPopup: true }, "");
  layer.marked = true; layer.href = window.location.href;
}

function unmark(layer: Layer) {
  layers.splice(layers.indexOf(layer), 1);
  if (!layer.marked || layer.left) return;
  waiting = setTimeout(() => {
    waiting = undefined;
    if (window.location.href !== layer.href) return; // Another page is open by now.
    undo();
  });
}

/** Gives back a function to call when a link inside the pop-up is followed. That link has to replace the current page in the history. */
export function useBackCloses(open: boolean, close: () => void) {
  const latest = useRef(close), current = useRef<Layer | null>(null);
  useEffect(() => { latest.current = close; });
  useEffect(listen, []);
  useEffect(() => {
    if (!open || !window.matchMedia(handheld).matches) return;
    let again: ReturnType<typeof setTimeout> | undefined;
    const layer: Layer = {
      marked: false, href: "", left: false,
      // It may refuse to close, because something is being sent or would be lost. Then Back has to work the next time too.
      close: () => { latest.current(); again = setTimeout(() => { if (!layer.marked) mark(layer); }, 30); },
    };
    layers.push(layer); mark(layer); current.current = layer;
    return () => { clearTimeout(again); unmark(layer); current.current = null; };
  }, [open]);
  return useCallback(() => { if (current.current) current.current.left = true; }, []);
}

/** Leaving the page or starting a download has to wait until the history is tidy, or the browser cancels one of the two. */
export async function historySettled() {
  for (let tries = 0; tries < 40; tries++) {
    await new Promise((done) => setTimeout(done, 25));
    if (!layers.length && !waiting && !undoing) return;
  }
}
