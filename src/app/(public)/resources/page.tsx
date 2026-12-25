import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { GUIDE_ID } from "@/components/site/guide-cover";
import { PdfLibrary } from "@/components/site/pdf-library";
import { Button } from "@/components/ui/button";
import { getPublicCourses, getPublicResources } from "@/features/content";
import { courseOptions } from "@/features/courses";
import { JsonLd, trail } from "@/lib/seo";

export const metadata: Metadata = { title: "Free computer study guide PDF for beginners", description: "Download one beginner-friendly PDF on how the internet works, networking, full forms and important computer questions.", alternates: { canonical: "/resources" } };

const steps = [
  { title: "Tell us your name and number", text: "Under 18? Ask a parent to fill this in with their own number." },
  { title: "Choose a course", text: "Pick the one you like, or “Not sure yet”." },
  { title: "Download the PDF", text: "It starts straight away. For the next 7 days, this phone or computer can download again without the form." },
];

export default async function ResourcesPage() {
  const [resources, courses] = await Promise.all([getPublicResources(), getPublicCourses()]);
  const items = resources.map(({ id, title, description, contents, pages, bytes }) => ({ id, title, description, contents, pages, bytes }));
  const featured = items.find((item) => item.id === GUIDE_ID && item.contents?.length) ?? items.find((item) => item.contents?.length);
  return (
    <PdfLibrary items={items} courses={courseOptions(courses)} featured={featured}>
      <JsonLd items={[trail(["Free PDFs", "/resources"])]} />
      {items.length > 0 && (
        <section className="shell grid gap-10 py-14 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:py-24">
          <div>
            <h2 className="text-3xl sm:text-5xl">{featured ? "One guide to start with" : "How to get a PDF"}</h2>
            <p className="mt-4 max-w-md text-xl text-muted-foreground">{featured?.description ?? "The form is short, and the PDF is free."}</p>
            <Button asChild variant="outline" size="lg" className="mt-7"><Link href="/practice">Practise questions online<ArrowRight /></Link></Button>
          </div>
          <Reveal className="grid">
            {steps.map(({ title, text }, index) => (
              <div key={title} className="relative flex gap-5 pb-9 last:pb-0 sm:gap-7">
                {index < steps.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-7 top-0 w-1 -translate-x-1/2 bg-signal" />}
                <span aria-hidden="true" className="relative grid size-14 shrink-0 place-items-center rounded-full bg-ink font-display text-2xl font-bold text-white">{index + 1}</span>
                <div className="pt-2.5"><h3 className="text-xl sm:text-2xl">{title}</h3><p className="mt-1.5 max-w-md text-lg text-muted-foreground">{text}</p></div>
              </div>
            ))}
          </Reveal>
        </section>
      )}
    </PdfLibrary>
  );
}
