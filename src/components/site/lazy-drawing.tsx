"use client";

import { useEffect, useRef, useState } from "react";
import { Drawing } from "./drawing";

/** A course drawing fetched when the visitor comes near, so eight of them do not weigh down the page. Give it a fixed shape. It goes into the page itself, not an img, because its words use the page's fonts. */
export function LazyDrawing({ slug, className }: { slug: string; className?: string }) {
  const place = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState("");
  useEffect(() => {
    const stop = new AbortController();
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      // Without its drawing the card still has its colour and all its words.
      fetch(`/art/${slug}.svg`, { signal: stop.signal }).then((file) => (file.ok ? file.text() : "")).then(setSvg).catch(() => {});
    }, { rootMargin: "800px" });
    near.observe(place.current!);
    return () => { near.disconnect(); stop.abort(); };
  }, [slug]);
  return <div ref={place} className="h-full"><Drawing svg={svg} className={className} /></div>;
}
