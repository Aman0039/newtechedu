import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CourseCard } from "@/components/site/course-card";
import { CourseDeck } from "@/components/site/course-deck";
import { CourseFinder } from "@/components/site/course-finder";
import { Drawing } from "@/components/site/drawing";
import { LazyDrawing } from "@/components/site/lazy-drawing";
import { PageHeader } from "@/components/site/page-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { courses, goals } from "@/features/courses";
import { courseArt, pathOrder } from "@/features/drawings.mjs";
import { site, telLink } from "@/features/site";
import { JsonLd, provider, trail } from "@/lib/seo";

export const metadata: Metadata = { title: "Computer courses in Daudnagar: ADCA, DCA, Tally, CCC", description: "Compare 8 computer courses at New Tech, Daudnagar, Bihar: ADCA+, DCA, Tally, GST, DTP, CCC, MS Office and typing. See the length, topics and where each can lead.", alternates: { canonical: "/courses" } };

const list = new Intl.ListFormat("en-IN");
const lengths = [...new Set(courses.map((course) => course.duration))].map((duration) => ({ duration, names: courses.filter((course) => course.duration === duration).map((course) => course.name) }));
/** From the first day on a computer onwards. */
// Four cards of the deck can be seen at the start. The drawings of the others follow.
const deck = [...courses].sort((a, b) => pathOrder.indexOf(a.name) - pathOrder.indexOf(b.name)).map(({ name, slug, duration, short }, index) => ({ name, slug, duration, short, art: index < 4 ? <Drawing svg={courseArt(name)} /> : <LazyDrawing slug={slug} className="aspect-[380/214]" /> }));
const Phone = () => <a href={telLink(site.phones[0]!)} className="whitespace-nowrap font-semibold text-primary underline underline-offset-4">{site.phones[0]}</a>;
const To = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} className="font-semibold text-primary underline underline-offset-4">{children}</Link>;

const questions: { ask: string; answer: ReactNode }[] = [
  { ask: "When are the classes?", answer: "There are morning, afternoon and weekend batches. Tell us which one suits you when you call or send an enquiry." },
  { ask: "How long does each course take?", answer: <ul className="grid gap-1">{lengths.map(({ duration, names }) => <li key={duration}><strong className="text-foreground">{duration}: </strong>{list.format(names)}</li>)}</ul> },
  { ask: "What are the fees, and when does the next batch start?", answer: <>These can change, so please ask us. Call <Phone /> or <To href="/#enquire">send an enquiry</To>.</> },
  { ask: "Can someone check that my certificate is genuine?", answer: <>Yes. Anyone can enter the certificate number on the <To href="/verify-certificate">Verify certificate</To> page.</> },
  { ask: "Can I practise for the computer exam at home?", answer: <>Yes. The <To href="/practice">practice tests</To> are free and need no sign-up. You see the right answer and a short explanation after every question.</> },
  { ask: "Is there anything free to read before I join?", answer: <>Yes. You can download our <To href="/resources">free study guide</To>, written in simple English for beginners.</> },
];

export default function CoursesPage() {
  return (
    <>
      <JsonLd items={[trail(["Courses", "/courses"]), { "@type": "ItemList", itemListElement: courses.map((course, index) => ({ "@type": "ListItem", position: index + 1, item: { "@type": "Course", name: course.long ? `${course.name} (${course.long})` : course.name, description: course.description, url: `${site.url}/courses/${course.slug}`, provider } })) }]} />
      <PageHeader title="Choose a course that fits your goal" visual={<CourseDeck cards={deck} />}><p>From your first day on a computer to accounts and design work. Morning, afternoon and weekend batches are available.</p></PageHeader>
      <CourseFinder goals={goals} courses={courses.map((course) => ({ name: course.name, slug: course.slug, card: <CourseCard course={course} /> }))} />
      <section aria-labelledby="questions-title" className="border-t bg-card"><div className="shell grid gap-6 py-14 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-20">
        <div><h2 id="questions-title" className="text-3xl sm:text-4xl">Common questions</h2><p className="mt-3 text-lg text-muted-foreground">Want to ask something else? Call <Phone />.</p></div>
        <Accordion type="single" collapsible defaultValue="0">{questions.map(({ ask, answer }, index) => <AccordionItem key={ask} value={`${index}`}><AccordionTrigger className="font-display text-lg font-bold sm:text-xl">{ask}</AccordionTrigger><AccordionContent className="max-w-2xl text-lg text-muted-foreground">{answer}</AccordionContent></AccordionItem>)}</Accordion>
      </div></section>
      <section className="border-t bg-stone-100"><div className="shell flex flex-wrap items-center justify-between gap-6 py-14"><div><h2 className="text-3xl">Not sure which one to pick?</h2><p className="mt-2 text-lg text-muted-foreground">Tell us your goal and we will help you choose.</p></div><Button asChild size="lg"><Link href="/#enquire">Talk to us</Link></Button></div></section>
    </>
  );
}
