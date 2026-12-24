import { courses } from "@/features/courses";
import { courseArt } from "@/features/drawings.mjs";

/** The course drawings as files, written once while the site is being built. LazyDrawing puts them into the page. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => courses.map(({ slug }) => ({ file: `${slug}.svg` }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params, course = courses.find(({ slug }) => file === `${slug}.svg`);
  return course ? new Response(courseArt(course.name), { headers: { "Content-Type": "image/svg+xml; charset=utf-8" } }) : new Response(null, { status: 404 });
}
