import { z } from "zod";
import { courseNames } from "@/features/courses";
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

export const enquirySchema = z.object({
  name: nameSchema, phone: phoneSchema, email: optionalEmail,
  course: z.enum(courseNames, { error: "Choose a course" }),
  website: z.string().default(""),
});
export const pdfRequestSchema = z.object({
  name: nameSchema, phone: phoneSchema, email: optionalEmail,
  course: z.enum([...courseNames, "Not sure yet"], { error: "Choose a course, or “Not sure yet”" }),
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
