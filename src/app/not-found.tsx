import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };
export default function NotFound() {
  return <main className="shell flex min-h-dvh flex-col justify-center py-16"><Link href="/" aria-label="New Tech, home" className="flex"><Logo /></Link><h1 className="mt-10 text-4xl sm:text-6xl">This page is not here</h1><p className="mt-4 max-w-lg text-lg text-muted-foreground">The link may be old, or the address may have a typing mistake.</p><div className="mt-8 flex flex-wrap gap-3"><Button asChild size="lg"><Link href="/">Go to home</Link></Button><Button asChild size="lg" variant="outline"><Link href="/courses">See courses</Link></Button></div></main>;
}
