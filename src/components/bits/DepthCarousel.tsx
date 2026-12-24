'use client';

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref
} from 'react';

/*
 * React Bits "DepthCarousel", adapted for New Tech. Every distance is a share of the card's width, and that width
 * comes from CSS container units. So the server can place the cards, and nothing is measured or moved when scripts start.
 */

export type DepthCarouselItem = { label: string; content: ReactNode };
export interface DepthCarouselHandle { step: (by: number) => void }

export interface DepthCarouselProps {
  items: DepthCarouselItem[];
  label?: string;
  handle?: Ref<DepthCarouselHandle>;
  onChange?: (index: number) => void;
  /** Any CSS length. `cqw` is one hundredth of the carousel's own width. */
  cardWidth?: string;
  /** Height divided by width. */
  cardRatio?: number;
  radius?: number;
  tint?: string;
  /** How far back, right and up each next card sits, as a share of the card's width. */
  depth?: number;
  spread?: number;
  rise?: number;
  tilt?: number;
  perspective?: number;
  visibleCards?: number;
  falloff?: number;
  duration?: number;
  className?: string;
}

interface DragState { x: number; y: number; start: number; step: number; lastX: number; lastT: number; v: number }

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const wrap = (v: number, n: number) => ((v % n) + n) % n;
/** The front card leaves by this share of its width, which is also how far a finger drags to change one card. */
const EXIT = 0.55;

const DepthCarousel = ({
  items,
  label = 'Carousel',
  handle,
  onChange,
  cardWidth = 'min(440px, 84cqw)',
  cardRatio = 0.6,
  radius = 18,
  tint = '#05060a',
  depth = 0.34,
  spread = 0.12,
  rise = 0.06,
  tilt = 9,
  perspective = 3.2,
  visibleCards = 3,
  falloff = 0.16,
  duration = 700,
  className = ''
}: DepthCarouselProps) => {
  const count = items.length;
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const posRef = useRef(0);
  const focusRef = useRef(0);
  const frameRef = useRef(0);
  const dragRef = useRef<DragState | null>(null);
  const movedRef = useRef(false);
  const [active, setActive] = useState(0);

  /** Steps from the front: 0 is in front, 1 is behind it, and below 0 has been swiped away. */
  const stepsBack = (index: number, pos: number) => {
    const d = wrap(index - pos, count);
    return d > count / 2 ? d - count : d;
  };

  const place = (d: number) => {
    const back = Math.max(0, d);
    const far = (share: number) => `calc(var(--w) * ${share.toFixed(4)})`;
    // Solid while it follows the finger, then gone before it reaches the text beside the carousel.
    const opacity = d < 0 ? clamp((0.85 + d) * 2, 0, 1) : clamp(visibleCards + 1 - d, 0, 1);
    return {
      transform: `translate3d(${far(d < 0 ? d * EXIT : d * spread)}, ${far(-back * rise)}, ${far(-back * depth)}) rotateY(${(clamp(d, 0, 1) * tilt).toFixed(3)}deg) rotateZ(${(Math.min(0, d) * 5).toFixed(3)}deg)`,
      opacity: opacity.toFixed(3),
      zIndex: String(Math.round(100 - d * 10)),
      visibility: opacity > 0 ? 'visible' : 'hidden',
      contentVisibility: opacity > 0 ? 'visible' : 'hidden' // The browser leaves out the drawings nobody can see.
    } satisfies CSSProperties;
  };
  const shadeOf = (d: number) => clamp(d * falloff, 0, 0.8).toFixed(3);

  const layout = (pos: number) => {
    posRef.current = pos;
    for (let i = 0; i < count; i++) {
      const d = stepsBack(i, pos);
      if (cardRefs.current[i]) Object.assign(cardRefs.current[i]!.style, place(d));
      if (shadeRefs.current[i]) shadeRefs.current[i]!.style.opacity = shadeOf(d);
    }
  };

  const setFocus = (raw: number) => {
    const index = wrap(raw, count);
    const target = posRef.current + stepsBack(index, posRef.current);
    cancelAnimationFrame(frameRef.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) layout(index);
    else {
      const from = posRef.current, began = performance.now();
      const move = (now: number) => {
        const part = clamp((now - began) / duration, 0, 1);
        layout(part === 1 ? index : from + (target - from) * (1 - (1 - part) ** 4));
        if (part < 1) frameRef.current = requestAnimationFrame(move);
      };
      frameRef.current = requestAnimationFrame(move);
    }
    if (index === focusRef.current) return;
    focusRef.current = index;
    setActive(index);
    onChange?.(index);
  };
  const navigateBy = (by: number) => setFocus(focusRef.current + by);

  useImperativeHandle(handle, () => ({ step: navigateBy }));
  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || count < 2) return;
    cancelAnimationFrame(frameRef.current);
    movedRef.current = false;
    const step = Math.max((cardRefs.current[0]?.offsetWidth ?? 300) * EXIT, 40);
    dragRef.current = { x: e.clientX, y: e.clientY, start: posRef.current, step, lastX: e.clientX, lastT: performance.now(), v: 0 };
  };

  const onPointerEnd = () => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    // A finger that rested before it lifted is placing the card, not throwing it.
    const speed = performance.now() - drag.lastT > 90 ? 0 : drag.v;
    setFocus(movedRef.current ? Math.round(posRef.current - (speed * 180) / drag.step) : focusRef.current);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (!e.buttons) return onPointerEnd(); // Let go outside the carousel.
    const dx = e.clientX - drag.x;
    if (!movedRef.current) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      movedRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const now = performance.now();
    drag.v = (e.clientX - drag.lastX) / Math.max(now - drag.lastT, 1);
    drag.lastX = e.clientX;
    drag.lastT = now;
    layout(drag.start - dx / drag.step);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    navigateBy(e.key === 'ArrowLeft' ? -1 : 1);
  };

  return (
    <div
      className={`cursor-grab touch-pan-y select-none rounded-xl outline-offset-8 [container-type:inline-size] active:cursor-grabbing focus-visible:outline-signal ${className}`.trim()}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
    >
      <div
        // Its own flat surface lies in front of the cards behind, and would take their taps.
        className="pointer-events-none relative [transform-style:preserve-3d]"
        style={{ '--w': cardWidth, height: `calc(var(--w) * ${cardRatio + rise * 1.3})`, perspective: `calc(var(--w) * ${perspective})` } as CSSProperties}
      >
        {items.map((item, i) => {
          const d = stepsBack(i, 0);
          return (
            <div
              key={item.label}
              ref={el => { cardRefs.current[i] = el; }}
              className={`pointer-events-auto absolute bottom-0 left-0 overflow-hidden shadow-[0_24px_48px_-16px_rgb(0_0_0/0.6)] ${active === i ? '' : 'cursor-pointer'}`}
              style={{ width: 'var(--w)', height: `calc(var(--w) * ${cardRatio})`, borderRadius: radius, ...place(d) }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${item.label}, ${i + 1} of ${count}`}
              aria-hidden={active !== i}
              onClick={() => { if (!movedRef.current) setFocus(i); }}
            >
              {item.content}
              <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)]" />
              <span ref={el => { shadeRefs.current[i] = el; }} className="pointer-events-none absolute inset-0" style={{ background: tint, opacity: shadeOf(d) }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DepthCarousel;
