import { reportProblem } from "./report-problem";

/**
 * Emails the visitor's details to the centre through EmailJS, from the browser. It is a second way for a contact to
 * arrive: the admin panel's copy is saved on the server, and either one works when the other does not.
 * The four names below are the ones used in the EmailJS template.
 */
export async function emailCentre(form: FormData, { phone, note }: { /** The number as the server tidied it. */ phone?: string; /** What was asked for, shown after the course. */ note?: string } = {}) {
  const service = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID, template = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID, key = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
  if (!service || !template || !key) { reportProblem("email", "The EmailJS settings are missing (400)."); return false; }
  const text = (name: string) => String(form.get(name) ?? "").trim();
  try {
    const answer = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST", headers: { "Content-Type": "application/json" },
      keepalive: true, // It still goes if the visitor leaves the page at once.
      signal: AbortSignal.timeout(12_000),
      body: JSON.stringify({ service_id: service, template_id: template, user_id: key, template_params: { user_name: text("name"), user_email: text("email"), user_phone: phone ?? text("phone"), course_name: note ? `${text("course")} (${note})` : text("course") } }),
    });
    if (!answer.ok) reportProblem("email", `EmailJS did not send an email (${answer.status}): ${await answer.text()}`);
    return answer.ok;
  } catch { reportProblem("email", "EmailJS could not be reached."); return false; }
}

/** What the server says about a form, or null when it cannot be reached or takes too long. Then the email is sent without waiting for it any more. */
export const answerInTime = <T>(answer: Promise<T>) => Promise.race([answer.catch(() => null), new Promise<null>((done) => setTimeout(() => done(null), 10_000))]);
