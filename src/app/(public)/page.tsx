import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import Counter from "@/components/bits/Counter";
import { CourseCard } from "@/components/site/course-card";
import { DirectorCard } from "@/components/site/director-card";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { GuideFan } from "@/components/site/guide-fan";
import { Hero } from "@/components/site/hero";
import { InternetJourney } from "@/components/site/internet-journey";
import { onDark } from "@/components/site/page-header";
import { PracticeTeaser } from "@/components/site/practice-teaser";
import { Button } from "@/components/ui/button";
import { getProfile, getPublicQuestions, getPublicResources } from "@/features/content";
import { courses } from "@/features/courses";
import { journeyArt } from "@/features/drawings.mjs";
import { site } from "@/features/site";
import { cn } from "@/lib/utils";

const numbers = [
  { value: 500, suffix: "+", label: "students trained" },
  { value: 20, suffix: "+", label: "years of teaching" },
  { value: courses.length, suffix: "", label: "practical courses" },
  { value: 100, suffix: "%", label: "hands-on learning" },
];

/** One course for each starting point: from zero, office work, accounts, and design. */
const starts = [{ name: "ADCA+", wide: true }, { name: "CCC" }, { name: "Tally & GST" }, { name: "DTP", wide: true }];

export default async function HomePage() {
  const [profile, questions, resources] = await Promise.all([getProfile(), getPublicQuestions("internet-networking"), getPublicResources()]);
  const question = questions.find((item) => item.id === "in-04") ?? questions[0];
  const guide = resources.find((item) => item.contents?.length) ?? resources[0];
  const schema = { "@context": "https://schema.org", "@type": "EducationalOrganization", name: site.fullName, description: site.description, url: site.url, email: site.email, telephone: site.phones[0], address: { "@type": "PostalAddress", streetAddress: site.address[0], addressLocality: "Daudnagar", addressRegion: "Bihar", postalCode: "824143", addressCountry: "IN" }, sameAs: [site.instagram] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <Hero />

      <section aria-label="New Tech in numbers" className="border-b bg-card">
        <dl className="shell grid grid-cols-2 gap-x-6 gap-y-10 py-12 lg:grid-cols-4 lg:py-16">
          {numbers.map((item) => <div key={item.label} className="flex flex-col-reverse justify-end gap-2"><dt className="text-lg text-muted-foreground">{item.label}</dt><dd className="font-display text-6xl font-bold max-[359px]:text-5xl tracking-tight lg:text-7xl xl:text-8xl"><Counter value={item.value} suffix={item.suffix} fontSize="inherit" fade={0} tabular={false} motionBlur={false} duration={1.4} bounce={0.12} stagger={0.12} /></dd></div>)}
        </dl>
      </section>

      <section aria-labelledby="courses-title" className="shell section">
        <div className="flex flex-wrap items-end justify-between gap-4"><h2 id="courses-title" className="max-w-xl text-3xl sm:text-4xl lg:text-5xl lg:leading-[1.1]">Start where you are</h2><Button asChild variant="outline"><Link href="/courses">See all {courses.length} courses<ArrowRight /></Link></Button></div>
        <Reveal className="mt-10 grid gap-5 md:grid-cols-2 lg:mt-14 lg:grid-cols-5 lg:gap-6">{starts.map(({ name, wide }) => <div key={name} className={wide ? "lg:col-span-3" : "lg:col-span-2"}><CourseCard brief wide={wide} course={courses.find((course) => course.name === name)!} /></div>)}</Reveal>
      </section>

      <InternetJourney art={journeyArt()} />

      <section aria-labelledby="director-title" className="shell section"><Reveal><DirectorCard profile={profile} headingId="director-title" /></Reveal></section>

      {question && <section aria-labelledby="practice-title" className="border-t bg-card"><div className="shell section grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div><h2 id="practice-title" className="text-3xl sm:text-4xl lg:text-5xl lg:leading-[1.1]">Try one question</h2><p className="mt-4 text-lg text-muted-foreground">Practise for your computer exam as often as you like. Every answer comes with a short explanation, and no sign-up is needed.</p><Button asChild size="lg" className="mt-6"><Link href="/practice">Start a full test<ArrowRight /></Link></Button></div>
        <PracticeTeaser question={question} />
      </div></section>}

      {guide && <section aria-labelledby="pdf-title" className="bg-ink text-white"><div className="shell section grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <GuideFan className="mx-auto w-full max-w-lg" />
        <div><h2 id="pdf-title" className="max-w-xl text-3xl sm:text-4xl lg:text-5xl lg:leading-[1.1]">Study at home with our free guide</h2><p className="mt-4 max-w-xl text-lg text-stone-300">{guide.description}</p>
          {!!guide.contents?.length && <ul className="mt-6 grid max-w-xl gap-x-8 gap-y-2 text-lg sm:grid-cols-2">{guide.contents.map((line) => <li key={line} className="flex items-center gap-2.5"><span aria-hidden="true" className="size-2 rounded-full bg-signal" />{line}</li>)}</ul>}
          <Button asChild size="lg" className={cn("mt-8", onDark.primary)}><Link href="/resources">Get the free PDF<ArrowRight /></Link></Button></div>
      </div></section>}

      <section id="enquire" aria-labelledby="enquire-title" className="border-t bg-stone-100"><div className="shell section grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div><h2 id="enquire-title" className="text-3xl sm:text-4xl lg:text-5xl lg:leading-[1.1]">Ask about admission</h2><p className="mt-4 text-lg text-muted-foreground">Tell us which course interests you. We will call to explain the batches and help you choose.</p></div>
        <div className="rounded-xl border bg-card p-6 sm:p-8"><EnquiryForm /></div>
      </div></section>
    </>
  );
}
