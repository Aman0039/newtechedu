import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Pin } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { CalendarDate } from "@/components/site/calendar-date";
import { NewMark } from "@/components/site/new-mark";
import { NoticeBoard } from "@/components/site/notice-board";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { getPublicNotices } from "@/features/content";
import { JsonLd, trail } from "@/lib/seo";

export const metadata: Metadata = { title: "Notices", description: "Batch dates, holidays, exam news and announcements from New Tech, Daudnagar.", alternates: { canonical: "/notices" } };

export default async function NoticesPage() {
  const notices = await getPublicNotices();
  // The list starts with pinned notices, so its first one is not always the newest.
  const newest = notices.toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0];
  return (
    <>
      <JsonLd items={[trail(["Notices", "/notices"])]} />
      <PageHeader behind title="Notices" visual={<NoticeBoard notice={newest} />}><p>Batch dates, holidays and exam news from the centre.</p></PageHeader>
      <div className="shell py-12 lg:py-20">{notices.length ? <Reveal className="divide-y">{notices.map((notice) => (
        <article key={notice.id}>
          <Link href={`/notices/${notice.slug}`} className="group flex items-start gap-4 py-7 sm:gap-8 lg:py-9">
            <CalendarDate iso={notice.publishedAt} />
            <div className="min-w-0 flex-1">
              <h2 className="text-[1.375rem] leading-snug [overflow-wrap:anywhere] group-hover:underline group-hover:underline-offset-4 sm:text-3xl">{notice.title}</h2>
              <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2"><NewMark iso={notice.publishedAt} />{notice.pinned && <span className="flex items-center gap-1.5 font-semibold text-muted-foreground"><Pin className="size-4" aria-hidden="true" />Pinned</span>}</span>
              <p className="mt-2 line-clamp-2 max-w-2xl text-lg text-muted-foreground">{notice.body}</p>
            </div>
            <ArrowRight className="size-6 shrink-0 self-center text-primary transition-transform group-hover:translate-x-1 max-sm:hidden" aria-hidden="true" />
          </Link>
        </article>
      ))}</Reveal> : <div className="max-w-xl"><p className="text-xl">New batch dates, holidays and exam news will show here first.</p><Button asChild size="lg" className="mt-6"><Link href="/#enquire">Ask us a question<ArrowRight /></Link></Button></div>}</div>
    </>
  );
}
