import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Quiz } from "@/components/site/quiz";
import { getPublicQuestions } from "@/features/content";
import { getTopic, topics } from "@/features/topics";

export const generateStaticParams = () => topics.map(({ slug }) => ({ topic: slug }));

export async function generateMetadata({ params }: PageProps<"/practice/[topic]">): Promise<Metadata> {
  const topic = getTopic((await params).topic);
  return topic ? { title: `${topic.title} MCQ test with answers`, description: `Free practice questions. ${topic.description}`, alternates: { canonical: `/practice/${topic.slug}` } } : {};
}

export default async function TopicPage({ params }: PageProps<"/practice/[topic]">) {
  const topic = getTopic((await params).topic);
  if (!topic) notFound();
  const questions = await getPublicQuestions(topic.slug);
  if (!questions.length) notFound();
  return <Quiz topic={topic} questions={questions} />;
}
