import { ResourcesManager } from "@/components/admin/resources-manager";
import { resourcesDoc } from "@/features/content";
import { requireAdmin } from "@/lib/auth";
import { getStore } from "@/lib/storage";

export const metadata = { title: "PDFs" };
export default async function ResourcesPage() {
  await requireAdmin();
  return <ResourcesManager resources={await resourcesDoc.fresh()} direct={getStore().kind === "blob"} />;
}
