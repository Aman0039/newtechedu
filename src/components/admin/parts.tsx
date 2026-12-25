"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CircleCheck, LoaderCircle } from "lucide-react";
import { FieldError } from "@/components/site/field";
import { FormSteps } from "@/components/site/form-steps";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ActionResult } from "@/lib/schemas";
import { cn } from "@/lib/utils";

/** Runs an admin action and tracks what the screen needs to show about it. */
export function useAdminAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const reset = () => { setError(""); setErrors({}); };
  const run = (work: () => Promise<ActionResult<unknown>>, done: string, onDone?: () => void) => start(async () => {
    reset(); setMessage("");
    const result = await work().catch((reason: unknown) => {
      if (reason && typeof reason === "object" && "digest" in reason && String(reason.digest).startsWith("NEXT_REDIRECT")) throw reason;
      return { ok: false as const, error: "No connection. Your changes are still here, so try again.", fieldErrors: undefined };
    });
    if (!result.ok) { setError(result.error); setErrors(result.fieldErrors ?? {}); return; }
    setMessage(done); onDone?.(); router.refresh();
  });
  return { run, pending, message, error, errors, reset, setError };
}

export const AdminHeader = ({ title, children }: { title: string; children?: ReactNode }) => <header className="mb-6 flex flex-wrap items-center justify-between gap-4 lg:mb-8"><h1 className="text-3xl lg:text-4xl">{title}</h1>{children && <div className="flex flex-wrap gap-3">{children}</div>}</header>;

export const Saved = ({ message, error }: { message: string; error?: string }) => (
  <><div role="status">{message && <p className="mb-5 flex items-center gap-2 font-semibold text-success"><CircleCheck className="size-5" aria-hidden="true" />{message}</p>}</div><div role="alert">{error && <div className="mb-5"><FieldError>{error}</FieldError></div>}</div></>
);

export const Status = ({ published }: { published: boolean }) => <span className={cn("inline-flex items-center gap-2 font-semibold", published ? "text-success" : "text-muted-foreground")}><span aria-hidden="true" className={cn("size-2 rounded-full", published ? "bg-success" : "border-2 border-current")} />{published ? "Published" : "Draft"}</span>;

/** An on and off switch with its words beside it. */
export const Switch = ({ label, hint, checked, busy, onChange }: { label: string; hint?: string; checked: boolean; /** Waits for the last change, and keeps the keyboard focus. */ busy?: boolean; onChange: (checked: boolean) => void }) => (
  <label className="relative flex cursor-pointer items-start gap-3.5 has-aria-disabled:cursor-default">
    <input type="checkbox" role="switch" checked={checked} aria-disabled={busy || undefined} onChange={(event) => { if (!busy) onChange(event.target.checked); }} className="peer absolute inset-0 size-full cursor-[inherit] opacity-0" />
    <span aria-hidden="true" className="relative mt-0.5 h-7 w-12 shrink-0 forced-color-adjust-none rounded-full border-2 border-input bg-input transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:border-primary peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 dark:peer-checked:after:bg-stone-950" />
    <span className="min-w-0"><strong>{label}</strong>{hint && <span className="block text-muted-foreground">{hint}</span>}</span>
  </label>
);

export const Empty = ({ title, children }: { title: string; children: ReactNode }) => <div className="rounded-xl border border-dashed border-input px-6 py-14 text-center"><h2 className="text-xl">{title}</h2><p className="mx-auto mt-2 max-w-md text-muted-foreground">{children}</p></div>;

export function Editor({ open, title, description, dirty, pending, onClose, children }: { open: boolean; title: string; description: string; dirty: boolean; /** It stays open while a save is on its way. */ pending: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value && !pending && (!dirty || window.confirm("Close without saving your changes?"))) onClose(); }}>
      <DialogContent className={"max-h-[92dvh] overflow-y-auto rounded-xl p-5 sm:max-w-2xl sm:p-8"}><DialogTitle className="text-2xl">{title}</DialogTitle><DialogDescription className="text-base">{description}</DialogDescription>{children}</DialogContent>
    </Dialog>
  );
}

