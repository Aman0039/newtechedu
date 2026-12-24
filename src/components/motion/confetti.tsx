"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const COLOURS = ["#22d3ee", "#cffafe", "#fbbf24", "#fde68a", "#ffffff", "#0891b2"];

/** One burst of paper from both lower corners. Draws nothing for visitors who asked for less motion. */
export function Confetti() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const board = canvas.current!, pen = board.getContext("2d");
    if (!pen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const width = window.innerWidth, height = window.innerHeight, scale = Math.min(window.devicePixelRatio, 2);
    board.width = width * scale; board.height = height * scale; pen.scale(scale, scale);
    const between = (low: number, high: number) => low + Math.random() * (high - low);
    const pieces = Array.from({ length: width < 640 ? 90 : 170 }, (_, index) => {
      const side = index % 2 ? 1 : -1, reach = Math.min(width, 1500);
      return { x: side < 0 ? -10 : width + 10, y: height * 0.8, vx: -side * between(0.15, 0.95) * reach, vy: -between(0.9, 1.75) * height, turn: between(0, 6), spin: between(-7, 7), flip: between(0, 6), size: between(6, 11), wait: between(0, 0.18), colour: COLOURS[index % COLOURS.length]! };
    });
    let frame = 0, last = performance.now(), age = 0;
    const draw = (now: number) => {
      const step = Math.min((now - last) / 1000, 0.04); last = now; age += step;
      pen.clearRect(0, 0, width, height);
      pen.globalAlpha = Math.min(1, Math.max(0, (3.6 - age) / 0.8));
      for (const piece of pieces) {
        if (age < piece.wait) continue;
        piece.vx *= Math.exp(-1.3 * step); piece.vy = piece.vy * Math.exp(-1.3 * step) + height * 1.5 * step;
        piece.x += piece.vx * step + Math.sin(piece.flip) * 0.6; piece.y += piece.vy * step; piece.turn += piece.spin * step; piece.flip += 9 * step;
        pen.save(); pen.translate(piece.x, piece.y); pen.rotate(piece.turn); pen.scale(1, Math.cos(piece.flip));
        pen.fillStyle = piece.colour; pen.fillRect(-piece.size / 2, -piece.size / 3, piece.size, piece.size / 1.5); pen.restore();
      }
      if (age < 3.6) frame = requestAnimationFrame(draw); else pen.clearRect(0, 0, width, height);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  // Outside the dialog, because a moved element would trap this full-screen layer inside itself.
  return createPortal(<canvas ref={canvas} data-confetti aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] size-full" />, document.body);
}
