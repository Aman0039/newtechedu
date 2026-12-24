import type { Metadata } from "next";
import Image from "next/image";
import { CertificateCheck } from "@/components/site/certificate-check";

export const metadata: Metadata = { title: "Verify a certificate", description: "Check that a New Tech computer certificate is genuine by entering its certificate number.", alternates: { canonical: "/verify-certificate" } };

export default function VerifyPage() {
  return (
    <div className="shell grid items-start gap-12 pb-24 pt-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:pt-20">
      <div><h1 className="text-4xl sm:text-5xl lg:text-6xl">Verify a certificate</h1><p className="mt-5 max-w-xl text-lg text-muted-foreground">Enter the number printed on a New Tech certificate to check that it is genuine. You can then see it and download a digital copy.</p><CertificateCheck /></div>
      <figure><Image unoptimized loading="eager" src="/certificate-sample.svg" alt="Sample of a New Tech digital certificate with the student’s name, course, certificate number and issue date" width={1120} height={792} className="h-auto w-full rounded-lg border shadow-xl shadow-stone-900/10" /><figcaption className="mt-3 text-muted-foreground">Sample of the digital copy. The printed certificate may look different.</figcaption></figure>
    </div>
  );
}
