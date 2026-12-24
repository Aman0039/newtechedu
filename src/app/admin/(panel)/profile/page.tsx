import { ProfileEditor } from "@/components/admin/profile-editor";
import { profileDoc } from "@/features/content";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Profile" };
export default async function ProfilePage() {
  await requireAdmin();
  return <ProfileEditor profile={await profileDoc.fresh()} />;
}
