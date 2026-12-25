import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowRight, BadgeCheck, CalendarClock, Hourglass } from "lucide-react";
import { CourseFee } from "@/components/site/course-fee";
import { CoursePicture } from "@/components/site/course-picture";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { onDark, PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { getPublicCourses } from "@/features/content";
import { courseOptions, isoDuration, rupees, toPay, type PublicCourse } from "@/features/courses";
import { site } from "@/features/site";
import { getTopic } from "@/features/topics";
import { JsonLd, provider, trail } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const generateStaticParams = async () => (await getPublicCourses()).map(({ slug }) => ({ slug }));

/** As many topics as Google has room to show. */
const describe = (course: PublicCourse) => {
  const start = `Learn ${course.long || course.name} at New Tech, Daudnagar, Bihar. ${/^(8|11|18)\b|^8\d/.test(course.duration) ? "An" : "A"} ${course.duration.replace(/ (\w+?)s?$/, "-$1")} course: `, topics = course.topics.map(({ name }) => name);
  let count = topics.length;
  while (count > 1 && start.length + topics.slice(0, count).join(", ").length > 145) count--;
  return `${start}${topics.slice(0, count).join(", ")}${count < topics.length ? " and more" : ""}.`;
};

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params, course = (await getPublicCourses()).find((item) => item.slug === slug);
  return course ? { title: `${course.name} course in Daudnagar, ${course.duration}`, description: describe(course), alternates: { canonical: `/courses/${course.slug}` } } : {};
}

const heading = "text-3xl sm:text-4xl";

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params, courses = await getPublicCourses(), course = courses.find((item) => item.slug === slug);
  if (!course) notFound();
  const test = course.practice && getTopic(course.practice);
  // Courses for the same goals come first.
  const near = (item: PublicCourse) => Number(item.goals.some((goal) => course.goals.includes(goal)));
  const others = courses.filter((item) => item !== course).sort((a, b) => near(b) - near(a)).slice(0, 3);
  const facts = [
    { icon: Hourglass, name: "Length", value: course.duration },
    { icon: CalendarClock, name: "Batches", value: "Morning, afternoon and weekend" },
    { icon: BadgeCheck, name: "Certificate", value: <>With a number <Link href="/verify-certificate" className="text-primary underline underline-offset-4">anyone can check</Link></> },
  ];
  return (
    <>
      <JsonLd items={[trail(["Courses", "/courses"], [course.name, `/courses/${course.slug}`]), {
        "@type": "Course", name: course.long ? `${course.name} (${course.long})` : course.name, description: course.description, url: `${site.url}/courses/${course.slug}`, provider, teaches: course.topics.map(({ name }) => name),
        ...(course.fee && { offers: { "@type": "Offer", category: "Paid", price: toPay(course.fee), priceCurrency: "INR" } }),
        timeRequired: isoDuration(course.duration), hasCourseInstance: { "@type": "CourseInstance", courseMode: "Onsite", location: { "@type": "Place", name: site.fullName, address: site.address.join(", ") } },
      }]} />
      <div className="relative">
        <div className="absolute inset-x-0 top-1 z-10 lg:top-5"><div className="shell"><Link href="/courses" className="inline-flex min-h-11 items-center gap-2 font-semibold text-stone-300 underline-offset-4 hover:text-white hover:underline"><ArrowLeft className="size-4" aria-hidden="true" />All courses</Link></div></div>
        <PageHeader title={`${course.name} course in Daudnagar`} visual={<CoursePicture course={course} first sizes="(min-width: 640px) 576px, 95vw" className="mx-auto aspect-[380/214] max-w-xl overflow-hidden rounded-2xl" />}>
          <p>{course.description}</p>
          {course.fee && <CourseFee large fee={course.fee} className="mt-6" />}
          <Button asChild size="lg" className={cn("mt-6 w-full sm:w-auto", onDark.primary)}><a href="#enquire">Ask about {course.name.length > 18 ? "this course" : course.name}<ArrowDown /></a></Button>
        </PageHeader>
      </div>

      <section aria-label="Course facts" className="border-b bg-card"><dl className="shell grid gap-6 py-8 sm:grid-cols-3 lg:py-10">
        {facts.map(({ icon: Icon, name, value }) => <div key={name} className="grid grid-cols-[auto_1fr] items-center gap-x-4"><span aria-hidden="true" className="row-span-2 grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="size-6" /></span><dt className="text-muted-foreground">{name}</dt><dd className="text-lg font-semibold leading-snug">{value}</dd></div>)}
      </dl></section>

      <section aria-labelledby="topics-title" className="shell section">
        <h2 id="topics-title" className={heading}>What you will learn</h2>
        <ol className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{course.topics.map(({ name, note }) => <li key={name} className="border-t-2 border-chart pt-4"><h3 className="text-xl">{name}</h3>{note && <p className="mt-1.5 text-lg text-muted-foreground">{note}</p>}</li>)}</ol>
      </section>

      <section aria-label="Is it right for you" className="border-y bg-card"><div className="shell grid gap-10 py-14 md:grid-cols-2 lg:gap-16 lg:py-20">
        <div><h2 className={heading}>Choose {course.name} if</h2><p className="mt-3 max-w-xl text-lg text-muted-foreground">{course.suits}</p>
          {test && <p className="mt-5"><Link href={`/practice/${test.slug}`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">Try the free {test.title} test<ArrowRight className="size-4" aria-hidden="true" /></Link></p>}</div>
        <div><h2 className={heading}>Where it can lead</h2><p className="mt-3 max-w-xl text-lg text-muted-foreground">{course.career}</p></div>
      </div></section>

      <section id="enquire" aria-labelledby="enquire-title" className="bg-stone-100"><div className="shell section grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div><h2 id="enquire-title" className={heading}>Ask about {course.name}</h2><p className="mt-4 text-lg text-muted-foreground">{course.fee ? `The course fee is ${rupees(toPay(course.fee))}. We will call to tell you when the next batch starts.` : "We will call to tell you the fees and when the next batch starts."}</p><address className="mt-6 text-lg not-italic">{site.address[0]}<br />{site.address[1]}</address></div>
        <div className="rounded-xl border bg-card p-6 sm:p-8"><EnquiryForm courses={courseOptions(courses)} course={course.name} /></div>
      </div></section>

      {others.length > 0 && <section aria-labelledby="others-title" className="shell section">
        <h2 id="others-title" className={heading}>Compare with other courses</h2>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">{others.map((item) => <li key={item.slug} className="group relative rounded-2xl border bg-card p-6 transition-colors hover:border-primary"><h3 className="text-2xl"><Link href={`/courses/${item.slug}`} className="underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-ring group-hover:underline">{item.name}</Link></h3><p className="mt-1 font-semibold text-primary">{item.duration}</p><p className="mt-2 text-muted-foreground">{item.description}</p></li>)}</ul>
      </section>}
    </>
  );
}
