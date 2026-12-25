import type { NextRequest } from "next/server";
import { getPublicResources } from "@/features/content";
import { recordProblem } from "@/features/logs";
import { pdfResponse, readPdf } from "@/features/pdf-files";
import { readToken } from "@/lib/tokens";

export async function GET(request: NextRequest) {
  const payload = await readToken("pdf-download", request.nextUrl.searchParams.get("token") ?? undefined);
  // A path only, so the visitor stays on the address they came by. The server may know itself by another name.
  if (!payload) return new Response(null, { status: 303, headers: { Location: "/resources?expired=1" } });
  const resource = (await getPublicResources()).find((item) => item.id === payload.resource);
  const body = resource && (await readPdf(resource));
  if (resource && !body) await recordProblem({ area: "pdf", message: `The file of “${resource.title}” is missing.`, page: "/resources" });
  return resource && body ? pdfResponse(resource, body) : new Response("This PDF is no longer available.", { status: 404 });
}
