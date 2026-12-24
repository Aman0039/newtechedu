import { ChevronDown } from "lucide-react";
import type { Question } from "@/lib/schemas";

/** A few questions as ordinary text, so visitors and search engines can read what the test is like before starting it. */
export function SampleQuestions({ topic, questions }: { topic: string; questions: Question[] }) {
  return (
    <section className="mt-14"><h2 className="text-2xl">{topic} questions and answers</h2><p className="mt-2 text-lg text-muted-foreground">A few from the test. Think first, then open the answer.</p>
      <ol className="mt-5 grid gap-4 lg:grid-cols-2">{questions.map((question) => (
        <li key={question.id} className="flex flex-col rounded-2xl border bg-card p-5 sm:p-6">
          <h3 className="text-xl leading-snug">{question.text}</h3>
          <ol className="mt-3 grid gap-x-6 gap-y-1 text-lg text-muted-foreground sm:grid-cols-2">{question.options.map((option, index) => <li key={index} className="flex gap-2 [overflow-wrap:anywhere]"><span className="font-semibold text-foreground">{"ABCD"[index]}.</span>{option}</li>)}</ol>
          <details className="group mt-auto pt-3"><summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">Show the answer<ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" /></summary><p className="mt-1"><strong>{"ABCD"[question.answer]}. {question.options[question.answer]}</strong><span className="block text-muted-foreground">{question.explanation}</span></p></details>
        </li>))}</ol>
    </section>
  );
}
