import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | New Tech admin" }, robots: { index: false, follow: false } };
export default function AdminLayout({ children }: { children: ReactNode }) { return children; }
