import { coursesDoc, noticesDoc, profileDoc, questionsDoc, resourcesDoc } from "@/features/content";
import { getAllLeads } from "@/features/leads";
import { topicSlugs } from "@/features/topics";
import { isAdmin } from "@/lib/auth";

export async function GET() {
  if (!(await isAdmin())) return new Response("Sign in first", { status: 401 });
  const [profile, courses, notices, resources, contacts, ...questions] = await Promise.all([profileDoc.fresh(), coursesDoc.fresh(), noticesDoc.fresh(), resourcesDoc.fresh(), getAllLeads(), ...topicSlugs.map((slug) => questionsDoc(slug).fresh())]);
  const body = JSON.stringify({ createdAt: new Date().toISOString(), profile, courses, notices, resources, questions: questions.flat(), contacts }, null, 2);
  return new Response(body, { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="new-tech-backup-${new Date().toISOString().slice(0, 10)}.json"`, "Cache-Control": "private, no-store" } });
}
