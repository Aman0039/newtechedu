import type { Metadata } from "next";
import { Legal } from "@/components/site/legal";
import { site } from "@/features/site";

export const metadata: Metadata = { title: "Privacy", description: "What details New Tech collects, why, and how to have them deleted.", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <Legal title="Privacy" updated="25 December 2026">
      <p>{site.fullName} collects only what it needs to answer you and to run this website.</p>
      <h2>What we collect</h2>
      <ul><li><strong>Admission enquiries and PDF requests:</strong> your name, mobile number, the course you choose, and your email if you give it.</li><li><strong>Practice tests:</strong> the topic, score and time. We do not know who took the test.</li><li><strong>Website visits:</strong> anonymous page counts that help us improve the site.</li><li><strong>Technical problems:</strong> if something fails, the page, the time and whether it was a phone or a computer. This holds no names or numbers, and we delete it after 60 days.</li></ul>
      <h2>How we use it</h2><p>We contact you about our courses and the request you made. We do not sell your details.</p>
      <h2>Who handles it</h2><p>Our website and its stored files are hosted by Vercel. EmailJS delivers admission enquiries and PDF requests to our inbox. Certificate records are kept in Google Sheets.</p>
      <h2>How long we keep it</h2><p>We review contact details after 12 months and delete those we no longer need. You can ask us to delete yours at any time.</p>
      <h2>Certificates</h2><p>Anyone with a certificate number can check that it is genuine. We show the student’s name, course and issue date, and only part of the father’s name. We never show the address.</p>
      <h2>Cookies</h2><p>We use one cookie to remember for 7 days that you already filled in the PDF form, and one to keep our staff signed in. We do not use advertising cookies.</p>
      <h2>Children</h2><p>If you are under 18, please ask a parent or guardian to contact us with their own details.</p>
      <h2>See, correct or delete your details</h2><p>Write to <a href={`mailto:${site.email}`}>{site.email}</a> or call {site.phones[0]}.</p>
    </Legal>
  );
}
