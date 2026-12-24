import type { NextRequest } from "next/server";
import { getPublicResources } from "@/features/content";
import { pdfResponse, readPdf } from "@/features/pdf-files";
import { readToken } from "@/lib/tokens";

export async function GET(request: NextRequest) {
  const payload = await readToken("pdf-download", request.nextUrl.searchParams.get("token") ?? undefined);
  if (!payload) return Response.redirect(new URL("/resources?expired=1", request.url), 303);
  const resource = (await getPublicResources()).find((item) => item.id === payload.resource);
  const body = resource && (await readPdf(resource));
  return resource && body ? pdfResponse(resource, body) : new Response("This PDF is no longer available.", { status: 404 });
}
