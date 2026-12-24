"use client";

import dynamic from "next/dynamic";
import Image from "next/image";

const ScanLine = dynamic(() => import("@/components/motion/scan-line"), { ssr: false });

/** The sample paper, kept still so that it reads like a document. It lifts a little under the pointer. */
export function CertificateSample({ checking, scan }: { checking: boolean; /** The visitor may check a number soon, so the scan line is needed. */ scan: boolean }) {
  return (
    <figure>
      <div className="relative aspect-[1120/792] rounded-lg shadow-2xl shadow-black/40 transition-transform duration-700 ease-out motion-safe:hover:-translate-y-1">
        <Image unoptimized preload fetchPriority="high" src="/certificate-sample.svg" alt="Sample of a New Tech digital certificate with the student’s name, course, certificate number and issue date" width={1120} height={792} className="size-full rounded-lg" />
        <span aria-hidden="true" className="absolute inset-0 rounded-lg border border-white/18" />
        {scan && <ScanLine running={checking} />}
      </div>
      <figcaption className="mt-4 text-stone-300">Sample of the digital copy. The printed certificate may look different.</figcaption>
    </figure>
  );
}
