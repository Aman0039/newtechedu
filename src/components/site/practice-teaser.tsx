"use client";

import { useState } from "react";
import type { Question } from "@/lib/schemas";
import { QuestionCard } from "./question-card";

export function PracticeTeaser({ question }: { question: Question }) {
  const [picked, setPicked] = useState<number | null>(null);
  return <QuestionCard question={question} picked={picked} onPick={setPicked} headingLevel="h3" />;
}
