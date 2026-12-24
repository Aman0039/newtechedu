import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { CourseCard } from "@/components/site/course-card";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { courses } from "@/features/courses";

export const metadata: Metadata = { title: "Computer courses: ADCA, DCA, Tally, GST, DTP, CCC", description: "Compare computer courses at New Tech, Daudnagar: length, topics and where each one can lead.", alternates: { canonical: "/courses" } };

export default function CoursesPage() {
  return (
    <>
      <PageHeader title="Choose a course that fits your goal"><p>From your first day on a computer to accounts and design work. Morning, afternoon and weekend batches are available.</p></PageHeader>
      <Reveal className="shell grid gap-5 pb-20 md:grid-cols-2 lg:grid-cols-3">{courses.map((course) => <CourseCard key={course.name} course={course} />)}</Reveal>
      <section className="border-t bg-stone-100"><div className="shell flex flex-wrap items-center justify-between gap-6 py-14"><div><h2 className="text-3xl">Not sure which one to pick?</h2><p className="mt-2 text-lg text-muted-foreground">Tell us your goal and we will help you choose.</p></div><Button asChild size="lg"><Link href="/#enquire">Talk to us</Link></Button></div></section>
    </>
  );
}
