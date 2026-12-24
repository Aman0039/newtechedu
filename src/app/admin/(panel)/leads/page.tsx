import { LeadsManager } from "@/components/admin/leads-manager";
import { getAllLeads } from "@/features/leads";
import { requireAdmin } from "@/lib/auth";
import { LEAD_RETENTION_DAYS } from "@/lib/constants";

export const metadata = { title: "Contacts" };
export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  await requireAdmin();
  // eslint-disable-next-line react-hooks/purity -- rendered per request on the server
  const cutoff = new Date(Date.now() - LEAD_RETENTION_DAYS * 86_400_000).toISOString();
  const { status } = await searchParams;
  return <LeadsManager firstStatus={status === "new" || status === "contacted" || status === "closed" ? status : "all"} leads={await getAllLeads()} cutoff={cutoff} />;
}
