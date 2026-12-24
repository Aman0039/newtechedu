import { NoticesManager } from "@/components/admin/notices-manager";
import { noticesDoc } from "@/features/content";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Notices" };
export default async function NoticesPage() {
  await requireAdmin();
  return <NoticesManager notices={(await noticesDoc.fresh()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))} />;
}
