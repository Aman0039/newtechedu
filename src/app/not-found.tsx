import type { Metadata } from "next";
import Link from "next/link";
import { Route } from "@/components/motion/route";
import { LostPacket } from "@/components/site/lost-packet";
import { brokenLine, LinePoints, LostPage } from "@/components/site/lost-page";
import { onDark } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

/** Off the end of the N, round in a circle, and then nowhere. */
const detour = "M300 430C345 507 430 500 462 420C486 356 440 306 398 330C354 356 376 420 436 408C512 392 520 300 506 214";
const seconds = 3.2;

export default function NotFound() {
  return (
    <LostPage title="This page is not here" actions={<><Button asChild size="lg" className={onDark.primary}><Link href="/">Go to home</Link></Button><Button asChild size="lg" variant="outline" className={onDark.outline}><Link href="/courses">See courses</Link></Button></>} art={
      <Route bold trips={1} seconds={seconds} width={560} height={500} path={brokenLine} travel={`M90 430V70L300 430${detour.slice(8)}`} className="mx-auto block w-full max-w-md lg:max-w-none">
        <LinePoints><path d={detour} stroke="#a8a29e" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 11" className="soft-in" /></LinePoints>
        <LostPacket after={seconds} />
      </Route>
    }>
      <p>The link may be old, or the address may have a typing mistake.</p>
      <p className="mt-3">Our little packet went to look for it, and now it is lost too.</p>
    </LostPage>
  );
}
