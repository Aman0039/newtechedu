"use client";

import { useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { Field, TextField } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { deleteResource, saveResource } from "@/features/admin-actions";
import { MAX_PDF_BYTES } from "@/lib/constants";
import type { ActionResult, Resource } from "@/lib/schemas";
import { formatBytes } from "@/lib/utils";
import { AdminHeader, DeleteDialog, Editor, EditorSteps, Empty, Saved, Status, useAdminAction } from "./parts";

interface Draft { id?: string; title: string; description: string; contents?: string[]; status: Resource["status"]; updatedAt?: string }

/** `direct` sends the file straight to Blob; otherwise it goes through the local server. */
async function uploadPdf(file: File, direct: boolean, onProgress: (percent: number) => void) {
  if (direct) {
    const { upload } = await import("@vercel/blob/client");
    const result = await upload(`files/pdfs/${crypto.randomUUID()}.pdf`, file, { access: "private", contentType: "application/pdf", handleUploadUrl: "/api/admin/upload", multipart: file.size > 8 * 1024 * 1024, onUploadProgress: ({ percentage }) => onProgress(Math.round(percentage)) });
    return result.pathname;
  }
  const response = await fetch("/api/admin/upload", { method: "POST", headers: { "Content-Type": "application/pdf" }, body: file });
  const result = (await response.json()) as { pathname?: string; error?: string };
  if (!result.pathname) throw new Error(result.error);
  return result.pathname;
}

export function ResourcesManager({ resources, direct }: { resources: Resource[]; direct: boolean }) {
  const action = useAdminAction();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [deleting, setDeleting] = useState<Resource | null>(null);
  const open = (item: Draft) => { action.reset(); setFile(null); setDraft({ id: item.id, title: item.title, description: item.description, contents: item.contents ?? [], status: item.status, updatedAt: item.updatedAt }); setDirty(false); };
  const set = (change: Partial<Draft>) => { setDraft({ ...draft!, ...change }); setDirty(true); };
  const save = (status: Draft["status"]) => {
    if (!draft!.id && !file) { action.setError("Choose a PDF to upload."); return; }
    if (file && (file.size > MAX_PDF_BYTES || !/\.pdf$/i.test(file.name))) { action.setError("Choose a PDF file of 25 MB or less."); return; }
    action.run(async (): Promise<ActionResult<unknown>> => {
      let uploaded: string | undefined;
      if (file) {
        try { setProgress(0); uploaded = await uploadPdf(file, direct, setProgress); }
        catch (error) { return { ok: false, error: error instanceof Error && error.message ? error.message : "The upload did not finish. Please try again." }; }
        finally { setProgress(null); }
      }
      return saveResource({ ...draft!, contents: draft!.contents?.filter((line) => line.trim()), status, file: uploaded });
    }, status === "published" ? "PDF published. It is on the Free PDFs page." : "Draft saved. Visitors cannot see it.", () => setDraft(null));
  };
  return (
    <>
      <AdminHeader title="PDFs"><Button onClick={() => open({ title: "", description: "", status: "draft" })}><Plus />Upload a PDF</Button></AdminHeader>
      <Saved message={action.message} error={draft ? "" : action.error} />
      {!resources.length ? <Empty title="No PDFs yet">Upload a PDF to share it on the Free PDFs page.</Empty> : <ul className="divide-y overflow-hidden rounded-xl border bg-card">{resources.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 sm:p-5"><div className="min-w-0 flex-1 basis-64"><h2 className="text-lg">{item.title}</h2><p className="line-clamp-1 text-muted-foreground">{item.description}</p><p className="mt-1 flex gap-5 text-sm"><Status published={item.status === "published"} /><span className="text-muted-foreground">{item.pages > 0 && `${item.pages} pages, `}{formatBytes(item.bytes)}</span></p></div><div className="flex flex-wrap gap-1"><Button asChild variant="ghost"><a href={`/api/admin/pdf/${item.id}`} target="_blank" aria-label={`Open ${item.title}`}><Eye />Open</a></Button><Button variant="ghost" onClick={() => open(item)} aria-label={`Edit ${item.title}`}><Pencil />Edit</Button><Button variant="ghost" size="icon" onClick={() => setDeleting(item)} aria-label={`Delete ${item.title}`}><Trash2 /></Button></div></li>
      ))}</ul>}
      <Editor open={!!draft} title={draft?.id ? "Edit PDF" : "Upload a PDF"} description="Visitors give their contact details once before downloading." dirty={dirty} pending={action.pending} onClose={() => { setDraft(null); action.reset(); }}>
        {draft && <EditorSteps action={action} status={draft.status} saved={!!draft.id} onSave={save} steps={[
          { name: "Details", fields: ["title", "description"], body: <><TextField id="resource-title" label="Title" maxLength={100} value={draft.title} onChange={(event) => set({ title: event.target.value })} error={action.errors.title} /><Field id="resource-description" label="Short description" error={action.errors.description}>{(aria) => <Textarea {...aria} rows={3} maxLength={300} value={draft.description} onChange={(event) => set({ description: event.target.value })} />}</Field></> },
          { name: "File", fields: ["contents", "file"], body: <>
            <Field id="resource-file" label={draft.id ? "Replace the file (optional)" : "PDF file"} hint="PDF only, up to 25 MB.">{(aria) => <Input {...aria} type="file" accept="application/pdf,.pdf" className="py-2.5" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setDirty(true); }} />}</Field>
            <Field id="resource-contents" label="Topics inside (optional)" hint="One topic on each line. A PDF with topics is shown large." error={action.errors.contents}>{(aria) => <Textarea {...aria} rows={4} value={(draft.contents ?? []).join("\n")} onChange={(event) => set({ contents: event.target.value.split("\n") })} />}</Field>
            {progress !== null && <p role="status" className="font-semibold">Uploading{direct && `, ${progress}%`}</p>}
          </> },
        ]} />}
      </Editor>
      <DeleteDialog name={deleting?.title ?? null} pending={action.pending} onCancel={() => setDeleting(null)} onDelete={() => action.run(() => deleteResource(deleting!.id), "PDF deleted", () => setDeleting(null))} />
    </>
  );
}
