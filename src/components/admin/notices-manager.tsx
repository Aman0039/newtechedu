"use client";

import { useState } from "react";
import { Pencil, Pin, Plus, Trash2 } from "lucide-react";
import { Field, TextField } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { deleteNotice, saveNotice } from "@/features/admin-actions";
import type { Notice } from "@/lib/schemas";
import { formatDate } from "@/lib/utils";
import { AdminHeader, DeleteDialog, Editor, EditorSteps, Empty, Saved, Status, useAdminAction } from "./parts";

type Draft = Pick<Notice, "title" | "body" | "pinned" | "status"> & { id?: string; updatedAt?: string };
const blank: Draft = { title: "", body: "", pinned: false, status: "draft" };

export function NoticesManager({ notices }: { notices: Notice[] }) {
  const action = useAdminAction();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [deleting, setDeleting] = useState<Notice | null>(null);
  const edit = (notice: Draft) => { action.reset(); setDraft({ id: notice.id, title: notice.title, body: notice.body, pinned: notice.pinned, status: notice.status, updatedAt: notice.updatedAt }); setDirty(false); };
  const set = (change: Partial<Draft>) => { setDraft({ ...draft!, ...change }); setDirty(true); };
  const save = (status: Draft["status"]) => action.run(() => saveNotice({ ...draft!, status }), status === "published" ? "Notice published. It is live on the website." : "Draft saved. Visitors cannot see it.", () => setDraft(null));
  return (
    <>
      <AdminHeader title="Notices"><Button onClick={() => edit(blank)}><Plus />New notice</Button></AdminHeader>
      <Saved message={action.message} error={draft ? "" : action.error} />
      {!notices.length ? <Empty title="No notices yet">Write a notice to tell students about batches, holidays or exams.</Empty> : <ul className="divide-y overflow-hidden rounded-xl border bg-card">{notices.map((notice) => (
        <li key={notice.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 sm:p-5"><div className="min-w-0 flex-1 basis-64"><h2 className="text-lg">{notice.title}</h2><p className="line-clamp-1 text-muted-foreground">{notice.body}</p><p className="mt-1 flex flex-wrap gap-x-5 text-sm"><Status published={notice.status === "published"} />{notice.pinned && <span className="flex items-center gap-1.5 font-semibold text-notice"><Pin className="size-4" aria-hidden="true" />Shown at the top of the site</span>}<span className="text-muted-foreground">{formatDate(notice.publishedAt)}</span></p></div><div className="flex gap-1"><Button variant="ghost" onClick={() => edit(notice)} aria-label={`Edit ${notice.title}`}><Pencil />Edit</Button><Button variant="ghost" size="icon" onClick={() => setDeleting(notice)} aria-label={`Delete ${notice.title}`}><Trash2 /></Button></div></li>
      ))}</ul>}
      <Editor open={!!draft} title={draft?.id ? "Edit notice" : "New notice"} description="Write it, then check how visitors will see it." dirty={dirty} pending={action.pending} onClose={() => { setDraft(null); action.reset(); }}>
        {draft && <EditorSteps action={action} status={draft.status} saved={!!draft.id} onSave={save} steps={[
          { name: "Write", fields: ["title", "body"], body: <><TextField id="notice-title" name="title" label="Title" maxLength={120} value={draft.title} onChange={(event) => set({ title: event.target.value })} error={action.errors.title} /><Field id="notice-body" label="Message" error={action.errors.body} hint="Leave an empty line to start a new paragraph.">{(aria) => <Textarea {...aria} rows={8} maxLength={4000} value={draft.body} onChange={(event) => set({ body: event.target.value })} />}</Field></> },
          { name: "Check", fields: ["pinned"], body: <>
            <div className="rounded-lg bg-secondary p-5"><p className="text-sm font-semibold text-muted-foreground">Preview</p><h3 className="mt-3 break-words text-2xl">{draft.title || "Your title"}</h3><p className="mt-3 whitespace-pre-line break-words">{draft.body || "Your message"}</p></div>
            <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-5 accent-primary" checked={draft.pinned} onChange={(event) => set({ pinned: event.target.checked })} /><span><strong>Show at the top of every page</strong><span className="block text-muted-foreground">Only one notice can be there. This replaces the current one.</span></span></label>
          </> },
        ]} />}
      </Editor>
      <DeleteDialog name={deleting?.title ?? null} pending={action.pending} onCancel={() => setDeleting(null)} onDelete={() => action.run(() => deleteNotice(deleting!.id), "Notice deleted", () => setDeleting(null))} />
    </>
  );
}
