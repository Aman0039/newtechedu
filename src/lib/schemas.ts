import { z } from "zod";
import { drawingSlugs, goalNames } from "@/features/courses";
import { topicSlugs } from "@/features/topics";
import { cleanPhone, PHONE_HELP } from "./phone";

const oneLine = (max: number, label: string) => z.string().trim().min(1, `${label} is required`).max(max, `${label} must be ${max} characters or fewer`);

export const phoneSchema = z.string().transform((value, context) => {
  const phone = cleanPhone(value);
  if (phone) return phone;
  context.addIssue({ code: "custom", message: PHONE_HELP });
  return z.NEVER;
});

const nameSchema = z.string().trim().min(2, "Enter your full name").max(80, "Name must be 80 characters or fewer").regex(/^[^<>{}[\]\\/@#0-9]+$/, "Enter your name using letters only");
const optionalEmail = z.union([z.literal(""), z.email("Enter an email like name@example.com").max(120)]).default("");

/** Any plain words. A course may be renamed or removed while a visitor has the form open, and that enquiry must still arrive. */
const courseChoice = (help: string) => z.string({ error: help }).trim().min(1, help).max(60, help).regex(/^[^<>{}[\]\\]+$/, help);

export const enquirySchema = z.object({
  name: nameSchema, phone: phoneSchema, email: optionalEmail,
  course: courseChoice("Choose a course"),
  website: z.string().default(""),
});
export const pdfRequestSchema = z.object({
  name: nameSchema, phone: phoneSchema, email: optionalEmail,
  course: courseChoice("Choose a course, or “Not sure yet”"),
  consent: z.literal("on", { error: "Please agree before downloading" }),
  website: z.string().default(""),
  resourceId: z.string().min(1).max(80),
});

export const leadSchema = z.object({
  id: z.string(), kind: z.enum(["pdf", "enquiry"]), name: z.string(), phone: z.string(), email: z.string(), course: z.string(),
  resourceTitle: z.string().optional(), createdAt: z.string(), status: z.enum(["new", "contacted", "closed"]),
});
export type Lead = z.infer<typeof leadSchema>;

const status = z.enum(["draft", "published"]);
export const noticeInput = z.object({
  id: z.string().max(80).optional(), title: oneLine(120, "Title"), body: oneLine(4000, "Message"),
  pinned: z.boolean(), status, updatedAt: z.string().optional(),
});
export interface Notice { id: string; slug: string; title: string; body: string; pinned: boolean; status: "draft" | "published"; publishedAt: string; updatedAt: string }

export const questionInput = z.object({
  id: z.string().max(80).optional(), topic: z.enum(topicSlugs), text: oneLine(400, "Question"),
  options: z.array(oneLine(160, "Every option")).length(4).refine((list) => new Set(list.map((item) => item.toLowerCase())).size === 4, "The four options must be different"),
  answer: z.number().int().min(0).max(3), explanation: oneLine(500, "Explanation"),
  level: z.enum(["easy", "medium"]), status, updatedAt: z.string().optional(),
});
export type Question = Required<Omit<z.infer<typeof questionInput>, "updatedAt">> & { updatedAt: string };

export const resourceInput = z.object({
  id: z.string().max(80).optional(), title: oneLine(100, "Title"), description: oneLine(300, "Description"), status,
  contents: z.array(z.string().trim().min(1).max(80)).max(12, "List up to 12 topics").default([]),
  file: z.string().max(200).optional(), updatedAt: z.string().optional(),
});
export interface Resource { id: string; title: string; description: string; contents?: string[]; file: string; pages: number; bytes: number; status: "draft" | "published"; updatedAt: string }

const optionalLine = (max: number, label: string) => z.string().trim().max(max, `${label} must be ${max} characters or fewer`).default("");
const rupeeAmount = z.number({ error: "Enter an amount in rupees, such as 6000" }).int("Use whole rupees, without paise").min(1, "Enter an amount above zero").max(999_999, "This amount is too large").nullable();
export const courseInput = z.object({
  id: z.string().max(80).optional(),
  name: oneLine(30, "Name").regex(/^[^<>{}[\]\\]+$/, "Use only letters, numbers and simple signs").refine((name) => name.toLowerCase() !== "not sure yet", "Choose another name"),
  long: optionalLine(60, "Full name"), short: oneLine(30, "Short line"), badge: optionalLine(14, "Label"),
  duration: z.string().regex(/^[1-9]\d{0,2} (day|week|month|year)s?$/, "Enter a number, such as 3"),
  description: oneLine(200, "Description"), suits: oneLine(200, "Who it suits"), career: oneLine(300, "Where it can lead"),
  topics: z.array(z.object({ name: oneLine(60, "Each topic"), note: optionalLine(160, "Each explanation") })).min(1, "Write at least one topic").max(12, "List up to 12 topics"),
  goals: z.array(z.enum(goalNames)), practice: z.union([z.literal(""), z.enum(topicSlugs)]),
  /** The drawing, and the photo that takes its place when there is one. */
  art: z.enum(drawingSlugs), photo: z.string().regex(/^(?:|\/media\/[a-f0-9-]{36}\.webp)$/, "Upload the photo again"),
  /** The original price, and the lower one that takes its place during an offer. */
  price: rupeeAmount, offerPrice: rupeeAmount, priceNote: optionalLine(60, "Note"), showPrice: z.boolean(),
  home: z.boolean(), status, updatedAt: z.string().optional(),
}).refine((course) => course.offerPrice === null || course.price !== null, { path: ["offerPrice"], message: "Empty this too, or enter the original price" })
  .refine((course) => course.offerPrice === null || course.price === null || course.offerPrice < course.price, { path: ["offerPrice"], message: "The offer price must be lower than the original price" });
export type Course = Required<z.infer<typeof courseInput>> & { slug: string };

export const profileInput = z.object({
  name: oneLine(80, "Name"), title: oneLine(80, "Title"), bio: oneLine(300, "Details"),
  photo: z.string().regex(/^\/(?:images\/Director\.webp|media\/[a-f0-9-]{36}\.webp)$/, "Upload the photo again"),
});
export type Profile = z.infer<typeof profileInput>;

export const passwordInput = z.object({
  current: z.string().min(1, "Enter your current password").max(200),
  next: z.string().min(12, "Use at least 12 characters").max(200, "Use 200 characters or fewer"),
  again: z.string(),
}).refine((value) => value.next === value.again, { path: ["again"], message: "The two new passwords are not the same" })
  .refine((value) => value.next !== value.current, { path: ["next"], message: "Choose a password you are not using now" });

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function invalid(error: z.ZodError): { ok: false; error: string; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) fieldErrors[String(issue.path[0] ?? "form")] ??= issue.message;
  return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
}
