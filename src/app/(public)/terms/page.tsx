import type { Metadata } from "next";
import { Legal } from "@/components/site/legal";
import { site } from "@/features/site";

export const metadata: Metadata = { title: "Terms", description: "Terms for using the New Tech website, practice tests and PDFs.", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <Legal title="Terms" updated="24 December 2026">
      <p>These terms apply when you use this website.</p>
      <h2>Study material</h2><p>Practice questions and PDFs are for learning. We check them carefully, but exam rules, tax rules and software change. Confirm important facts with the official source. You may share our PDFs for free, unchanged. Please do not sell them.</p>
      <h2>Courses</h2><p>Batches, course content and fees can change. The centre confirms the current details before you join.</p>
      <h2>Certificate check</h2><p>The result shows what is in our records. If a result looks wrong, contact us. Do not use the check to collect information about students.</p>
      <h2>Fair use</h2><p>Do not try to break into the website, overload it, or submit someone else’s details without permission.</p>
      <h2>Contact</h2><p>Questions about these terms: <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
    </Legal>
  );
}
