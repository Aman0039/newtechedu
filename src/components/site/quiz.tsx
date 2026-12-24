"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { gsap, MOTION_OK, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import type { Question } from "@/lib/schemas";
import { QuestionCard } from "./question-card";

interface State { ids: string[]; answers: number[]; index: number }
type Action = { type: "start"; ids: string[] } | { type: "answer"; option: number } | { type: "next" } | { type: "load"; state: State } | { type: "leave" };
const empty: State = { ids: [], answers: [], index: 0 };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "start": return { ids: action.ids, answers: [], index: 0 };
    case "answer": return state.answers.length === state.index ? { ...state, answers: [...state.answers, action.option] } : state;
    case "next": return state.answers.length > state.index ? { ...state, index: state.index + 1 } : state;
    case "load": return action.state;
    case "leave": return empty;
  }
}

function shuffled<T>(items: T[]) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j]!, list[i]!]; }
  return list;
}

export function Quiz({ topic, questions }: { topic: { slug: string; title: string; description: string }; questions: Question[] }) {
  const [state, dispatch] = useReducer(reducer, empty);
  const panel = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const key = `nt-quiz-${topic.slug}`;
  const byId = new Map(questions.map((question) => [question.id, question]));

  const { ids, answers, index } = state;
  const running = ids.length > 0 && index < ids.length;
  const finished = ids.length > 0 && index >= ids.length;
  const question = running ? byId.get(ids[index]!) : undefined;
  const picked = answers[index] ?? null;
  const score = ids.filter((id, at) => answers[at] === byId.get(id)?.answer).length;

  // Bring back an unfinished test after a refresh, unless its questions have changed since.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? "null") as State | null;
      const known = new Set(questions.map((item) => item.id));
      if (saved?.ids.length && saved.ids.every((id) => known.has(id))) dispatch({ type: "load", state: saved });
    } catch { /* Nothing usable saved. */ }
  }, [key, questions]);
  useEffect(() => {
    try { if (ids.length) sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* Private mode. */ }
  }, [ids.length, key, state]);

  const answer = useCallback((option: number) => dispatch({ type: "answer", option }), []);
  useEffect(() => {
    if (!running || picked !== null) return;
    const onKey = (event: KeyboardEvent) => { if (/^[1-4]$/.test(event.key) && !event.ctrlKey && !event.altKey && !event.metaKey) answer(Number(event.key) - 1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer, picked, running]);
  useEffect(() => { if (picked !== null) next.current?.focus({ preventScroll: true }); }, [picked]);

  const start = (count: number) => dispatch({ type: "start", ids: shuffled(questions).slice(0, count).map((item) => item.id) });
  const goNext = () => {
    dispatch({ type: "next" });
    if (index + 1 === ids.length) void fetch("/api/practice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: topic.slug, score, total: ids.length }), keepalive: true }).catch(() => undefined);
  };
  const leave = () => { try { sessionStorage.removeItem(key); } catch { /* Private mode. */ } dispatch({ type: "leave" }); };

  useEffect(() => { if (finished) heading.current?.focus(); }, [finished]);
  useGSAP(() => {
    if (!ids.length) return;
    if (panel.current!.getBoundingClientRect().top < 0) panel.current!.parentElement!.scrollIntoView({ block: "start" });
    gsap.matchMedia().add(MOTION_OK, () => { gsap.from(panel.current, { x: 36, opacity: 0, duration: 0.35, ease: "power2.out", clearProps: "opacity,transform" }); });
  }, { dependencies: [index, ids] });

  const sizes = [...new Set([10, 20].map((size) => Math.min(size, questions.length)))];
  const progress = ids.length ? ((picked === null ? index : index + 1) / ids.length) * 100 : 0;

  return (
    <div className="shell min-h-[70vh] max-w-3xl pb-24 pt-10 lg:pt-14">
      <Link href="/practice" className="inline-flex items-center gap-2 py-2 font-semibold text-primary underline-offset-4 hover:underline"><ArrowLeft className="size-4" aria-hidden="true" />All topics</Link>
      {!ids.length && (
        <div className="mt-6"><h1 className="text-4xl sm:text-5xl">{topic.title}</h1><p className="mt-4 text-lg text-muted-foreground">{topic.description}</p>
          <p className="mt-10 font-display text-xl font-bold">How many questions?</p>
          <div className="mt-4 flex flex-wrap gap-3">{sizes.map((size, at) => <Button key={size} size="lg" variant={at === 0 ? "default" : "outline"} onClick={() => start(size)}>{size} questions</Button>)}</div>
          <p className="mt-6 hidden text-muted-foreground sm:block">On a keyboard, press 1 to 4 to answer and Enter to continue.</p>
        </div>
      )}
      {running && question && (
        <div className="mt-4">
          <h1 className="sr-only">{topic.title} test</h1>
          <div className="flex justify-between font-semibold"><span>Question {index + 1} of {ids.length}</span><span className="text-muted-foreground">{topic.title}</span></div>
          <div role="progressbar" aria-label="Test progress" aria-valuemin={0} aria-valuemax={ids.length} aria-valuenow={answers.length} className="relative my-6 h-0.5 bg-stone-300">
            <div className="h-full bg-chart transition-[width] duration-500" style={{ width: `${progress}%` }} /><span className="absolute -top-[7px] size-4 -translate-x-1/2 rounded-full border-[3px] border-chart bg-background transition-[left] duration-500" style={{ left: `${progress}%` }} />
          </div>
          <div ref={panel}><QuestionCard question={question} picked={picked} onPick={answer} /></div>
          <div className="mt-6 min-h-14">{picked !== null && <Button ref={next} size="lg" onClick={goNext} className="w-full sm:w-auto">{index + 1 === ids.length ? "See my score" : "Next question"}<ArrowRight /></Button>}</div>
        </div>
      )}
      {finished && (
        <div ref={panel} className="mt-6">
          <h1 ref={heading} tabIndex={-1} className="text-4xl outline-none sm:text-5xl">You got {score} of {ids.length} right</h1>
          <p className="mt-4 text-lg text-muted-foreground">{score === ids.length ? "A perfect score. Try another topic next." : score / ids.length >= 0.6 ? "Good work. Read the ones you missed, then try again." : "Every test helps you remember more. Read the answers below, then try again."}</p>
          <div className="mt-7 flex flex-wrap gap-3"><Button size="lg" onClick={() => start(ids.length)}><RotateCcw />Try again</Button><Button size="lg" variant="outline" onClick={leave}>Change test length</Button><Button asChild size="lg" variant="outline"><Link href="/resources">Get the free study guide</Link></Button></div>
          {score < ids.length && <section className="mt-12"><h2 className="text-2xl">Questions to review</h2><ol className="mt-4 divide-y border-y">
            {ids.map((id, at) => ({ item: byId.get(id)!, picked: answers[at]! })).filter(({ item, picked: chosen }) => chosen !== item.answer).map(({ item, picked: chosen }) => (
              <li key={item.id} className="py-5"><h3 className="text-lg">{item.text}</h3><p className="mt-2"><span className="font-semibold text-success">Correct answer: {item.options[item.answer]}</span><br /><span className="text-muted-foreground">You chose: {item.options[chosen]}</span></p><p className="mt-2">{item.explanation}</p></li>
            ))}</ol></section>}
        </div>
      )}
    </div>
  );
}
