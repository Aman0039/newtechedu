import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CalendarDate } from "@/components/site/calendar-date";
import { PageHeader } from "@/components/site/page-header";
import { getPublicNotices } from "@/features/content";
import { site } from "@/features/site";
import { JsonLd, provider, trail } from "@/lib/seo";

/** The first words of a notice, ending at a whole word. */
const summary = (body: string) => { const text = body.replace(/\s+/g, " ").trim(); return text.length <= 155 ? text : `${text.slice(0, 154).replace(/\s+\S*$/, "")}…`; };
const find = async (slug: string) => (await getPublicNotices()).find((notice) => notice.slug === slug);
export const generateStaticParams = async () => (await getPublicNotices()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/notices/[slug]">): Promise<Metadata> {
  const notice = await find((await params).slug);
  return notice ? { title: notice.title, description: summary(notice.body), alternates: { canonical: `/notices/${notice.slug}` } } : {};
}

export default async function NoticePage({ params }: PageProps<"/notices/[slug]">) {
  const notice = await find((await params).slug);
  if (!notice) notFound();
  return (
    <article>
      <JsonLd items={[trail(["Notices", "/notices"], [notice.title, `/notices/${notice.slug}`]), { "@type": "Article", headline: notice.title, description: summary(notice.body), datePublished: notice.publishedAt, dateModified: notice.updatedAt, author: provider, publisher: provider, mainEntityOfPage: `${site.url}/notices/${notice.slug}` }]} />
      <PageHeader calm title={notice.title} visual={<CalendarDate large iso={notice.publishedAt} />} />
      {/* On a computer the text starts under the title, and the way back sits under the date. */}
      <div className="shell grid gap-x-10 gap-y-5 pb-24 pt-6 lg:grid-cols-[10rem_1fr] lg:pt-14">
        <Link href="/notices" className="inline-flex min-h-11 items-center gap-2 justify-self-start font-semibold text-primary underline-offset-4 hover:underline lg:self-start"><ArrowLeft className="size-4" aria-hidden="true" />All notices</Link>
        <div className="max-w-[40rem] whitespace-pre-line text-xl leading-relaxed [overflow-wrap:anywhere] lg:pt-1.5">{notice.body}</div>
      </div>
    </article>
  );
}
