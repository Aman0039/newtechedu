"use client";

import { CircleCheck, CircleX } from "lucide-react";
import type { Question } from "@/lib/schemas";
import { cn } from "@/lib/utils";

/** One question. Once an answer is picked it shows right and wrong with words and icons, not colour alone. */
export function QuestionCard({ question, picked, onPick, headingLevel: Heading = "h2" }: { question: Question; picked: number | null; onPick: (option: number) => void; headingLevel?: "h2" | "h3" }) {
  const done = picked !== null;
  const right = picked === question.answer;
  return (
    <div>
      <Heading className="text-2xl leading-snug sm:text-3xl">{question.text}</Heading>
      <ol className="mt-6 grid gap-3">
        {question.options.map((option, index) => {
          const correct = done && index === question.answer;
          const wrong = done && index === picked && !correct;
          return (
            <li key={option}>
              <button type="button" disabled={done} onClick={() => onPick(index)} className={cn("flex min-h-14 w-full items-center gap-4 rounded-lg border-2 bg-card px-4 py-3 text-left text-lg transition-colors", !done && "border-border hover:border-primary hover:bg-accent", done && !correct && !wrong && "text-muted-foreground", correct && "border-success bg-emerald-50 text-emerald-950", wrong && "border-destructive bg-red-50 text-red-950")}>
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-base font-semibold text-secondary-foreground">{index + 1}</span>
                <span className="flex-1">{option}</span>
                {correct && <span className="flex items-center gap-1.5 text-base font-semibold text-success"><CircleCheck className="size-5" aria-hidden="true" />Correct</span>}
                {wrong && <span className="flex items-center gap-1.5 text-base font-semibold text-destructive"><CircleX className="size-5" aria-hidden="true" />Your answer</span>}
              </button>
            </li>
          );
        })}
      </ol>
      <div role="status">{done && <p className="mt-5 rounded-lg bg-secondary p-4 text-lg"><strong>{right ? "Correct. " : `The answer is ${question.options[question.answer]}. `}</strong>{question.explanation}</p>}</div>
    </div>
  );
}
