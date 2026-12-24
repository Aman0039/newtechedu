import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { DrawnMark } from "./drawn-mark";

/** The finished test as a marked exam sheet: one circle for each question. */
export function AnswerSheet({ marks }: { marks: boolean[] }) {
  const score = marks.filter(Boolean).length;
  return (
    <div className="mx-auto w-full max-w-md -rotate-1 sm:-rotate-2 rounded-xl bg-card p-5 text-foreground shadow-[0_24px_48px_-20px_rgb(0_0_0/0.7)] sm:p-7">
      <div className="flex items-center justify-between gap-4 border-b-2 border-foreground pb-3">
        <h2 className="text-2xl">Your answer sheet</h2>
        <span aria-hidden="true" className={cn("relative grid h-16 w-24 shrink-0 place-items-center font-display text-2xl font-bold", score === marks.length ? "text-foreground" : "text-primary")}>
          {score}/{marks.length}
          <svg viewBox="0 0 96 64" fill="none" strokeWidth="3" strokeLinecap="round" className={cn("absolute inset-0", score === marks.length ? "stroke-amber-400" : "stroke-chart")}><path className="draw-line" pathLength={1} d="M62 5C30 1 5 12 5 32s22 28 46 27 40-13 40-29S70 7 40 8" /></svg>
        </span>
      </div>
      <ol className="mt-5 grid grid-cols-5 gap-y-4">
        {marks.map((right, at) => (
          <li key={at} className="enter flex flex-col items-center gap-1 font-semibold" style={{ "--at": at } as CSSProperties}>
            <span><span className="sr-only">Question </span>{at + 1}<span className="sr-only">: {right ? "right" : "wrong"}</span></span>
            <span className={cn("grid size-10 place-items-center rounded-full border-2", right ? "border-success bg-success" : "border-destructive bg-red-50")}><DrawnMark right={right} className={cn("size-7 [&>circle]:hidden [&>path]:[animation-delay:calc(var(--at)*60ms+0.25s)]", right && "text-white")} /></span>
          </li>
        ))}
      </ol>
    </div>
  );
}
