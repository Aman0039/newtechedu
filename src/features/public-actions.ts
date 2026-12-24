"use server";

import { cookies } from "next/headers";
import { PDF_ACCESS_COOKIE } from "@/lib/constants";
import { allowRequest } from "@/lib/request";
import { enquirySchema, invalid, pdfRequestSchema, type ActionResult } from "@/lib/schemas";
import { readToken, signToken } from "@/lib/tokens";
import { getPublicResources } from "./content";
import { recordEvent } from "./events";
import { saveLead } from "./leads";

const TOO_MANY = { ok: false, error: "Too many attempts. Please wait a few minutes and try again." } as const;
const NOT_SAVED = { ok: false, error: "We could not save your details. Please try again, or call us." } as const;

/** `saved: false` tells the form to rely on the email copy alone. */
export async function sendEnquiry(form: FormData): Promise<ActionResult<{ saved: boolean; phone: string }>> {
  const parsed = enquirySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!(await allowRequest("enquiry", 6, 600))) return TOO_MANY;
  const { website, ...input } = parsed.data;
  if (website) return { ok: true, data: { saved: true, phone: input.phone } }; // Filled only by bots.
  try {
    await saveLead({ kind: "enquiry", ...input });
  } catch (error) {
    console.error("Enquiry not saved", error instanceof Error ? error.message : "unknown error");
    return { ok: true, data: { saved: false, phone: input.phone } };
  }
  await recordEvent({ type: "enquiry", subject: "site", score: 0, total: 0 });
  return { ok: true, data: { saved: true, phone: input.phone } };
}

async function linkFor(resourceId: string) {
  await recordEvent({ type: "pdf", subject: resourceId, score: 0, total: 0 });
  return `/api/download?token=${await signToken("pdf-download", { resource: resourceId }, "10m")}`;
}

export async function requestPdf(form: FormData): Promise<ActionResult<{ url: string }>> {
  const parsed = pdfRequestSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!(await allowRequest("pdf", 10, 600))) return TOO_MANY;
  const { name, phone, email, course, resourceId, website } = parsed.data;
  const resource = (await getPublicResources()).find((item) => item.id === resourceId);
  if (!resource) return { ok: false, error: "This PDF is no longer available." };
  if (website) return NOT_SAVED;
  try {
    await saveLead({ kind: "pdf", name, phone, email, course, resourceTitle: resource.title });
  } catch (error) {
    console.error("PDF request not saved", error instanceof Error ? error.message : "unknown error");
    return NOT_SAVED;
  }
  (await cookies()).set(PDF_ACCESS_COOKIE, await signToken("pdf-access", {}, "30d"), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 30 * 86400 });
  return { ok: true, data: { url: await linkFor(resource.id) } };
}

/** For visitors who already gave their details on this device in the last 30 days. */
export async function requestPdfAgain(resourceId: string): Promise<ActionResult<{ url: string }>> {
  const known = await readToken("pdf-access", (await cookies()).get(PDF_ACCESS_COOKIE)?.value);
  if (!known) return { ok: false, error: "form-needed" };
  if (!(await allowRequest("pdf-again", 20, 600))) return TOO_MANY;
  const resource = (await getPublicResources()).find((item) => item.id === String(resourceId));
  if (!resource) return { ok: false, error: "This PDF is no longer available." };
  return { ok: true, data: { url: await linkFor(resource.id) } };
}
