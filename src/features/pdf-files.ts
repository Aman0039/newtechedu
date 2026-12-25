import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getStore } from "@/lib/storage";
import type { Resource } from "@/lib/schemas";

/** Starter PDFs ship with the code ("seed/name.pdf"); uploads live in the private store. */
export async function readPdf(resource: Resource): Promise<Buffer | null> {
  const seed = /^seed\/([a-z0-9-]+\.pdf)$/.exec(resource.file)?.[1];
  if (seed) return readFile(path.join(process.cwd(), "content", "pdfs", seed)).catch(() => null); // Not every copy of the code has the PDF.
  return (await getStore().read(resource.file))?.body ?? null;
}

export function inspectPdf(body: Buffer) {
  if (body.subarray(0, 5).toString("latin1") !== "%PDF-") return null;
  return { bytes: body.length, pages: body.toString("latin1").match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length ?? 0 };
}

export function pdfResponse(resource: Resource, body: Buffer, inline = false) {
  const name = `${resource.title.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "new-tech"}.pdf`;
  return new Response(new Uint8Array(body), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${name}"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
