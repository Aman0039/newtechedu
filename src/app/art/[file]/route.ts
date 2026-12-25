import { drawings, drawingSlugs, type DrawingSlug } from "@/features/courses";
import { courseArt } from "@/features/drawings.mjs";

/** The course drawings as files, written once while the site is being built. LazyDrawing puts them into the page. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => drawingSlugs.map((slug) => ({ file: `${slug}.svg` }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params, name = drawings[file.replace(".svg", "") as DrawingSlug];
  return name ? new Response(courseArt(name), { headers: { "Content-Type": "image/svg+xml; charset=utf-8" } }) : new Response(null, { status: 404 });
}
