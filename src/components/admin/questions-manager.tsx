"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Field, FieldError, SelectField, selectClass, TextField } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { deleteQuestion, saveQuestion } from "@/features/admin-actions";
import { getTopic, topics, type TopicSlug } from "@/features/topics";
import type { Question } from "@/lib/schemas";
import { AdminHeader, DeleteDialog, Editor, EditorSteps, Empty, Saved, Status, useAdminAction } from "./parts";

type Draft = Omit<Question, "id" | "updatedAt"> & { id?: string; updatedAt?: string };
const PAGE = 20;

export function QuestionsManager({ questions }: { questions: Question[] }) {
  const action = useAdminAction();
  const [topic, setTopic] = useState<TopicSlug>(topics[0].slug);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [deleting, setDeleting] = useState<Question | null>(null);
  const needle = query.trim().toLowerCase();
  const found = questions.filter((item) => item.topic === topic && (status === "all" || item.status === status) && (!needle || `${item.text} ${item.options.join(" ")}`.toLowerCase().includes(needle)));
  const pages = Math.max(1, Math.ceil(found.length / PAGE));
  const at = Math.min(page, pages - 1);
  const open = (question: Draft) => { action.reset(); setDraft(structuredClone(question)); setDirty(false); };
  const set = (change: Partial<Draft>) => { setDraft({ ...draft!, ...change }); setDirty(true); };
  const save = (next: Draft["status"]) => action.run(() => saveQuestion({ ...draft!, status: next }), next === "published" ? "Question published. Students can practise it now." : "Draft saved. Students cannot see it.", () => setDraft(null));
  return (
    <>
      <AdminHeader title="Questions"><Button onClick={() => open({ topic, text: "", options: ["", "", "", ""], answer: 0, explanation: "", level: "easy", status: "draft" })}><Plus />New question</Button></AdminHeader>
      <Saved message={action.message} error={draft ? "" : action.error} />
      <div className="mb-4 grid gap-3 sm:grid-cols-[14rem_1fr_11rem]"><select aria-label="Topic" className={selectClass} value={topic} onChange={(event) => { setTopic(event.target.value as TopicSlug); setPage(0); }}>{topics.map((item) => <option key={item.slug} value={item.slug}>{item.title}</option>)}</select><Input type="search" aria-label="Search questions" placeholder="Search questions" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} /><select aria-label="Status" className={selectClass} value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }}><option value="all">Any status</option><option value="published">Published</option><option value="draft">Drafts</option></select></div>
      <p role="status" className="mb-3 text-muted-foreground">{found.length} {found.length === 1 ? "question" : "questions"} in {getTopic(topic)!.title}</p>
      {!found.length ? <Empty title="No questions here">Add a new question, or change the topic, search or status.</Empty> : <ul className="divide-y overflow-hidden rounded-xl border bg-card">{found.slice(at * PAGE, (at + 1) * PAGE).map((item) => <li key={item.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 sm:p-5"><div className="min-w-0 flex-1 basis-64"><h2 className="font-sans text-lg font-semibold leading-snug">{item.text}</h2><p className="mt-0.5 text-muted-foreground">Answer: {item.options[item.answer]}</p><p className="mt-1 flex gap-5 text-sm"><Status published={item.status === "published"} /><span className="text-muted-foreground">{item.level === "easy" ? "Easy" : "Medium"}</span></p></div><div className="flex gap-1"><Button variant="ghost" onClick={() => open(item)} aria-label={`Edit question: ${item.text}`}><Pencil />Edit</Button><Button variant="ghost" size="icon" onClick={() => setDeleting(item)} aria-label={`Delete question: ${item.text}`}><Trash2 /></Button></div></li>)}</ul>}
      {pages > 1 && <nav aria-label="Pages" className="mt-5 flex items-center justify-between"><Button variant="outline" disabled={at === 0} onClick={() => setPage(at - 1)}>Previous</Button><span>Page {at + 1} of {pages}</span><Button variant="outline" disabled={at === pages - 1} onClick={() => setPage(at + 1)}>Next</Button></nav>}
      <Editor open={!!draft} title={draft?.id ? "Edit question" : "New question"} description="Write four different options and mark the correct one." dirty={dirty} pending={action.pending} onClose={() => { setDraft(null); action.reset(); }}>
        {draft && <EditorSteps action={action} status={draft.status} saved={!!draft.id} onSave={save} steps={[
          { name: "Question", fields: ["topic", "level", "text"], body: <>
            <div className="grid gap-5 sm:grid-cols-2"><SelectField id="question-topic" name="topic" label="Topic" value={draft.topic} disabled={!!draft.id} hint={draft.id ? "The topic is fixed after the first save." : undefined} onChange={(event) => set({ topic: event.target.value as TopicSlug })}>{topics.map((item) => <option key={item.slug} value={item.slug}>{item.title}</option>)}</SelectField><SelectField id="question-level" name="level" label="Level" value={draft.level} onChange={(event) => set({ level: event.target.value as Draft["level"] })}><option value="easy">Easy</option><option value="medium">Medium</option></SelectField></div>
            <Field id="question-text" label="Question" error={action.errors.text}>{(aria) => <Textarea {...aria} rows={2} maxLength={400} value={draft.text} onChange={(event) => set({ text: event.target.value })} />}</Field>
          </> },
          { name: "Answers", fields: ["options", "answer"], body: <fieldset><legend className="mb-1.5 font-semibold">Options (select the correct one)</legend><div className="grid gap-2.5">{draft.options.map((option, index) => <div key={index} className="flex items-center gap-3"><input type="radio" name="answer" aria-label={`Option ${index + 1} is correct`} className="size-5 shrink-0 accent-primary" checked={draft.answer === index} onChange={() => set({ answer: index })} /><Input aria-label={`Option ${index + 1}`} maxLength={160} value={option} onChange={(event) => set({ options: draft.options.with(index, event.target.value) })} /></div>)}</div>{action.errors.options && <FieldError>{action.errors.options}</FieldError>}</fieldset> },
          { name: "Explanation", fields: ["explanation"], body: <TextField id="question-explanation" label="Explanation" hint="One or two simple sentences. Students see it after answering." maxLength={500} value={draft.explanation} onChange={(event) => set({ explanation: event.target.value })} error={action.errors.explanation} /> },
        ]} />}
      </Editor>
      <DeleteDialog name={deleting?.text ?? null} pending={action.pending} onCancel={() => setDeleting(null)} onDelete={() => action.run(() => deleteQuestion(deleting!.topic, deleting!.id), "Question deleted", () => setDeleting(null))} />
    </>
  );
}
