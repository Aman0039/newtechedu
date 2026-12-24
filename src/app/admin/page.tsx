import { redirect } from "next/navigation";
import { LoginScreen } from "@/components/admin/login-screen";
import { isAdmin } from "@/lib/auth";

export const metadata = { title: "Sign in" };
export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin/dashboard");
  return <LoginScreen />;
}
