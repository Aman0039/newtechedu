"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { changePassword, checkCredentials, endSession, requireAdmin, startSession } from "@/lib/auth";
import { MAX_PDF_BYTES } from "@/lib/constants";
import { allowRequest } from "@/lib/request";
import { invalid, noticeInput, passwordInput, profileInput, questionInput, resourceInput, type ActionResult, type Notice, type Question, type Resource } from "@/lib/schemas";
import { ConflictError, getStore, StorageUnavailableError } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import { noticesDoc, profileDoc, questionsDoc, resourcesDoc } from "./content";
import { deleteLead, setLeadStatus } from "./leads";
import { clearProblems, markProblem, messageOf, recordProblem } from "./logs";
import { inspectPdf } from "./pdf-files";
import { areas, markStates, type Area, type MarkState } from "./problems";
import { topicSlugs } from "./topics";

class UserError extends Error {}

/** Every admin action goes through here, so none can skip the session check. */
async function asAdmin<T>(work: () => Promise<T>): Promise<ActionResult<T>> {
  await requireAdmin();
  try {
    return { ok: true, data: await work() };
  } catch (error) {
    if (error instanceof z.ZodError) return invalid(error);
    if (error instanceof UserError || error instanceof ConflictError || error instanceof StorageUnavailableError) return { ok: false, error: error.message };
    await recordProblem({ area: "admin", message: `A change could not be saved: ${messageOf(error)}` });
    return { ok: false, error: "This could not be saved. Please try again." };
  }
}

export async function signIn(form: FormData): Promise<ActionResult> {
  if (!(await allowRequest("login", 8, 600))) { await recordProblem({ area: "signin", message: "Sign-in was blocked for 10 minutes after too many attempts." }); return { ok: false, error: "Too many attempts. Please wait 10 minutes and try again." }; }
  const username = String(form.get("username") ?? "").trim().slice(0, 100);
  const password = String(form.get("password") ?? "").slice(0, 200);
  try {
    if (!(await checkCredentials(username, password))) return { ok: false, error: "The username or password is not correct." };
    await startSession();
  } catch (error) {
    await recordProblem({ area: "signin", message: `Sign-in is not set up: ${messageOf(error)}` });
    return { ok: false, error: "Sign-in is not set up yet. Check the admin settings on the server." };
  }
  return { ok: true, data: undefined };
}

export async function signOut() {
  await endSession();
  redirect("/admin");
}

export async function savePassword(input: z.input<typeof passwordInput>) {
  return asAdmin(async () => {
    const { current, next } = passwordInput.parse(input);
    if (!(await allowRequest("password", 8, 600))) throw new UserError("Too many attempts. Please wait 10 minutes and try again.");
    if (!(await changePassword(current, next))) throw new z.ZodError([{ code: "custom", path: ["current"], message: "This is not your current password", input: undefined }]);
  });
}

interface Item { id: string; updatedAt: string }
/** Adds a new item or replaces the old one, unless it changed after the form was opened. */
function place<T extends Item>(list: T[], item: T, openedAt?: string) {
  const index = list.findIndex((entry) => entry.id === item.id);
  if (index === -1) {
    if (openedAt) throw new UserError("This item was deleted in another window.");
    return [item, ...list];
  }
  if (list[index]!.updatedAt !== openedAt) throw new ConflictError();
  return list.with(index, item);
}
function without<T extends Item>(list: T[], id: string) { return list.filter((entry) => entry.id !== id); }

export async function saveNotice(input: z.input<typeof noticeInput>) {
  return asAdmin(async () => {
    const { updatedAt: openedAt, id: givenId, ...value } = noticeInput.parse(input);
    const now = new Date().toISOString();
    const id = givenId ?? randomUUID();
    await noticesDoc.update((list) => {
      const old = list.find((entry) => entry.id === id);
      const firstPublish = value.status === "published" && old?.status !== "published";
      const base = slugify(value.title) || "notice";
      const taken = list.some((entry) => entry.id !== id && entry.slug === base);
      const next: Notice = { id, ...value, slug: old?.slug ?? (taken ? `${base}-${id.slice(0, 6)}` : base), publishedAt: old && !firstPublish ? old.publishedAt : now, updatedAt: now };
      // One pinned notice at a time: the bar at the top of the site has room for one.
      return place(next.pinned ? list.map((entry) => (entry.pinned && entry.id !== id ? { ...entry, pinned: false } : entry)) : list, next, openedAt);
    });
    updateTag(noticesDoc.tag);
  });
}
export async function deleteNotice(id: string) {
  return asAdmin(async () => { await noticesDoc.update((list) => without(list, String(id))); updateTag(noticesDoc.tag); });
}

