import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { getPublicQuestions } from "@/features/content";
import { topics } from "@/features/topics";

export const metadata: Metadata = { title: "Free computer MCQ practice test", description: "Practise computer basics, MS Office, networking, full forms, Tally and GST questions with answers and explanations. Free, no sign-up.", alternates: { canonical: "/practice" } };

export default async function PracticePage() {
  const list = await Promise.all(topics.map(async (topic) => ({ ...topic, count: (await getPublicQuestions(topic.slug)).length })));
  return (
    <>
      <PageHeader title="Practise for your computer exam"><p>Pick a topic. You see the right answer and a short explanation after every question. It is free and needs no sign-up.</p></PageHeader>
      <ul className="shell divide-y border-y sm:border-x-0">
        {list.filter((topic) => topic.count > 0).map((topic) => (
          <li key={topic.slug}><Link href={`/practice/${topic.slug}`} className="group flex items-center gap-5 py-7">
            <span className="flex-1"><h2 className="text-2xl group-hover:underline group-hover:underline-offset-4 sm:text-3xl">{topic.title}</h2><span className="mt-1 block text-lg text-muted-foreground">{topic.description}</span></span>
            <span className="hidden text-muted-foreground sm:block">{topic.count} questions</span><ArrowRight className="size-6 shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link></li>
        ))}
      </ul>
      <div className="h-24" />
    </>
  );
}
