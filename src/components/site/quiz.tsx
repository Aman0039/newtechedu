"use client";

import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import RubberSegment from "@/components/bits/RubberSegment";
import { Button } from "@/components/ui/button";
import type { Question } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { AnswerSheet } from "./answer-sheet";
import { onDark, PageHeader } from "./page-header";
import { QuestionCard } from "./question-card";

const Confetti = dynamic(() => import("@/components/motion/confetti").then((module) => module.Confetti), { ssr: false });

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

const back = "inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline";

export function Quiz({ topic, questions, others, art, samples }: { topic: { slug: string; title: string; description: string }; questions: Question[]; others: { slug: string; title: string }[]; art: ReactNode; samples?: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, empty);
  const sizes = [...new Set([10, 20].map((size) => Math.min(size, questions.length)))];
  const [size, setSize] = useState(sizes[0]!);
  const [celebrate, setCelebrate] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const key = `nt-quiz-${topic.slug}`;
  const byId = new Map(questions.map((question) => [question.id, question]));

  const { ids, answers, index } = state;
  const running = ids.length > 0 && index < ids.length;
  const finished = ids.length > 0 && index >= ids.length;
  const question = running ? byId.get(ids[index]!) : undefined;
  const picked = answers[index] ?? null;
  const marks = ids.map((id, at) => answers[at] === byId.get(id)?.answer);
  const score = marks.filter(Boolean).length;

  // Bring back a test after a refresh, unless its questions have changed since. Before the next paint, so the start screen never flashes.
  useLayoutEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? "null") as State | null;
      const known = new Set(questions.map((item) => item.id));
      if (saved?.ids.length && saved.ids.every((id) => known.has(id))) dispatch({ type: "load", state: saved });
    } catch { /* Nothing usable saved. */ }
    delete document.documentElement.dataset.quiz;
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

  const start = (count: number) => { setCelebrate(false); dispatch({ type: "start", ids: shuffled(questions).slice(0, count).map((item) => item.id) }); };
  const goNext = () => {
    dispatch({ type: "next" });
    if (index + 1 < ids.length) return;
    setCelebrate(score === ids.length);
    void fetch("/api/practice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: topic.slug, score, total: ids.length }), keepalive: true }).catch(() => undefined);
  };
  const leave = () => { try { sessionStorage.removeItem(key); } catch { /* Private mode. */ } dispatch({ type: "leave" }); };

  // Every question, and the result, starts in view and is read out.
  useEffect(() => {
    if (!ids.length) return;
    if (panel.current!.getBoundingClientRect().top < 72) panel.current!.scrollIntoView({ block: "start" });
    const title = panel.current!.querySelector<HTMLElement>(finished ? "h1" : "h2")!;
    title.tabIndex = -1;
    (next.current ?? title).focus({ preventScroll: true });
  }, [finished, ids, index]);

  const progress = ids.length ? ((picked === null ? index : index + 1) / ids.length) * 100 : 0;
  const more = others.length > 0 && <section className="mt-14"><h2 className="text-2xl">Try another topic</h2><ul className="mt-5 flex flex-wrap gap-3">{others.map((item) => <li key={item.slug}><Button asChild variant="outline"><Link href={`/practice/${item.slug}`}>{item.title}</Link></Button></li>)}</ul></section>;
  const topLink = <div className="absolute inset-x-0 top-1 z-10 lg:top-5"><div className="shell"><Link href="/practice" className={cn(back, "text-stone-300 hover:text-white")}><ArrowLeft className="size-4" aria-hidden="true" />All topics</Link></div></div>;

  if (running && question) return (
    <div className="shell min-h-[70vh] max-w-3xl pb-24 pt-4 lg:pt-6">
      <Link href="/practice" className={cn(back, "text-primary")}><ArrowLeft className="size-4" aria-hidden="true" />All topics</Link>
      <div ref={panel} className="mt-4">
        <h1 className="sr-only">{topic.title} test</h1>
        <div className="flex justify-between font-semibold"><span>Question {index + 1} of {ids.length}</span><span className="text-muted-foreground">{topic.title}</span></div>
        <div role="progressbar" aria-label="Test progress" aria-valuemin={0} aria-valuemax={ids.length} aria-valuenow={answers.length} className="relative my-6 h-0.5 bg-stone-300">
          <div className="h-full bg-chart transition-[width] duration-500" style={{ width: `${progress}%` }} /><span className="absolute -top-[7px] size-4 -translate-x-1/2 rounded-full border-[3px] border-chart bg-background transition-[left] duration-500" style={{ left: `${progress}%` }} />
        </div>
        <div key={index} className="enter-side"><QuestionCard question={question} picked={picked} onPick={answer} /></div>
        <div className="mt-6 min-h-14">{picked !== null && <Button ref={next} size="lg" onClick={goNext} className="w-full sm:w-auto">{index + 1 === ids.length ? "See my score" : "Next question"}<ArrowRight /></Button>}</div>
      </div>
    </div>
  );

  if (finished) return (
    <div ref={panel} className="relative -scroll-mt-4 lg:-scroll-mt-6 [&_h1]:outline-none">
      {topLink}
      <PageHeader title={`You got ${score} of ${ids.length} right`} visual={<AnswerSheet marks={marks} />}>
        <p>{score === ids.length ? "A perfect score. Try another topic next." : score / ids.length >= 0.6 ? "Good work. Read the ones you missed, then try again." : "Every test helps you remember more. Read the answers below, then try again."}</p>
        <div className="mt-7 flex flex-wrap gap-3"><Button size="lg" className={onDark.primary} onClick={() => start(ids.length)}><RotateCcw />Try again</Button><Button size="lg" variant="outline" className={onDark.outline} onClick={leave}>Change test length</Button><Button asChild size="lg" variant="outline" className={onDark.outline}><Link href="/resources">Get the free study guide</Link></Button></div>
      </PageHeader>
      <div className="shell max-w-3xl pb-24 pt-2">
        {score < ids.length && <section className="mt-12"><h2 className="text-3xl">Questions to review</h2><ol className="mt-4 divide-y border-y">
          {ids.map((id, at) => ({ item: byId.get(id)!, picked: answers[at]!, number: at + 1 })).filter(({ item, picked: chosen }) => chosen !== item.answer).map(({ item, picked: chosen, number }) => (
            <li key={item.id} className="flex gap-4 py-6"><span className="w-7 shrink-0 font-display text-xl font-bold text-muted-foreground">{number}</span><div className="min-w-0"><h3 className="text-xl">{item.text}</h3><p className="mt-3"><span className="font-semibold text-success">Correct answer: {item.options[item.answer]}</span><br /><span className="text-muted-foreground">You chose: {item.options[chosen]}</span></p><p className="mt-2">{item.explanation}</p></div></li>
          ))}</ol></section>}
        {more}
      </div>
      {celebrate && <Confetti />}
    </div>
  );

  return (
    <>
      <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("${key}"))document.documentElement.dataset.quiz=""}catch{}` }} />
      <div className="relative [[data-quiz]_&]:invisible">
        {topLink}
        <PageHeader title={topic.title} visual={art}>
          <p>{topic.description}</p>
          <div className="mt-6 grid max-w-sm gap-3">
            {sizes.length > 1 ? <><p aria-hidden="true" className="font-semibold text-white">How many questions?</p>
              <RubberSegment aria-label="How many questions?" size="lg" radius={14} trackColor="#292524" thumbColor="#fafaf9" textColor="#fafaf9" activeTextColor="#1c1917" value={String(size)} onChange={(value) => setSize(Number(value))} items={sizes.map((item) => ({ value: String(item), label: `${item} questions` }))} /></>
              : <p className="font-semibold text-white">{size === 1 ? "1 question" : `${size} questions`} in this test</p>}
            <Button size="lg" className={cn("h-14 text-lg", onDark.primary)} onClick={() => start(size)}>Start test<ArrowRight /></Button>
          </div>
        </PageHeader>
        <div className="shell pb-24 pt-14">
          <h2 className="text-2xl">How the test works</h2>
          <ul className="mt-4 grid gap-x-12 gap-y-3 text-lg text-muted-foreground lg:grid-cols-3">
            <li>After every question you see the right answer and the reason.</li>
            <li>If the page reloads, your test carries on from the same question.</li>
            <li className="hidden sm:block">On a keyboard, press 1 to 4 to answer and Enter to continue.</li>
          </ul>
          {samples}
          {more}
        </div>
      </div>
    </>
  );
}
