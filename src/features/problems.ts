/** What the Logs page knows about a problem. Nothing here touches storage, so both the server and the browser can use it. */
export const areas = {
  email: "Email", enquiry: "Enquiry form", pdf: "PDFs", certificate: "Certificates", signin: "Sign-in", admin: "Admin panel", website: "Website",
} as const;
export type Area = keyof typeof areas;
/** The parts a visitor's browser may report on. The rest is only ever written by the server. */
export const browserAreas = ["email", "enquiry", "pdf", "website"] as const satisfies Area[];

export interface Problem { id: string; at: string; area: Area; message: string; /** The page it happened on, without anything after "?". */ page?: string; device?: "Phone" | "Computer" }
/** What the admin has said about a problem. "new" until they choose something. */
export const markStates = ["new", "acknowledged", "fixed"] as const;
export type MarkState = (typeof markStates)[number];
export type Marks = Record<string, { state: Exclude<MarkState, "new">; at: number }>;
export const markKey = ({ area, message }: Pick<Problem, "area" | "message">) => `${area}|${message}`;

export interface ProblemGroup extends Problem { times: number; first: string; state: MarkState; /** When the admin marked it. */ markedAt?: string; /** It was marked as fixed, and then happened again. */ back?: boolean }

/** Error texts can repeat what a visitor typed. Emails, long numbers and keys never reach the log. */
export const scrub = (text: string) => text.replace(/\s+/g, " ").replace(/[^\s@"'<>,;()]+@[^\s@"'<>,;()]+/g, "[email]").replace(/\?[^\s"']{3,}/g, "?…").replace(/\+?\d(?:[\s-]?\d){6,}/g, "[number]").replace(/[\w-]{28,}/g, "[hidden]").trim().slice(0, 300);

/** The same problem many times is one line with a count. Expects the newest first. */
export function groupProblems(problems: Problem[], marks: Marks = {}): ProblemGroup[] {
  const groups = new Map<string, ProblemGroup>();
  for (const problem of problems) {
    const key = markKey(problem), group = groups.get(key);
    if (group) { group.times += 1; group.first = problem.at; continue; }
    const mark = Object.hasOwn(marks, key) ? marks[key] : undefined;
    const back = mark?.state === "fixed" && Date.parse(problem.at) > mark.at;
    groups.set(key, { ...problem, times: 1, first: problem.at, state: back || !mark ? "new" : mark.state, markedAt: mark && new Date(mark.at).toISOString(), back });
  }
  return [...groups.values()];
}

/** What the owner can do about it, in plain words. */
export function adviceFor({ area, message }: Pick<Problem, "area" | "message">) {
  if (area === "email") {
    const safe = "The visitor's details are still under Contacts.";
    if (/grant|reconnect|authenticat/i.test(message)) return `EmailJS may no longer use your Gmail. Sign in at emailjs.com, open Email Services, and reconnect the account. ${safe}`;
    if (/limit|quota|\b429\b|\b402\b/i.test(message)) return `EmailJS has a monthly limit. Check your plan at emailjs.com. ${safe}`;
    if (/\b40[0-4]\b|\b412\b|not found|invalid/i.test(message)) return `Check the three EmailJS settings in Vercel against emailjs.com. ${safe}`;
    return `If this keeps happening, check your account at emailjs.com. ${safe}`;
  }
  if (area === "signin") return /not set|at least 32|storage|blob/i.test(message) ? "Check the admin settings and the storage in Vercel, then redeploy." : "If this was not you or your staff, change the password.";
  if (area === "certificate") return "Check that the Google Sheet still exists and is shared as before, and that its settings in Vercel are right.";
  if (area === "pdf") return /missing/i.test(message) ? "Open PDFs, edit this one and upload its file again." : "Download the PDF from the website yourself to see if it works now.";
  if (area === "enquiry") return "Send a test enquiry from the website. If it does not appear under Contacts, check the storage in Vercel.";
  if (area === "admin") return "Try the same change again. If it fails again, check the storage in Vercel.";
  return "Once or twice is usually a weak connection or an old browser. If the number keeps growing, show this line to your developer.";
}
