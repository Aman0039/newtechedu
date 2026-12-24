import { resourcesDoc } from "@/features/content";
import { pdfResponse, readPdf } from "@/features/pdf-files";
import { isAdmin } from "@/lib/auth";

export async function GET(_request: Request, { params }: RouteContext<"/api/admin/pdf/[id]">) {
  if (!(await isAdmin())) return new Response("Sign in first", { status: 401 });
  const { id } = await params;
  const resource = (await resourcesDoc.fresh()).find((item) => item.id === id);
  const body = resource && (await readPdf(resource));
  return resource && body ? pdfResponse(resource, body, true) : new Response("Not found", { status: 404 });
}
