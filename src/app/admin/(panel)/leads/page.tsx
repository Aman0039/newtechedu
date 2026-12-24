import { LeadsManager } from "@/components/admin/leads-manager";
import { getAllLeads } from "@/features/leads";
import { requireAdmin } from "@/lib/auth";
import { LEAD_RETENTION_DAYS } from "@/lib/constants";

export const metadata = { title: "Contacts" };
export default async function LeadsPage() {
  await requireAdmin();
  // eslint-disable-next-line react-hooks/purity -- rendered per request on the server
  const cutoff = new Date(Date.now() - LEAD_RETENTION_DAYS * 86_400_000).toISOString();
  return <LeadsManager leads={await getAllLeads()} cutoff={cutoff} />;
}
