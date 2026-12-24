import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { onDark, PageHeader } from "@/components/site/page-header";
import { QuestionDeck } from "@/components/site/question-deck";
import { TopicArt } from "@/components/site/topic-art";
import { Button } from "@/components/ui/button";
import { getPublicQuestions } from "@/features/content";
import { topics } from "@/features/topics";
import type { Question } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { JsonLd, trail } from "@/lib/seo";

export const metadata: Metadata = { title: "Free computer MCQ practice test", description: "Practise computer basics, MS Office, networking, full forms, Tally and GST questions with answers and explanations. Free, no sign-up.", alternates: { canonical: "/practice" } };

/** The cards at the top have a fixed height, so a long question (the admin can write one) stays in its topic's test. */
const fitsCard = ({ text, options, explanation }: Question) => text.length <= 62 && explanation.length <= 90 && options.every((option) => option.length <= 22);

export default async function PracticePage() {
  const all = await Promise.all(topics.map(async (topic) => ({ ...topic, questions: await getPublicQuestions(topic.slug) })));
  const list = all.filter((topic) => topic.questions.length > 0);
  const deck = [0, 1, 2].flatMap((turn) => list.flatMap((topic) => topic.questions.filter(fitsCard).slice(turn, turn + 1).map(({ id, text, options, answer, explanation }) => ({ id, text, options, answer, explanation, topic: topic.title })))).slice(0, 6);
  return (
    <>
      <JsonLd items={[trail(["Practice", "/practice"])]} />
      <PageHeader title="Practise for your computer exam" visual={deck.length ? <QuestionDeck questions={deck} /> : <TopicArt slug="full-forms" className="rounded-2xl" />}>
        <p>Every answer comes with a short reason. It is free and needs no sign-up.</p>
        <Button asChild size="lg" className={cn("mt-6 w-full sm:w-auto", onDark.primary)}><a href="#topics">Choose a topic<ArrowDown /></a></Button>
      </PageHeader>
      <ul id="topics" className="shell section grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
        {list.map((topic, at) => (
          <li key={topic.slug} className={cn("group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-colors hover:border-primary", at < 2 ? "lg:col-span-3" : "lg:col-span-2")}>
            <TopicArt slug={topic.slug} className="[&>svg]:transition-transform [&>svg]:duration-500 motion-safe:group-hover:[&>svg]:scale-[1.03]" />
            <div className="flex flex-1 flex-col p-6">
              <h2 className={cn("text-2xl", at < 2 && "lg:text-3xl")}><Link href={`/practice/${topic.slug}`} className="underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-ring group-hover:underline">{topic.title}</Link></h2>
              <p className="mt-2 text-lg text-muted-foreground">{topic.description}</p>
              <p className="mt-auto flex items-center justify-between pt-5 font-semibold text-primary">{topic.questions.length} {topic.questions.length === 1 ? "question" : "questions"}<ArrowRight className="size-6 transition-transform group-hover:translate-x-1" aria-hidden="true" /></p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
