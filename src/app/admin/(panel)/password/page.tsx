import { PasswordForm } from "@/components/admin/password-form";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Change password" };
export default async function PasswordPage() {
  await requireAdmin();
  return <PasswordForm username={process.env.ADMIN_USERNAME ?? ""} />;
}
