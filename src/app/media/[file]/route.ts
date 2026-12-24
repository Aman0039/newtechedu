import { getStore } from "@/lib/storage";

/** Serves uploaded photos only. PDFs and contacts are never reachable from here. */
export async function GET(_request: Request, { params }: RouteContext<"/media/[file]">) {
  const { file } = await params;
  if (!/^[a-f0-9-]{36}\.webp$/.test(file)) return new Response("Not found", { status: 404 });
  const stored = await getStore().read(`files/images/${file}`);
  if (!stored) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(stored.body), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
