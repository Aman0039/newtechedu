import type { Metadata } from "next";
import Link from "next/link";
import { Pin } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { getPublicNotices } from "@/features/content";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Notices", description: "Batch dates, holidays, exam news and announcements from New Tech, Daudnagar.", alternates: { canonical: "/notices" } };

export default async function NoticesPage() {
  const notices = await getPublicNotices();
  return (
    <>
      <PageHeader title="Notices"><p>Batch dates, holidays and exam news from the centre.</p></PageHeader>
      <div className="shell pb-24">{notices.length ? <ul className="max-w-3xl divide-y border-y">{notices.map((notice) => (
        <li key={notice.id}><Link href={`/notices/${notice.slug}`} className="group block py-7"><span className="flex flex-wrap items-center gap-x-4 text-muted-foreground"><time dateTime={notice.publishedAt}>{formatDate(notice.publishedAt)}</time>{notice.pinned && <span className="flex items-center gap-1.5 font-semibold text-notice"><Pin className="size-4" aria-hidden="true" />Pinned</span>}</span><h2 className="mt-1 text-2xl group-hover:underline group-hover:underline-offset-4">{notice.title}</h2><p className="mt-2 line-clamp-2 text-lg text-muted-foreground">{notice.body}</p></Link></li>
      ))}</ul> : <p className="text-lg text-muted-foreground">There are no notices right now.</p>}</div>
    </>
  );
}
