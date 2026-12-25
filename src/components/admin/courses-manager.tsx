"use client";

import { useOptimistic, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Check, ExternalLink, Eye, EyeOff, House, ImageUp, Pencil, Plus, Trash2 } from "lucide-react";
import { CourseFee } from "@/components/site/course-fee";
import { Field, FieldError, SelectField, TextField } from "@/components/site/field";
import { LazyDrawing } from "@/components/site/lazy-drawing";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { deleteCourse, moveCourse, saveCourse, showPrices } from "@/features/admin-actions";
import { drawings, drawingSlugs, goalNames, homeCourses, priceShown, readTopics, rupees, writeTopics, type CourseBook } from "@/features/courses";
import { topics } from "@/features/topics";
import { COURSE_PHOTO } from "@/lib/constants";
import type { ActionResult, Course } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { AdminHeader, DeleteDialog, Editor, EditorSteps, Saved, Status, Switch, useAdminAction } from "./parts";
import { Cropper, readPhoto, uploadPhoto } from "./photo-cropper";

/** The words of a course while they are being typed. Numbers and lists are read when it is saved. */
type Draft = Omit<Course, "id" | "slug" | "updatedAt" | "price" | "offerPrice" | "topics" | "duration"> & { id?: string; updatedAt?: string; price: string; offerPrice: string; topics: string; length: string; unit: string };
const units = ["days", "weeks", "months", "years"];
const blank: Draft = { name: "", long: "", short: "", badge: "", length: "", unit: "months", description: "", suits: "", career: "", topics: "", goals: [], practice: "", art: "ccc", photo: "", price: "", offerPrice: "", priceNote: "", showPrice: true, home: false, status: "draft" };
const draftOf = ({ duration, price, offerPrice, topics: list, ...course }: Course): Draft => {
  const [length, unit] = duration.split(" ");
  return { ...course, length: length!, unit: unit!.replace(/s?$/, "s"), topics: writeTopics(list), price: price === null ? "" : String(price), offerPrice: offerPrice === null ? "" : String(offerPrice) };
};
/** "6,000" and "₹ 6000" are both 6000. */
const amount = (text: string) => { const plain = text.replace(/[₹,\s]/g, ""); return plain ? Number(plain) : null; };
const PICTURE = "aspect-[380/214] overflow-hidden rounded-md";

function PictureStep({ draft, photo, image, error, set, setPhoto, setImage }: { draft: Draft; photo: { url: string } | null; /** The photo being placed. */ image: HTMLImageElement | null; error?: string; set: (change: Partial<Draft>) => void; setPhoto: (photo: { blob: Blob; url: string } | null) => void; setImage: (image: HTMLImageElement | null) => void }) {
  const picker = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  const own = photo?.url ?? draft.photo;
  if (image) return <div className="grid gap-4"><p className="text-center text-muted-foreground">Drag the photo to choose the part visitors see.</p><Cropper image={image} size={COURSE_PHOTO} view={{ width: 240, height: 135 }} onCancel={() => setImage(null)} onDone={(blob) => { setPhoto({ blob, url: URL.createObjectURL(blob) }); setImage(null); }} /></div>;
  const card = "relative cursor-pointer rounded-lg border border-input p-1.5 transition-colors hover:border-primary has-checked:border-primary has-checked:ring-2 has-checked:ring-primary has-focus-visible:ring-[3px] has-focus-visible:ring-ring";
  const tick = <Check aria-hidden="true" strokeWidth={4} className="absolute right-2.5 top-2.5 hidden size-5 rounded-full bg-primary p-1 text-primary-foreground peer-checked:block" />;
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">Picture</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
        {own && <label className={card}><input type="radio" name="art" checked readOnly aria-label="Your own photo" className="peer absolute inset-0 size-full cursor-pointer opacity-0" /><div className={cn(PICTURE, "relative")}><Image src={own} alt="" fill sizes="200px" unoptimized className="object-cover" /></div><span className="mt-1 block truncate text-center text-sm">Your photo</span>{tick}</label>}
        {drawingSlugs.map((slug) => <label key={slug} className={card}><input type="radio" name="art" aria-label={`Drawing for ${drawings[slug]}`} checked={!own && draft.art === slug} onChange={() => { setPhoto(null); set({ art: slug, photo: "" }); }} className="peer absolute inset-0 size-full cursor-pointer opacity-0" /><div className={PICTURE}><LazyDrawing slug={slug} /></div><span className="mt-1 block truncate text-center text-sm">{drawings[slug]}</span>{tick}</label>)}
      </div>
      <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Photo file" onChange={(event) => { readPhoto(event.target.files?.[0], setImage, setProblem); event.target.value = ""; }} />
      <Button type="button" variant="outline" className="mt-4" onClick={() => picker.current?.click()}><ImageUp />{own ? "Choose another photo" : "Use your own photo"}</Button>
      {(problem || error) && <FieldError>{problem || error}</FieldError>}
    </fieldset>
  );
}

