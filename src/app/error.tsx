"use client";

import { useEffect } from "react";
import Link from "next/link";
import { brokenLine, LinePoints, LostPage } from "@/components/site/lost-page";
import { onDark } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { reportProblem } from "@/lib/report-problem";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => { if (!error.digest) reportProblem("website", `A page could not load: ${error.message}`); }, [error]); // With a digest, the server has logged it already.
  return (
    <LostPage title="This page could not load" actions={<><Button size="lg" className={onDark.primary} onClick={() => retry()}>Try again</Button><Button asChild size="lg" variant="outline" className={onDark.outline}><Link href="/">Go to home</Link></Button></>} art={
      <svg viewBox="0 0 390 500" fill="none" aria-hidden="true" className="mx-auto block w-full max-w-64 lg:max-w-sm">
        <path d={brokenLine} pathLength={1} className="draw-line" stroke="#0e4a5c" strokeWidth="50" strokeLinejoin="round" /><path d={brokenLine} pathLength={1} className="draw-line" stroke="#22d3ee" strokeWidth="24" strokeLinejoin="round" />
        {/* The packet waits at the break until someone tries again. */}
        <LinePoints><rect x="291" y="291" width="18" height="18" rx="4" fill="#fbbf24" className="soft-in" /></LinePoints>
      </svg>
    }>
      <p>Something went wrong on our side. Please try again.</p>
    </LostPage>
  );
}
