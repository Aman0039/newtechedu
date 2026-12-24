import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { PanelShell } from "@/components/admin/panel-shell";
import { requireAdmin } from "@/lib/auth";
import { getStore } from "@/lib/storage";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const theme = (await cookies()).get("nt_theme")?.value === "dark" ? "dark" : "light";
  return <PanelShell initialTheme={theme} storageMissing={getStore().kind === "none"}>{children}</PanelShell>;
}
