import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { PdfLibrary } from "@/components/site/pdf-library";
import { getPublicResources } from "@/features/content";

export const metadata: Metadata = { title: "Free computer study guide PDF for beginners", description: "Download one beginner-friendly PDF on how the internet works, networking, full forms and important computer questions.", alternates: { canonical: "/resources" } };

export default async function ResourcesPage() {
  const items = (await getPublicResources()).map(({ id, title, description, contents, pages, bytes }) => ({ id, title, description, contents, pages, bytes }));
  return (
    <>
      <PageHeader title="Free PDFs to study at home"><p>Written in simple English for beginners. Tell us where to reach you, and the download starts straight away.</p></PageHeader>
      <PdfLibrary items={items} />
    </>
  );
}
