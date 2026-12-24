import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Quiz } from "@/components/site/quiz";
import { TopicArt } from "@/components/site/topic-art";
import { getPublicQuestions } from "@/features/content";
import { getTopic, topics } from "@/features/topics";
import { SampleQuestions } from "@/components/site/sample-questions";
import { JsonLd, trail } from "@/lib/seo";

export const generateStaticParams = () => topics.map(({ slug }) => ({ topic: slug }));

export async function generateMetadata({ params }: PageProps<"/practice/[topic]">): Promise<Metadata> {
  const topic = getTopic((await params).topic);
  if (!topic) return {};
  const count = (await getPublicQuestions(topic.slug)).length;
  return { title: `${topic.title} MCQ test with answers`, description: `Free ${topic.title} MCQ practice: ${count} questions with answers and short explanations. ${topic.description} No sign-up needed.`, alternates: { canonical: `/practice/${topic.slug}` } };
}

export default async function TopicPage({ params }: PageProps<"/practice/[topic]">) {
  const topic = getTopic((await params).topic);
  if (!topic) notFound();
  const questions = await getPublicQuestions(topic.slug);
  if (!questions.length) notFound();
  const others = (await Promise.all(topics.map(async ({ slug, title }) => ({ slug, title, open: slug !== topic.slug && (await getPublicQuestions(slug)).length > 0 })))).filter((item) => item.open);
  return <><JsonLd items={[trail(["Practice", "/practice"], [topic.title, `/practice/${topic.slug}`])]} /><Quiz key={topic.slug} topic={topic} questions={questions} others={others} art={<TopicArt slug={topic.slug} className="mx-auto max-w-xl rounded-2xl" />} samples={<SampleQuestions topic={topic.title} questions={questions.slice(0, 6)} />} /></>;
}