export function CoursesManager({ book }: { book: CourseBook }) {
  const action = useAdminAction();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [dirty, setDirty] = useState(false);
  const [deleting, setDeleting] = useState<Course | null>(null);
  const [pricesOn, setPricesOn] = useOptimistic(book.showPrices); // The switch moves at once, and goes back if it could not be saved.
  const edit = (next: Draft) => { if (action.pending) return; action.reset(); setPhoto(null); setImage(null); setDraft(next); setDirty(false); };
  const set = (change: Partial<Draft>) => { setDraft({ ...draft!, ...change }); setDirty(true); };
  const save = (status: Draft["status"]) => action.run(async (): Promise<ActionResult<unknown>> => {
    const { length, unit, ...rest } = draft!;
    let path = rest.photo;
    if (photo) {
      const sent = await uploadPhoto(photo.blob, "course");
      if ("error" in sent) return sent;
      path = sent.photo; // If the course is refused, the server removes this photo. The one here is kept for the next try.
    }
    const count = length.trim();
    return saveCourse({ ...rest, photo: path, status, duration: `${count} ${count === "1" ? unit.slice(0, -1) : unit}`, topics: readTopics(rest.topics), price: amount(rest.price), offerPrice: amount(rest.offerPrice) });
  }, status === "published" ? "Course saved. It is live on the website." : "Draft saved. Visitors cannot see it.", () => setDraft(null));
  const { errors } = action;
  const price = amount(draft?.price ?? ""), offer = amount(draft?.offerPrice ?? "");
  const live = book.courses.filter((course) => course.status === "published"), atHome = new Set(homeCourses(live));
  const priced = book.courses.filter((course) => course.price !== null).length;
  const small = "text-muted-foreground hover:text-foreground";
  /** A button that waits without losing the keyboard focus, as a disabled one would. */
  const press = (work: () => void, off = false) => ({ "aria-disabled": action.pending || off || undefined, onClick: () => { if (!action.pending && !off) work(); } });
  const waits = "aria-disabled:cursor-default aria-disabled:opacity-50";
  return (
    <>
      <AdminHeader title="Courses"><Button className={waits} {...press(() => edit(blank))}><Plus />New course</Button></AdminHeader>
      <Saved message={action.message} error={draft || deleting ? "" : action.error} />
      <section aria-label="Prices" className="mb-6 rounded-xl border bg-card p-5">
        <Switch label="Show prices on the website" checked={pricesOn} busy={action.pending} onChange={(on) => action.run(() => { setPricesOn(on); return showPrices(on); }, on ? "Prices are shown on the website." : "All prices are hidden.")}
          hint={!pricesOn ? "All prices are hidden from visitors now." : priced === 0 ? "No course has a price yet. Choose Edit on a course to add one." : "Each course also has its own switch, so you can hide just one price."} />
      </section>
      <ul className="divide-y overflow-hidden rounded-xl border bg-card">{book.courses.map((course, index) => {
        const shown = priceShown(book, course);
        return (
          <li key={course.id} className="grid gap-x-5 gap-y-3 p-4 sm:grid-cols-[8.5rem_1fr] sm:p-5 xl:grid-cols-[8.5rem_1fr_auto] xl:items-center">
            <div className="max-sm:hidden">{course.photo ? <div className={cn(PICTURE, "relative")}><Image src={course.photo} alt="" fill sizes="136px" className="object-cover" /></div> : <LazyDrawing slug={course.art} className={PICTURE} />}</div>
            <div className="min-w-0">
              <h2 className="text-lg [overflow-wrap:anywhere]">{course.name}<span className="font-sans font-normal text-muted-foreground">, {course.duration}</span></h2>
              <p className="line-clamp-1 text-muted-foreground">{course.description}</p>
              <p className="mt-1 flex flex-wrap gap-x-5 gap-y-0.5 text-sm"><Status published={course.status === "published"} />
                {course.price === null ? <span className="text-muted-foreground">No price</span> : <span className="flex items-center gap-1.5 font-semibold">{course.offerPrice !== null && <s className="font-normal text-muted-foreground decoration-red-600 decoration-2 dark:decoration-red-400"><span className="sr-only">Original price </span>{rupees(course.price)}</s>}{rupees(course.offerPrice ?? course.price)}{!shown && <span className="flex items-center gap-1 font-normal text-muted-foreground"><EyeOff className="size-4" aria-hidden="true" />{course.showPrice ? "hidden by the main switch" : "hidden"}</span>}</span>}
                {atHome.has(course) && <span className="flex items-center gap-1.5 text-muted-foreground"><House className="size-4" aria-hidden="true" />On the home page</span>}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1 sm:col-start-2 xl:col-start-3">
              {course.price !== null && <Button variant="outline" className={waits} aria-label={`${course.showPrice ? "Hide" : "Show"} price of ${course.name}`} {...press(() => action.run(() => showPrices(!course.showPrice, course.id), course.showPrice ? `The price of ${course.name} is hidden.` : book.showPrices ? `The price of ${course.name} is shown.` : `The price of ${course.name} will show when the main switch is on.`))}>{course.showPrice ? <EyeOff /> : <Eye />}{course.showPrice ? "Hide price" : "Show price"}</Button>}
              <Button variant="ghost" size="icon" className={cn(small, waits)} aria-label={`Move ${course.name} up`} {...press(() => action.run(() => moveCourse(course.id, -1), `${course.name} moved up.`), index === 0)}><ArrowUp /></Button>
              <Button variant="ghost" size="icon" className={cn(small, waits)} aria-label={`Move ${course.name} down`} {...press(() => action.run(() => moveCourse(course.id, 1), `${course.name} moved down.`), index === book.courses.length - 1)}><ArrowDown /></Button>
              {course.status === "published" && <Button asChild variant="ghost" size="icon" className={small}><a href={`/courses/${course.slug}`} target="_blank" aria-label={`See ${course.name} on the website`}><ExternalLink /></a></Button>}
              <Button variant="ghost" className={waits} aria-label={`Edit ${course.name}`} {...press(() => edit(draftOf(course)))}><Pencil />Edit</Button>
              <Button variant="ghost" size="icon" className={cn("text-muted-foreground hover:text-destructive", waits)} aria-label={`Delete ${course.name}`} {...press(() => { action.reset(); setDeleting(course); })}><Trash2 /></Button>
            </div>
          </li>
        );
      })}</ul>
      <p className="mt-4 text-muted-foreground">Visitors see the courses in this order. Use the arrows to change it.</p>

      <Editor open={!!draft} title={draft?.id ? "Edit course" : "New course"} description="Everything here can be changed again later." dirty={dirty} pending={action.pending} onClose={() => { setDraft(null); action.reset(); }}>
        {draft && <EditorSteps action={action} busy={!!image} status={draft.status} saved={!!draft.id} onSave={save} steps={[
          { name: "Course", fields: ["name", "duration", "long", "short", "badge"], body: <>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField id="course-name" label="Name" hint="A short name, such as DCA." maxLength={30} value={draft.name} onChange={(event) => set({ name: event.target.value })} error={errors.name} />
              <div className="grid grid-cols-[1fr_1.4fr] items-start gap-3"><TextField id="course-length" label="Length" inputMode="numeric" maxLength={3} value={draft.length} onChange={(event) => set({ length: event.target.value })} error={errors.duration} /><SelectField id="course-unit" label="Unit" value={draft.unit} onChange={(event) => set({ unit: event.target.value })}>{units.map((unit) => <option key={unit} value={unit}>{unit[0]!.toUpperCase() + unit.slice(1)}</option>)}</SelectField></div>
            </div>
            <TextField id="course-long" label="Full name (optional)" maxLength={60} value={draft.long} onChange={(event) => set({ long: event.target.value })} error={errors.long} />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField id="course-short" label="A few words about it" hint="For the small cards in forms." maxLength={30} value={draft.short} onChange={(event) => set({ short: event.target.value })} error={errors.short} />
              <TextField id="course-badge" label="Label (optional)" hint="Such as Popular or New." maxLength={14} value={draft.badge} onChange={(event) => set({ badge: event.target.value })} error={errors.badge} />
            </div>
          </> },
          { name: "Details", fields: ["description", "suits", "career"], body: <>
            <Field id="course-description" label="Description" error={errors.description}>{(aria) => <Textarea {...aria} rows={2} maxLength={200} value={draft.description} onChange={(event) => set({ description: event.target.value })} />}</Field>
            <Field id="course-suits" label="Choose this course if" hint="Such as: You are starting out and want the everyday office programs." error={errors.suits}>{(aria) => <Textarea {...aria} rows={2} maxLength={200} value={draft.suits} onChange={(event) => set({ suits: event.target.value })} />}</Field>
            <Field id="course-career" label="Where it can lead" error={errors.career}>{(aria) => <Textarea {...aria} rows={3} maxLength={300} value={draft.career} onChange={(event) => set({ career: event.target.value })} />}</Field>
          </> },
          { name: "Topics", fields: ["topics", "goals", "practice"], body: <>
            <Field id="course-topics" label="Topics" hint="One on each line. You can add an explanation after a colon, such as MS Word: For letters and reports." error={errors.topics}>{(aria) => <Textarea {...aria} rows={5} className="max-h-60 sm:max-h-36" value={draft.topics} onChange={(event) => set({ topics: event.target.value })} />}</Field>
            <fieldset><legend className="mb-2 font-semibold">It fits visitors who want to</legend><div className="flex flex-wrap gap-x-5 gap-y-1.5">{goalNames.map((goal) => <label key={goal} className="flex items-center gap-2"><input type="checkbox" className="size-5 accent-primary" checked={draft.goals.includes(goal)} onChange={(event) => set({ goals: goalNames.filter((name) => (name === goal ? event.target.checked : draft.goals.includes(name))) })} />{goal}</label>)}</div></fieldset>
            <SelectField id="course-practice" label="Practice test to suggest" value={draft.practice} onChange={(event) => set({ practice: event.target.value as Draft["practice"] })}><option value="">None</option>{topics.map((topic) => <option key={topic.slug} value={topic.slug}>{topic.title}</option>)}</SelectField>
          </> },
          { name: "Picture", fields: ["photo", "art"], body: <PictureStep draft={draft} photo={photo} error={errors.photo} image={image} setImage={(next) => { setImage(next); setDirty(true); }} set={set} setPhoto={(next) => { setPhoto(next); setDirty(true); }} /> },
          { name: "Price", fields: ["price", "offerPrice", "priceNote"], body: <>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField id="course-price" label="Original price in rupees" inputMode="numeric" placeholder="6000" maxLength={12} value={draft.price} onChange={(event) => set({ price: event.target.value })} error={errors.price} hint="Leave it empty to show no price." />
              <TextField id="course-offer-price" label="Offer price (optional)" inputMode="numeric" maxLength={12} value={draft.offerPrice} onChange={(event) => set({ offerPrice: event.target.value })} error={errors.offerPrice} hint="The original price is then cut with a red line." />
            </div>
            <div className="grid items-start gap-5 sm:grid-cols-2"><TextField id="course-price-note" label="Note (optional)" placeholder="Exam fee included" maxLength={60} value={draft.priceNote} onChange={(event) => set({ priceNote: event.target.value })} error={errors.priceNote} />
            {!!price && <div className="rounded-lg bg-secondary p-3.5"><p className="mb-1.5 text-sm font-semibold text-muted-foreground">Preview</p><CourseFee fee={{ original: price, offer: offer && offer < price ? offer : null, note: draft.priceNote }} /></div>}</div>
            <div className="grid gap-5 sm:grid-cols-2"><Switch label="Show the price of this course" hint={book.showPrices ? undefined : "All prices are hidden now by the main switch on the Courses page."} checked={draft.showPrice} onChange={(showPrice) => set({ showPrice })} />
            <Switch label="Show this course on the home page" hint="The home page has room for four courses." checked={draft.home} onChange={(home) => set({ home })} /></div>
          </> },
        ]} />}
      </Editor>
      <DeleteDialog name={deleting?.name ?? null} error={action.error} pending={action.pending} onCancel={() => { setDeleting(null); action.reset(); }} onDelete={() => action.run(() => deleteCourse(deleting!.id), "Course deleted", () => setDeleting(null))} />
    </>
  );
}
