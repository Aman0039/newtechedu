import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CourseCard } from "@/components/site/course-card";
import { CourseDeck } from "@/components/site/course-deck";
import { CourseFinder } from "@/components/site/course-finder";
import { CoursePicture } from "@/components/site/course-picture";
import { PageHeader } from "@/components/site/page-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getPublicCourses } from "@/features/content";
import { goalsOf, named, type PublicCourse } from "@/features/courses";
import { site, telLink } from "@/features/site";
import { JsonLd, provider, trail } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const courses = await getPublicCourses();
  return { title: `Computer courses in Daudnagar: ${named(courses, 24)}`, description: `Compare ${courses.length === 1 ? "the computer course" : `${courses.length} computer courses`} at New Tech, Daudnagar, Bihar: ${named(courses, 55)}. See the length, topics and where each can lead.`, alternates: { canonical: "/courses" } };
}

const list = new Intl.ListFormat("en-IN");
const lengthsOf = (courses: PublicCourse[]) => [...new Set(courses.map((course) => course.duration))].map((duration) => ({ duration, names: courses.filter((course) => course.duration === duration).map((course) => course.name) }));
const Phone = () => <a href={telLink(site.phones[0]!)} className="whitespace-nowrap font-semibold text-primary underline underline-offset-4">{site.phones[0]}</a>;
const To = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} className="font-semibold text-primary underline underline-offset-4">{children}</Link>;

/** What the page says about fees depends on how many of them the admin shows. */
const fees = (courses: PublicCourse[]) => {
  const shown = courses.filter((course) => course.fee).length;
  if (!shown) return <>These can change, so please ask us. Call <Phone /> or <To href="/#enquire">send an enquiry</To>.</>;
  return <>{shown === courses.length ? "The fee is shown with each course on this page. For the next batch," : "Some fees are shown with the courses on this page. For the others, and for the next batch,"} call <Phone /> or <To href="/#enquire">send an enquiry</To>.</>;
};
const questionsFor = (courses: PublicCourse[]): { ask: string; answer: ReactNode }[] => [
  { ask: "When are the classes?", answer: "There are morning, afternoon and weekend batches. Tell us which one suits you when you call or send an enquiry." },
  { ask: "How long does each course take?", answer: <ul className="grid gap-1">{lengthsOf(courses).map(({ duration, names }) => <li key={duration}><strong className="text-foreground">{duration}: </strong>{list.format(names)}</li>)}</ul> },
  { ask: "What are the fees, and when does the next batch start?", answer: fees(courses) },
  { ask: "Can someone check that my certificate is genuine?", answer: <>Yes. Anyone can enter the certificate number on the <To href="/verify-certificate">Verify certificate</To> page.</> },
  { ask: "Can I practise for the computer exam at home?", answer: <>Yes. The <To href="/practice">practice tests</To> are free and need no sign-up. You see the right answer and a short explanation after every question.</> },
  { ask: "Is there anything free to read before I join?", answer: <>Yes. You can download our <To href="/resources">free study guide</To>, written in simple English for beginners.</> },
];

export default async function CoursesPage() {
  const courses = await getPublicCourses(), questions = questionsFor(courses);
  // Four cards of the deck can be seen at the start. The drawings of the others follow.
  const deck = courses.map((course, index) => ({ name: course.name, slug: course.slug, duration: course.duration, short: course.short, art: <CoursePicture course={course} lazy={index > 3} first={index === 0} sizes="(min-width: 1024px) 560px, 82vw" className="aspect-[380/214]" /> }));
  return (
    <>
      <JsonLd items={[trail(["Courses", "/courses"]), { "@type": "ItemList", itemListElement: courses.map((course, index) => ({ "@type": "ListItem", position: index + 1, item: { "@type": "Course", name: course.long ? `${course.name} (${course.long})` : course.name, description: course.description, url: `${site.url}/courses/${course.slug}`, provider } })) }]} />
      <PageHeader title="Choose a course that fits your goal" visual={<CourseDeck cards={deck} />}><p>From your first day on a computer to accounts and design work. Morning, afternoon and weekend batches are available.</p></PageHeader>
      <CourseFinder goals={goalsOf(courses)} courses={courses.map((course) => ({ slug: course.slug, card: <CourseCard course={course} /> }))} />
      <section aria-labelledby="questions-title" className="border-t bg-card"><div className="shell grid gap-6 py-14 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-20">
        <div><h2 id="questions-title" className="text-3xl sm:text-4xl">Common questions</h2><p className="mt-3 text-lg text-muted-foreground">Want to ask something else? Call <Phone />.</p></div>
        <Accordion type="single" collapsible defaultValue="0">{questions.map(({ ask, answer }, index) => <AccordionItem key={ask} value={`${index}`}><AccordionTrigger className="font-display text-lg font-bold sm:text-xl">{ask}</AccordionTrigger><AccordionContent className="max-w-2xl text-lg text-muted-foreground">{answer}</AccordionContent></AccordionItem>)}</Accordion>
      </div></section>
      <section className="border-t bg-stone-100"><div className="shell flex flex-wrap items-center justify-between gap-6 py-14"><div><h2 className="text-3xl">Not sure which one to pick?</h2><p className="mt-2 text-lg text-muted-foreground">Tell us your goal and we will help you choose.</p></div><Button asChild size="lg"><Link href="/#enquire">Talk to us</Link></Button></div></section>
    </>
  );
}
