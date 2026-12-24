"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import Stack, { type StackHandle } from "@/components/bits/Stack";
import { Button } from "@/components/ui/button";
import type { Question } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { DrawnMark } from "./drawn-mark";

export type DeckQuestion = Pick<Question, "id" | "text" | "options" | "answer" | "explanation"> & { topic: string };

/** Real questions on a stack of cards. Answer the top one, then it flies away and the next one is there. */
export function QuestionDeck({ questions }: { questions: DeckQuestion[] }) {
  const root = useRef<HTMLDivElement>(null);
  const deck = useRef<StackHandle>(null);
  const follow = useRef(false);
  const [top, setTop] = useState(0);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const count = questions.length;
  const answered = picks[top] !== undefined;
  const find = (selector: string) => root.current?.querySelector<HTMLElement>(`[data-top] ${selector}`)?.focus({ preventScroll: true });

  // The chosen option can no longer be pressed, so the focus goes to the next step.
  useEffect(() => { if (answered) find("[data-next]"); }, [answered, top]);
  const change = (now: number) => {
    const gone = (now - 1 + count) % count;
    setTop(now);
    // The card that is flying away keeps its answer. All others are fresh for another round.
    setPicks((all) => (all[gone] === undefined ? {} : { [gone]: all[gone] }));
    if (follow.current) find("[data-question]");
    follow.current = false;
  };

  return (
    <div ref={root} className="mx-auto h-[29rem] max-w-xl pl-1 pr-5 pt-5 sm:h-[28.5rem] sm:pr-10 sm:pt-8">
      <Stack handle={deck} label="Practice questions. The right arrow key brings the next one." layout="fan" visible={3} spread={0.45} depth={0.35} tilt={14} radius={20} threshold={80} onChange={change}
        cards={questions.map((question, at) => {
          const picked = picks[at], done = picked !== undefined, last = at === count - 1;
          return (
            <div key={question.id} className="flex h-full touch-pan-y flex-col overflow-y-auto bg-card p-4 text-foreground sm:p-7">
              <p className="flex justify-between gap-4"><span className="font-semibold text-primary">{question.topic}</span><span className="shrink-0 text-muted-foreground">{at + 1} of {count}</span></p>
              <p data-question tabIndex={-1} className="mt-2 min-h-[4.5rem] font-display text-xl font-bold leading-snug outline-none sm:min-h-[4.25rem] sm:text-2xl">{question.text}</p>
              <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3">
                {question.options.map((option, index) => {
                  const correct = done && index === question.answer, wrong = done && index === picked && !correct;
                  return (
                    <li key={option} className="relative">
                      <button type="button" disabled={done} onClick={() => setPicks((all) => ({ ...all, [at]: index }))} className={cn("flex h-16 w-full items-center rounded-lg border-2 px-3 text-left leading-[1.15] transition-colors [overflow-wrap:anywhere] disabled:pointer-events-none sm:h-14 sm:px-4 sm:text-lg sm:leading-tight", !done && "border-stone-300 hover:border-primary hover:bg-accent", done && !correct && !wrong && "text-muted-foreground", correct && "border-success bg-emerald-50 text-emerald-950", wrong && "border-destructive bg-red-50 text-red-950")}>{option}{(correct || wrong) && <span className="sr-only">, {correct ? "correct" : "your answer"}</span>}</button>
                      {(correct || wrong) && <span className="absolute -right-1.5 -top-2 rounded-full bg-card"><DrawnMark right={correct} /></span>}
                    </li>
                  );
                })}
              </ul>
              <div role="status" className="mt-3 flex-1 pb-3 leading-snug">{done && <p><strong>{picked === question.answer ? "Correct. " : `The answer is ${question.options[question.answer]}. `}</strong>{question.explanation}</p>}</div>
              {!done && <p className="text-muted-foreground">Choose an answer{count > 1 && ", or push the card away to skip it"}.</p>}
              {done && count > 1 && <Button data-next type="button" className="h-12 w-full shrink-0 text-base" onClick={() => { follow.current = true; deck.current?.next(); }}>{last ? "Start again" : "Next question"}{last ? <RotateCcw /> : <ArrowRight />}</Button>}
            </div>
          );
        })} />
    </div>
  );
}
