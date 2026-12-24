"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="shell flex min-h-[70vh] flex-col justify-center py-16"><h1 className="text-4xl sm:text-5xl">This page could not load</h1><p className="mt-4 max-w-lg text-lg text-muted-foreground">Something went wrong on our side. Please try again.</p><Button size="lg" className="mt-8 self-start" onClick={reset}>Try again</Button></main>;
}
