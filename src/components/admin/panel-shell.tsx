"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, FileText, GraduationCap, KeyRound, LayoutDashboard, ListChecks, LogOut, Megaphone, Moon, ScrollText, Sun, UserRound, UsersRound } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { signOut } from "@/features/admin-actions";

const items = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Contacts", icon: UsersRound },
  { href: "/admin/courses", label: "Courses", icon: GraduationCap },
  { href: "/admin/notices", label: "Notices", icon: Megaphone },
  { href: "/admin/questions", label: "Questions", icon: ListChecks },
  { href: "/admin/resources", label: "PDFs", icon: FileText },
  { href: "/admin/profile", label: "Profile", icon: UserRound, wideOnly: true } // Phones have room for six. There it opens from the dashboard.,
];
const tool = "flex min-h-11 items-center gap-3 rounded-lg px-3 font-semibold text-stone-300 hover:bg-white/10 hover:text-white";

export function PanelShell({ children, initialTheme, storageMissing }: { children: ReactNode; initialTheme: "light" | "dark"; storageMissing: boolean }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState(initialTheme);
  const toggle = () => { const next = theme === "dark" ? "light" : "dark"; setTheme(next); document.cookie = `nt_theme=${next}; path=/admin; max-age=31536000; samesite=lax`; };
  return (
    <div data-theme={theme} className="min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="flex items-center justify-between bg-ink px-4 py-2 text-white lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:border-r lg:border-white/10 lg:p-4">
        <Link href="/admin/dashboard" className="flex lg:px-2 lg:py-3" aria-label="New Tech admin, dashboard"><Logo inverse /></Link>
        <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-white/10 bg-ink pb-[env(safe-area-inset-bottom)] lg:static lg:mt-5 lg:flex lg:flex-col lg:gap-1 lg:border-0 lg:pb-0">
          {items.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={`${"wideOnly" in item ? "max-lg:hidden " : ""}flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-semibold text-stone-300 hover:text-white aria-[current=page]:text-signal lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:text-base lg:hover:bg-white/10 lg:aria-[current=page]:bg-white/10`}><item.icon className="size-5" aria-hidden="true" />{item.label}</Link>
          ))}
        </nav>
        <div className="flex lg:mt-auto lg:flex-col lg:gap-1">
          <a href="/" target="_blank" className={tool}><ExternalLink className="size-5" aria-hidden="true" /><span className="max-lg:sr-only">View website</span></a>
          <button type="button" onClick={toggle} className={tool}>{theme === "dark" ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}<span className="max-lg:sr-only">{theme === "dark" ? "Light mode" : "Dark mode"}</span></button>
          <Link href="/admin/logs" aria-current={pathname === "/admin/logs" ? "page" : undefined} className={`${tool} max-lg:hidden aria-[current=page]:text-signal lg:aria-[current=page]:bg-white/10`}><ScrollText className="size-5" aria-hidden="true" />Logs</Link>
          <Link href="/admin/password" aria-current={pathname === "/admin/password" ? "page" : undefined} className={`${tool} aria-[current=page]:text-signal lg:aria-[current=page]:bg-white/10`}><KeyRound className="size-5" aria-hidden="true" /><span className="max-lg:sr-only">Change password</span></Link>
          <form action={signOut}><button className={`${tool} w-full`}><LogOut className="size-5" aria-hidden="true" /><span className="max-lg:sr-only">Sign out</span></button></form>
        </div>
      </header>
      <main className="min-w-0 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">
        {storageMissing && <p role="alert" className="mb-6 rounded-lg border-2 border-notice p-4"><strong>Storage is not connected.</strong> Nothing can be saved until a private Blob store is added to this project in Vercel.</p>}
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
