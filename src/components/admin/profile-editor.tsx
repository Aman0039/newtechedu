"use client";

import { useRef, useState } from "react";
import { ImageUp, LoaderCircle } from "lucide-react";
import { DirectorCard } from "@/components/site/director-card";
import { Field, FieldError, TextField } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { saveProfile } from "@/features/admin-actions";
import { PHOTO } from "@/lib/constants";
import type { ActionResult, Profile } from "@/lib/schemas";
import { Cropper, readPhoto, uploadPhoto } from "./photo-cropper";
import { AdminHeader, Saved, useAdminAction } from "./parts";

export function ProfileEditor({ profile }: { profile: Profile }) {
  const action = useAdminAction();
  const picker = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(profile);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [problem, setProblem] = useState("");
  const dirty = !!photo || (["name", "title", "bio"] as const).some((key) => value[key] !== profile[key]);
  const set = (change: Partial<Profile>) => setValue({ ...value, ...change });
  const save = () => action.run(async (): Promise<ActionResult<unknown>> => {
    let path = value.photo;
    if (photo) {
      const sent = await uploadPhoto(photo.blob, "profile");
      if ("error" in sent) return sent;
      path = sent.photo;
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
          <div><p className="mb-1.5 font-semibold">Photo</p><input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Photo file" onChange={(event) => { readPhoto(event.target.files?.[0], setImage, setProblem); event.target.value = ""; }} /><Button variant="outline" onClick={() => picker.current?.click()}><ImageUp />Choose a new photo</Button>{problem && <FieldError>{problem}</FieldError>}</div>
          <TextField id="profile-name" label="Name" maxLength={80} value={value.name} onChange={(event) => set({ name: event.target.value })} error={action.errors.name} />
          <TextField id="profile-title" label="Title" maxLength={80} value={value.title} onChange={(event) => set({ title: event.target.value })} error={action.errors.title} />
          <Field id="profile-bio" label="Details" hint={`${value.bio.length} of 300 characters`} error={action.errors.bio}>{(aria) => <Textarea {...aria} rows={4} maxLength={300} value={value.bio} onChange={(event) => set({ bio: event.target.value })} />}</Field>
          <div className="flex items-center gap-4 border-t pt-5"><Button onClick={save} disabled={!dirty || action.pending}>{action.pending && <LoaderCircle className="animate-spin" />}Save profile</Button>{dirty && <span className="text-muted-foreground">You have unsaved changes</span>}</div>
        </div>
        <div><h2 className="mb-3 text-xl">On the home page</h2><DirectorCard profile={{ ...value, photo: photo?.url ?? value.photo }} /></div>
      </div>
      <Dialog open={!!image} onOpenChange={(open) => { if (!open) setImage(null); }}><DialogContent className="rounded-xl p-6 sm:max-w-md"><DialogTitle className="text-2xl">Position the photo</DialogTitle><DialogDescription className="text-base">Drag the photo so the face is near the middle of the frame.</DialogDescription>{image && <Cropper image={image} size={PHOTO} view={{ width: 240, height: 300 }} onCancel={() => setImage(null)} onDone={(blob) => { setPhoto({ blob, url: URL.createObjectURL(blob) }); setImage(null); }} />}</DialogContent></Dialog>
    </>
  );
}
