"use server";

import { cookies } from "next/headers";
import { after } from "next/server";
import { PDF_ACCESS_COOKIE } from "@/lib/constants";
import { allowRequest } from "@/lib/request";
import { enquirySchema, invalid, pdfRequestSchema, type ActionResult } from "@/lib/schemas";
import { readToken, signToken } from "@/lib/tokens";
import { getPublicResources } from "./content";
import { recordEvent } from "./events";
import { saveLead } from "./leads";
import { messageOf, recordProblem } from "./logs";

const TOO_MANY = { ok: false, error: "Too many attempts. Please wait a few minutes and try again." } as const;
const NOT_SAVED = { ok: false, error: "We could not save your details. Please try again, or call us." } as const;

/** The browser also emails every contact (lib/email-centre.ts). `saved: false` tells the form that the email is the only copy. */
export async function sendEnquiry(form: FormData): Promise<ActionResult<{ saved: boolean; phone: string }>> {
  const parsed = enquirySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!(await allowRequest("enquiry", 6, 600))) return TOO_MANY;
  const { website, ...input } = parsed.data;
  if (website) return { ok: true, data: { saved: true, phone: input.phone } }; // Filled only by bots.
  try {
    await saveLead({ kind: "enquiry", ...input });
  } catch (error) {
    after(() => recordProblem({ area: "enquiry", message: `An enquiry could not be saved: ${messageOf(error)}` })); // The visitor does not wait for the log.
    return { ok: true, data: { saved: false, phone: input.phone } };
  }
  after(() => recordEvent({ type: "enquiry", subject: "site", score: 0, total: 0 }));
  return { ok: true, data: { saved: true, phone: input.phone } };
}

async function linkFor(resourceId: string) {
  after(() => recordEvent({ type: "pdf", subject: resourceId, score: 0, total: 0 }));
  return `/api/download?token=${await signToken("pdf-download", { resource: resourceId }, "10m")}`;
}

export async function requestPdf(form: FormData): Promise<ActionResult<{ url: string; saved: boolean; phone: string }>> {
  const parsed = pdfRequestSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!(await allowRequest("pdf", 10, 600))) return TOO_MANY;
  const { name, phone, email, course, resourceId, website } = parsed.data;
  const resource = (await getPublicResources()).find((item) => item.id === resourceId);
  if (!resource) return { ok: false, error: "This PDF is no longer available." };
  if (website) return NOT_SAVED;
  let saved = true;
  try {
    await saveLead({ kind: "pdf", name, phone, email, course, resourceTitle: resource.title });
  } catch (error) {
    after(() => recordProblem({ area: "pdf", message: `A PDF request could not be saved: ${messageOf(error)}` }));
    saved = false;
  }
  // Only a saved contact opens the PDFs for 7 days. Otherwise the form is asked for again next time.
  if (saved) (await cookies()).set(PDF_ACCESS_COOKIE, await signToken("pdf-access", {}, "7d"), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 7 * 86400 });
  return { ok: true, data: { url: await linkFor(resource.id), saved, phone } };
}

/** For visitors who already gave their details on this device in the last 7 days. */
export async function requestPdfAgain(resourceId: string): Promise<ActionResult<{ url: string }>> {
  const known = await readToken("pdf-access", (await cookies()).get(PDF_ACCESS_COOKIE)?.value);
  if (!known) return { ok: false, error: "form-needed" };
  if (!(await allowRequest("pdf-again", 20, 600))) return TOO_MANY;
  const resource = (await getPublicResources()).find((item) => item.id === String(resourceId));
  if (!resource) return { ok: false, error: "This PDF is no longer available." };
  return { ok: true, data: { url: await linkFor(resource.id) } };
}
