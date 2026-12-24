"use client";

import { useRef, useState, type PointerEvent } from "react";
import { ImageUp, LoaderCircle } from "lucide-react";
import { DirectorCard } from "@/components/site/director-card";
import { Field, FieldError, TextField } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { saveProfile } from "@/features/admin-actions";
import { PHOTO } from "@/lib/constants";
import type { ActionResult, Profile } from "@/lib/schemas";
import { AdminHeader, Saved, useAdminAction } from "./parts";

const VIEW = { width: 240, height: 300 };

function Cropper({ image, onCancel, onDone }: { image: HTMLImageElement; onCancel: () => void; onDone: (photo: Blob) => void }) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const base = Math.max(VIEW.width / image.naturalWidth, VIEW.height / image.naturalHeight);
  const fit = (next: { x: number; y: number }, scale: number) => {
    const spareX = Math.max(0, (image.naturalWidth * base * scale - VIEW.width) / 2);
    const spareY = Math.max(0, (image.naturalHeight * base * scale - VIEW.height) / 2);
    return { x: Math.min(spareX, Math.max(-spareX, next.x)), y: Math.min(spareY, Math.max(-spareY, next.y)) };
  };
  const move = (x: number, y: number) => setOffset((now) => fit({ x: now.x + x, y: now.y + y }, zoom));
  const onMove = (event: PointerEvent) => { if (!drag.current) return; move(event.clientX - drag.current.x, event.clientY - drag.current.y); drag.current = { x: event.clientX, y: event.clientY }; };
  const finish = () => {
    const canvas = document.createElement("canvas");
    canvas.width = PHOTO.width; canvas.height = PHOTO.height;
    const ratio = PHOTO.width / VIEW.width;
    const width = image.naturalWidth * base * zoom * ratio, height = image.naturalHeight * base * zoom * ratio;
    const paint = canvas.getContext("2d")!;
    paint.fillStyle = "#ffffff"; paint.fillRect(0, 0, PHOTO.width, PHOTO.height); // JPG has no see-through parts.
    paint.drawImage(image, (PHOTO.width - width) / 2 + offset.x * ratio, (PHOTO.height - height) / 2 + offset.y * ratio, width, height);
    canvas.toBlob((blob) => blob && onDone(blob), "image/jpeg", 0.92);
  };
  return (
    <div className="grid justify-items-center gap-5">
      <div role="group" tabIndex={0} aria-label="Photo position. Drag, or use the arrow keys, to move the photo." onKeyDown={(event) => { const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[event.key]; if (step) { event.preventDefault(); move(step[0]!, step[1]!); } }}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: event.clientX, y: event.clientY }; }} onPointerMove={onMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        className="relative cursor-grab touch-none overflow-hidden rounded-xl bg-secondary active:cursor-grabbing" style={VIEW}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a local file preview */}
        <img src={image.src} alt="" draggable={false} className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none" style={{ width: image.naturalWidth * base * zoom, transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))` }} />
      </div>
      <label className="grid w-full max-w-xs gap-1 font-semibold">Zoom<input type="range" min={1} max={3} step={0.02} value={zoom} onChange={(event) => { const next = Number(event.target.value); setZoom(next); setOffset((now) => fit(now, next)); }} className="h-8 accent-primary" /></label>
      <div className="flex gap-3"><Button variant="outline" onClick={onCancel}>Cancel</Button><Button onClick={finish}>Use this photo</Button></div>
    </div>
  );
}

export function ProfileEditor({ profile }: { profile: Profile }) {
  const action = useAdminAction();
  const picker = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(profile);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [problem, setProblem] = useState("");
  const dirty = !!photo || (["name", "title", "bio"] as const).some((key) => value[key] !== profile[key]);
  const set = (change: Partial<Profile>) => setValue({ ...value, ...change });
  const choose = (file: File | undefined) => {
    setProblem("");
    if (!file) return;
    const element = new Image();
    element.onload = () => setImage(element);
    element.onerror = () => setProblem("This file is not a photo we can read. Use JPG, PNG or WebP.");
    element.src = URL.createObjectURL(file);
  };
  const save = () => action.run(async (): Promise<ActionResult<unknown>> => {
    let path = value.photo;
    if (photo) {
      const response = await fetch("/api/admin/photo", { method: "POST", body: photo.blob });
      const result = (await response.json()) as { photo?: string; error?: string };
      if (!result.photo) return { ok: false, error: result.error ?? "The photo could not be uploaded." };
      path = result.photo;
    }
    const result = await saveProfile({ ...value, photo: path });
    if (result.ok) { setValue({ ...value, photo: path }); setPhoto(null); }
    return result;
  }, "Profile saved. It is live on the home page.");
  return (
    <>
      <AdminHeader title="Profile" />
      <Saved message={dirty ? "" : action.message} error={action.error} />
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="grid content-start gap-5 rounded-xl border bg-card p-5 sm:p-6">
          <div><p className="mb-1.5 font-semibold">Photo</p><input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Photo file" onChange={(event) => { choose(event.target.files?.[0]); event.target.value = ""; }} /><Button variant="outline" onClick={() => picker.current?.click()}><ImageUp />Choose a new photo</Button>{problem && <FieldError>{problem}</FieldError>}</div>
          <TextField id="profile-name" label="Name" maxLength={80} value={value.name} onChange={(event) => set({ name: event.target.value })} error={action.errors.name} />
          <TextField id="profile-title" label="Title" maxLength={80} value={value.title} onChange={(event) => set({ title: event.target.value })} error={action.errors.title} />
          <Field id="profile-bio" label="Details" hint={`${value.bio.length} of 300 characters`} error={action.errors.bio}>{(aria) => <Textarea {...aria} rows={4} maxLength={300} value={value.bio} onChange={(event) => set({ bio: event.target.value })} />}</Field>
          <div className="flex items-center gap-4 border-t pt-5"><Button onClick={save} disabled={!dirty || action.pending}>{action.pending && <LoaderCircle className="animate-spin" />}Save profile</Button>{dirty && <span className="text-muted-foreground">You have unsaved changes</span>}</div>
        </div>
        <div><h2 className="mb-3 text-xl">On the home page</h2><DirectorCard profile={{ ...value, photo: photo?.url ?? value.photo }} /></div>
      </div>
      <Dialog open={!!image} onOpenChange={(open) => { if (!open) setImage(null); }}><DialogContent className="rounded-xl p-6 sm:max-w-md"><DialogTitle className="text-2xl">Position the photo</DialogTitle><DialogDescription className="text-base">Drag the photo so the face is near the middle of the frame.</DialogDescription>{image && <Cropper image={image} onCancel={() => setImage(null)} onDone={(blob) => { setPhoto({ blob, url: URL.createObjectURL(blob) }); setImage(null); }} />}</DialogContent></Dialog>
    </>
  );
}
