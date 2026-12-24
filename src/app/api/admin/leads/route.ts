import { getAllLeads } from "@/features/leads";
import { isAdmin } from "@/lib/auth";
import { toCsv } from "@/lib/csv";

export async function GET() {
  if (!(await isAdmin())) return new Response("Sign in first", { status: 401 });
  const rows = (await getAllLeads()).map((lead) => [lead.createdAt, lead.kind === "pdf" ? "PDF request" : "Admission enquiry", lead.name, lead.phone, lead.email, lead.course, lead.resourceTitle ?? "", lead.status]);
  const csv = toCsv([["Date (UTC)", "Type", "Name", "Phone", "Email", "Course", "PDF", "Status"], ...rows]);
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="new-tech-contacts-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "private, no-store" } });
}
