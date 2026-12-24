"use client";

import { useEffect, useState } from "react";

/** True once the page is idle on a computer that can easily run a moving background. Phones keep the still version. */
export function useUpgrade() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const able = window.matchMedia("(min-width: 1024px) and (hover: hover) and (prefers-reduced-motion: no-preference)").matches && (navigator.hardwareConcurrency || 4) >= 4;
    if (!able) return;
    const start = () => setReady(true);
    if (!("requestIdleCallback" in window)) { const timer = setTimeout(start, 1200); return () => clearTimeout(timer); }
    const id = window.requestIdleCallback(start, { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }, []);
  return ready;
}
