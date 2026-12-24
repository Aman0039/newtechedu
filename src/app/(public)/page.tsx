import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import { CourseCard } from "@/components/site/course-card";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { GuideCover } from "@/components/site/guide-cover";
import { Hero } from "@/components/site/hero";
import { InternetJourney } from "@/components/site/internet-journey";
import { PracticeTeaser } from "@/components/site/practice-teaser";
import { Button } from "@/components/ui/button";
import { getProfile, getPublicQuestions, getPublicResources } from "@/features/content";
import { courses } from "@/features/courses";
import { site } from "@/features/site";

const numbers = [
  { value: 500, suffix: "+", label: "students trained" },
  { value: 20, suffix: "+", label: "years of teaching" },
  { value: courses.length, suffix: "", label: "practical courses" },
  { value: 100, suffix: "%", label: "hands-on learning" },
];

export default async function HomePage() {
  const [profile, questions, resources] = await Promise.all([getProfile(), getPublicQuestions("internet-networking"), getPublicResources()]);
  const question = questions.find((item) => item.id === "in-04") ?? questions[0];
  const guide = resources.find((item) => item.contents?.length) ?? resources[0];
  const schema = { "@context": "https://schema.org", "@type": "EducationalOrganization", name: site.fullName, description: site.description, url: site.url, email: site.email, telephone: site.phones[0], address: { "@type": "PostalAddress", streetAddress: site.address[0], addressLocality: "Daudnagar", addressRegion: "Bihar", postalCode: "824143", addressCountry: "IN" }, sameAs: [site.instagram] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <Hero profile={profile} />

      <section aria-label="New Tech in numbers" className="border-y bg-card">
        <dl className="shell grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4">
          {numbers.map((item) => <div key={item.label} className="flex flex-col-reverse"><dt className="text-muted-foreground">{item.label}</dt><dd className="font-display text-4xl font-bold lg:text-5xl"><CountUp value={item.value} suffix={item.suffix} /></dd></div>)}
        </dl>
      </section>

      <section aria-labelledby="courses-title" className="shell section">
        <div className="flex flex-wrap items-end justify-between gap-4"><h2 id="courses-title" className="max-w-xl text-3xl sm:text-4xl lg:text-5xl">Start where you are</h2><Button asChild variant="outline"><Link href="/courses">See all {courses.length} courses<ArrowRight /></Link></Button></div>
        <Reveal className="mt-10 grid gap-5 md:grid-cols-3">{["CCC", "ADCA+", "Tally & GST"].map((name) => <CourseCard key={name} brief course={courses.find((course) => course.name === name)!} />)}</Reveal>
      </section>

      <InternetJourney />

      {question && <section aria-labelledby="practice-title" className="shell section grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div><h2 id="practice-title" className="text-3xl sm:text-4xl lg:text-5xl">Try one question</h2><p className="mt-4 text-lg text-muted-foreground">Practise for your computer exam as often as you like. Every answer comes with a short explanation, and no sign-up is needed.</p><Button asChild size="lg" className="mt-6"><Link href="/practice">Start a full test<ArrowRight /></Link></Button></div>
        <PracticeTeaser question={question} />
      </section>}

      {guide && <section aria-labelledby="pdf-title" className="bg-ink text-white"><div className="shell section grid items-center gap-10 lg:grid-cols-[auto_1fr] lg:gap-20">
        <GuideCover />
        <div><h2 id="pdf-title" className="max-w-xl text-3xl sm:text-4xl lg:text-5xl">Study at home with our free guide</h2><p className="mt-4 max-w-xl text-lg text-stone-300">{guide.description}</p>
          {!!guide.contents?.length && <ul className="mt-6 grid max-w-xl gap-x-8 gap-y-2 text-lg sm:grid-cols-2">{guide.contents.map((line) => <li key={line} className="flex items-center gap-2.5"><span aria-hidden="true" className="size-2 rounded-full bg-signal" />{line}</li>)}</ul>}
          <Button asChild size="lg" className="mt-8 bg-signal text-ink hover:bg-cyan-200"><Link href="/resources">Get the free PDF<ArrowRight /></Link></Button></div>
      </div></section>}

      <section id="enquire" aria-labelledby="enquire-title" className="border-t bg-stone-100"><div className="shell section grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div><h2 id="enquire-title" className="text-3xl sm:text-4xl lg:text-5xl">Ask about admission</h2><p className="mt-4 text-lg text-muted-foreground">Tell us which course interests you. We will call to explain the batches and help you choose.</p></div>
        <div className="rounded-xl border bg-card p-6 sm:p-8"><EnquiryForm /></div>
      </div></section>
    </>
  );
}