export async function saveQuestion(input: z.input<typeof questionInput>) {
  return asAdmin(async () => {
    const { updatedAt: openedAt, id: givenId, ...value } = questionInput.parse(input);
    const next: Question = { ...value, id: givenId ?? randomUUID(), updatedAt: new Date().toISOString() };
    const doc = questionsDoc(value.topic);
    await doc.update((list) => place(list, next, openedAt));
    updateTag(doc.tag);
  });
}
export async function deleteQuestion(topic: string, id: string) {
  return asAdmin(async () => {
    const doc = questionsDoc(z.enum(topicSlugs).parse(topic));
    await doc.update((list) => without(list, String(id)));
    updateTag(doc.tag);
  });
}

export async function saveResource(input: z.input<typeof resourceInput>) {
  return asAdmin(async () => {
    const { updatedAt: openedAt, id: givenId, file, ...value } = resourceInput.parse(input);
    let details: Pick<Resource, "file" | "pages" | "bytes"> | undefined;
    if (file) {
      if (!/^files\/pdfs\/[a-f0-9-]{36}\.pdf$/.test(file)) throw new UserError("Upload the PDF again.");
      const stored = await getStore().read(file);
      const checked = stored && stored.body.length <= MAX_PDF_BYTES ? inspectPdf(stored.body) : null;
      if (!checked) { if (stored) await getStore().remove(file); throw new UserError("That file is not a valid PDF. Please upload it again."); }
      details = { file, ...checked };
    }
    const id = givenId ?? `${slugify(value.title) || "pdf"}-${randomUUID().slice(0, 6)}`;
    let replaced: string | undefined;
    await resourcesDoc.update((list) => {
      const old = list.find((entry) => entry.id === id);
      const current = details ?? (old && { file: old.file, pages: old.pages, bytes: old.bytes });
      if (!current) throw new UserError("Choose a PDF to upload.");
      replaced = old && old.file !== current.file ? old.file : undefined;
      return place(list, { id, ...value, ...current, updatedAt: new Date().toISOString() }, openedAt);
    });
    updateTag(resourcesDoc.tag);
    if (replaced?.startsWith("files/")) await getStore().remove(replaced).catch(() => undefined);
  });
}
export async function deleteResource(id: string) {
  return asAdmin(async () => {
    let file: string | undefined;
    await resourcesDoc.update((list) => { file = list.find((entry) => entry.id === id)?.file; return without(list, String(id)); });
    updateTag(resourcesDoc.tag);
    if (file?.startsWith("files/")) await getStore().remove(file).catch(() => undefined);
  });
}

export async function saveProfile(input: z.input<typeof profileInput>) {
  return asAdmin(async () => { const value = profileInput.parse(input); await profileDoc.update(() => value); updateTag(profileDoc.tag); });
}

export async function changeLeadStatus(id: string, status: string) {
  return asAdmin(() => setLeadStatus(String(id), z.enum(["new", "contacted", "closed"]).parse(status)));
}
export async function removeLead(id: string) {
  return asAdmin(() => deleteLead(String(id)));
}
const markInput = z.object({ area: z.enum(Object.keys(areas) as [Area, ...Area[]]), message: z.string().min(1).max(300), state: z.enum(markStates), seen: z.number().int().positive() });
export async function markLog(input: { area: Area; message: string; state: MarkState; seen: number }) {
  return asAdmin(() => { const { state, seen, ...problem } = markInput.parse(input); return markProblem(problem, state, seen); });
}
export async function clearLogs(upTo: number) {
  return asAdmin(() => clearProblems(z.number().int().parse(upTo)));
}
