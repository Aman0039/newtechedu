"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { focusFirstError, TextField } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import { savePassword } from "@/features/admin-actions";
import { AdminHeader, Saved, useAdminAction } from "./parts";

export function PasswordForm({ username }: { username: string }) {
  const action = useAdminAction();
  const form = useRef<HTMLFormElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => { if (form.current) focusFirstError(form.current, action.errors); }, [action.errors]);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget), text = (name: string) => String(data.get(name) ?? "");
    action.run(() => savePassword({ current: text("current"), next: text("next"), again: text("again") }), "Password changed. Every other device has been signed out.", () => { form.current?.reset(); setVisible(false); });
  };
  const type = visible ? "text" : "password";
  return (
    <>
      <AdminHeader title="Change password" />
      <Saved message={action.message} error={action.error} />
      <form ref={form} onSubmit={submit} noValidate className="grid max-w-lg gap-5 rounded-xl border bg-card p-5 sm:p-6">
        {/* Tells a password manager which login to update. */}
        <input type="text" name="username" value={username} readOnly autoComplete="username" hidden />
        <TextField id="current-password" name="current" label="Current password" type={type} autoComplete="current-password" maxLength={200} error={action.errors.current} />
        <TextField id="new-password" name="next" label="New password" type={type} autoComplete="new-password" maxLength={200} hint="At least 12 characters. Three or four unrelated words are easy to remember and hard to guess." error={action.errors.next} />
        <TextField id="new-password-again" name="again" label="New password again" type={type} autoComplete="new-password" maxLength={200} error={action.errors.again} />
        <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible} className="flex min-h-11 w-fit items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">{visible ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}{visible ? "Hide passwords" : "Show passwords"}</button>
        <div className="border-t pt-5"><Button type="submit" disabled={action.pending}>{action.pending && <LoaderCircle className="animate-spin" />}Change password</Button></div>
      </form>
    </>
  );
}
