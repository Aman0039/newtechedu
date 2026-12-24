import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublicNotices } from "@/features/content";
import { formatDate } from "@/lib/utils";

const find = async (slug: string) => (await getPublicNotices()).find((notice) => notice.slug === slug);
export const generateStaticParams = async () => (await getPublicNotices()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/notices/[slug]">): Promise<Metadata> {
  const notice = await find((await params).slug);
  return notice ? { title: notice.title, description: notice.body.slice(0, 155), alternates: { canonical: `/notices/${notice.slug}` } } : {};
}

export default async function NoticePage({ params }: PageProps<"/notices/[slug]">) {
  const notice = await find((await params).slug);
  if (!notice) notFound();
  return (
    <article className="shell max-w-3xl pb-24 pt-10 lg:pt-14">
      <Link href="/notices" className="inline-flex items-center gap-2 py-2 font-semibold text-primary underline-offset-4 hover:underline"><ArrowLeft className="size-4" aria-hidden="true" />All notices</Link>
      <h1 className="mt-6 text-4xl sm:text-5xl">{notice.title}</h1><p className="mt-4 text-muted-foreground"><time dateTime={notice.publishedAt}>{formatDate(notice.publishedAt)}</time></p>
      <div className="mt-8 whitespace-pre-line text-lg leading-relaxed">{notice.body}</div>
    </article>
  );
}
