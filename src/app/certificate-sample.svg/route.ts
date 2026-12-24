import { readFile } from "node:fs/promises";
import path from "node:path";
import { certificateFonts, certificateSvg } from "@/features/certificate-art";
import { site } from "@/features/site";

/** Drawn once, while the site is being built. */
export const dynamic = "force-static";

export async function GET() {
  const fonts = await Promise.all(certificateFonts.map(async ([family, weight, file]) => ({ family, weight, base64: await readFile(path.join(process.cwd(), "public/fonts", `${file}.woff2`), "base64") })));
  const svg = certificateSvg({ name: "Student Name", course: "Course Name", number: "12345", issued: "DD-MM-YYYY" }, { host: new URL(site.url).host, fonts });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8" } });
}
