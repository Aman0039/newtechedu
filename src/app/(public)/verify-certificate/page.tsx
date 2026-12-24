import type { Metadata } from "next";
import { CertificateCheck } from "@/components/site/certificate-check";
import { site, telLink } from "@/features/site";
import { JsonLd, trail } from "@/lib/seo";

export const metadata: Metadata = { title: "Verify a certificate", description: "Check that a New Tech computer certificate is genuine by entering its certificate number.", alternates: { canonical: "/verify-certificate" } };

const facts = [
  ["What you see", "The student’s name, the course and the issue date from our records."],
  ["What stays private", "We show only part of the father’s name and never the address."],
];

export default function VerifyPage() {
  return (
    <>
      <JsonLd items={[trail(["Verify certificate", "/verify-certificate"])]} />
      <CertificateCheck />
      <section aria-labelledby="about-check" className="shell py-14 lg:py-20">
        <h2 id="about-check" className="text-3xl sm:text-4xl">What the check shows</h2>
        <dl className="mt-8 grid gap-8 text-lg md:grid-cols-3 md:gap-10">
          {facts.map(([title, text]) => <div key={title}><dt className="font-display text-xl font-bold">{title}</dt><dd className="mt-1.5 text-muted-foreground">{text}</dd></div>)}
          <div><dt className="font-display text-xl font-bold">If a result looks wrong</dt><dd className="mt-1.5 text-muted-foreground">Call us on <a className="whitespace-nowrap font-semibold text-primary underline underline-offset-4" href={telLink(site.phones[0]!)}>{site.phones[0]}</a>.</dd></div>
        </dl>
      </section>
    </>
  );
}
