import { randomUUID } from "node:crypto";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { messageOf, recordProblem } from "@/features/logs";
import { inspectPdf } from "@/features/pdf-files";
import { isAdmin } from "@/lib/auth";
import { MAX_PDF_BYTES } from "@/lib/constants";
import { isSameOrigin } from "@/lib/request";
import { getStore } from "@/lib/storage";

const PDF_PATH = /^files\/pdfs\/[a-f0-9-]{36}\.pdf$/;

/**
 * On Vercel the browser sends the PDF straight to Blob and this route only
 * approves it, because functions cannot accept large bodies. Locally the file
 * itself is posted here. The PDF is checked when the entry is saved.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request) || !(await isAdmin())) return Response.json({ error: "Sign in first" }, { status: 401 });
  if (getStore().kind === "blob") {
    try {
      return Response.json(await handleUpload({
        request, body: (await request.json()) as HandleUploadBody,
        onBeforeGenerateToken: async (pathname) => {
          if (!PDF_PATH.test(pathname)) throw new Error("Unexpected file path");
          return { allowedContentTypes: ["application/pdf"], maximumSizeInBytes: MAX_PDF_BYTES, addRandomSuffix: false };
        },
      }));
    } catch (error) {
      await recordProblem({ area: "admin", message: `A PDF could not be uploaded: ${messageOf(error)}` });
      return Response.json({ error: error instanceof Error ? error.message : "Upload failed" }, { status: 400 });
    }
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_PDF_BYTES) return Response.json({ error: "The PDF must be 25 MB or smaller." }, { status: 413 });
  const body = Buffer.from(await request.arrayBuffer());
  if (body.length > MAX_PDF_BYTES || !inspectPdf(body)) return Response.json({ error: "Choose a PDF file of 25 MB or less." }, { status: 400 });
  const pathname = `files/pdfs/${randomUUID()}.pdf`;
  await getStore().write(pathname, body);
  return Response.json({ pathname });
}
