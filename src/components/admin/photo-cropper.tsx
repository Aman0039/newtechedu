"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";

interface Size { width: number; height: number }

/** Moving and zooming a photo inside a frame. `view` is the frame on the screen and `size` is the finished photo, in the same shape. */
export function Cropper({ image, size, view, onCancel, onDone }: { image: HTMLImageElement; size: Size; view: Size; onCancel: () => void; onDone: (photo: Blob) => void }) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const base = Math.max(view.width / image.naturalWidth, view.height / image.naturalHeight);
  const fit = (next: { x: number; y: number }, scale: number) => {
    const spareX = Math.max(0, (image.naturalWidth * base * scale - view.width) / 2);
    const spareY = Math.max(0, (image.naturalHeight * base * scale - view.height) / 2);
    return { x: Math.min(spareX, Math.max(-spareX, next.x)), y: Math.min(spareY, Math.max(-spareY, next.y)) };
  };
  const move = (x: number, y: number) => setOffset((now) => fit({ x: now.x + x, y: now.y + y }, zoom));
  const onMove = (event: PointerEvent) => { if (!drag.current) return; move(event.clientX - drag.current.x, event.clientY - drag.current.y); drag.current = { x: event.clientX, y: event.clientY }; };
  const finish = () => {
    const canvas = document.createElement("canvas");
    canvas.width = size.width; canvas.height = size.height;
    const ratio = size.width / view.width;
    const width = image.naturalWidth * base * zoom * ratio, height = image.naturalHeight * base * zoom * ratio;
    const paint = canvas.getContext("2d")!;
    paint.fillStyle = "#ffffff"; paint.fillRect(0, 0, size.width, size.height); // JPG has no see-through parts.
    paint.drawImage(image, (size.width - width) / 2 + offset.x * ratio, (size.height - height) / 2 + offset.y * ratio, width, height);
    canvas.toBlob((blob) => blob && onDone(blob), "image/jpeg", 0.92);
  };
  return (
    <div className="grid justify-items-center gap-5">
      <div role="group" tabIndex={0} aria-label="Photo position. Drag, or use the arrow keys, to move the photo." onKeyDown={(event) => { const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[event.key]; if (step) { event.preventDefault(); move(step[0]!, step[1]!); } }}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: event.clientX, y: event.clientY }; }} onPointerMove={onMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        className="relative cursor-grab touch-none overflow-hidden rounded-xl bg-secondary active:cursor-grabbing" style={view}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a local file preview */}
        <img src={image.src} alt="" draggable={false} className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none" style={{ width: image.naturalWidth * base * zoom, transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))` }} />
      </div>
      <label className="grid w-full max-w-xs gap-1 font-semibold">Zoom<input type="range" min={1} max={3} step={0.02} value={zoom} onChange={(event) => { const next = Number(event.target.value); setZoom(next); setOffset((now) => fit(now, next)); }} className="h-8 accent-primary" /></label>
      <div className="flex gap-3"><Button variant="outline" onClick={onCancel}>Cancel</Button><Button onClick={finish}>Use this photo</Button></div>
    </div>
  );
}

/** Reads a chosen file as a picture. */
export function readPhoto(file: File | undefined, onReady: (image: HTMLImageElement) => void, onProblem: (text: string) => void) {
  onProblem("");
  if (!file) return;
  const element = new Image();
  element.onload = () => onReady(element);
  element.onerror = () => onProblem("This file is not a photo we can read. Use JPG, PNG or WebP.");
  element.src = URL.createObjectURL(file);
}

/** Sends the finished photo to private storage and gives back its address. */
export async function uploadPhoto(photo: Blob, shape: "profile" | "course"): Promise<{ photo: string } | { ok: false; error: string }> {
  const response = await fetch(`/api/admin/photo?for=${shape}`, { method: "POST", body: photo });
  const result = (await response.json()) as { photo?: string; error?: string };
  return result.photo ? { photo: result.photo } : { ok: false, error: result.error ?? "The photo could not be uploaded." };
}