export function DeleteDialog({ name, error, pending, onCancel, onDelete }: { name: string | null; /** Why it could not be deleted, for a page that does not show it behind the dialog. */ error?: string; pending: boolean; onCancel: () => void; onDelete: () => void }) {
  return (
    <Dialog open={name !== null} onOpenChange={(value) => { if (!value && !pending) onCancel(); }}>
      <DialogContent className="rounded-xl p-6 sm:max-w-md"><DialogTitle className="text-2xl">Delete this?</DialogTitle><DialogDescription className="text-base">“{name}” will be removed for good. This cannot be undone.</DialogDescription>
        <div role="alert">{error && <FieldError>{error}</FieldError>}</div>
        <div className="mt-2 flex justify-end gap-3"><Button variant="outline" onClick={onCancel} disabled={pending}>Keep it</Button><Button variant="destructive" className="dark:text-stone-950 dark:bg-destructive" onClick={onDelete} disabled={pending}>{pending && <LoaderCircle className="animate-spin" />}Delete</Button></div></DialogContent>
    </Dialog>
  );
}

function SaveButtons({ pending, status, onSave }: { pending: boolean; status: "draft" | "published"; onSave: (status: "draft" | "published") => void }) {
  return <><Button disabled={pending} onClick={() => onSave("published")}>{pending && <LoaderCircle className="animate-spin" />}{status === "published" ? "Save changes" : "Publish"}</Button><Button variant="outline" disabled={pending} onClick={() => onSave("draft")}>{status === "published" ? "Move to drafts" : "Save as draft"}</Button></>;
}

/** A long editor in short steps. Something new is saved at the end; something being edited can be saved from any step. */
export function EditorSteps({ steps, action, status, saved, busy, onSave }: { /** One step has work of its own to finish first, such as placing a photo. */ busy?: boolean; steps: { name: string; fields: string[]; body: ReactNode }[]; action: ReturnType<typeof useAdminAction>; status: "draft" | "published"; saved: boolean; onSave: (status: "draft" | "published") => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [moved, setMoved] = useState(false);
  const [errors, setErrors] = useState(action.errors);
  if (errors !== action.errors) { // Open the step that has the first mistake.
    setErrors(action.errors);
    const wrong = steps.findIndex(({ fields }) => fields.some((field) => action.errors[field]));
    if (wrong >= 0 && wrong !== step) { setStep(wrong); setMoved(true); }
  }
  const seen = useRef(0);
  const { pending } = action;
  useEffect(() => {
    if (pending) return; // The fields cannot take the focus while a save is on its way.
    const part = root.current!.querySelector(`[data-step="${step}"]`)!, wrong = part.querySelector<HTMLElement>("[aria-invalid=true]");
    if (wrong) wrong.focus();
    else if (seen.current !== step) part.querySelector<HTMLElement>("input:checked, input:not(:disabled), textarea, select:not(:disabled)")?.focus();
    seen.current = step;
  }, [step, pending]);
  const go = (next: number) => { setMoved(true); setStep(next); };
  const last = step === steps.length - 1;
  return (
    <div ref={root}>
      <FormSteps names={steps.map(({ name }) => name)} step={step} onPick={busy || pending ? undefined : go} className="mb-5" />
      <fieldset disabled={pending} className="contents">{steps.map(({ name, body }, index) => <div key={name} data-step={index} hidden={index !== step} className={cn(index === step && "grid gap-5", index === step && moved && "enter-side")}>{body}</div>)}</fieldset>
      <div className="mt-5"><Saved message="" error={action.error} /></div>
      {!busy && <div className="flex flex-wrap gap-3 border-t pt-5">
        {step > 0 && <Button variant="outline" disabled={action.pending} onClick={() => go(step - 1)}><ArrowLeft />Back</Button>}
        {!last && <Button variant={saved ? "outline" : "default"} disabled={action.pending} onClick={() => go(step + 1)}>Next<ArrowRight /></Button>}
        {(last || saved) && <SaveButtons pending={action.pending} status={status} onSave={onSave} />}
      </div>}
    </div>
  );
}
