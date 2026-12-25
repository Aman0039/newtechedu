import { z } from "zod";
import { recordProblem } from "@/features/logs";
import { browserAreas } from "@/features/problems";
import { allowRequest, isSameOrigin } from "@/lib/request";

const report = z.object({ area: z.enum(browserAreas), message: z.string().trim().min(1).max(500), page: z.string().regex(/^\/[\w/.-]*$/).max(120).optional(), device: z.enum(["Phone", "Computer"]).optional() });

/** Problems that happened in a visitor's browser. Anyone can send one, so it is small, checked and limited. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  if (!(await allowRequest("log", 10, 600))) return new Response(null, { status: 429 });
  if (Number(request.headers.get("content-length") ?? 0) > 4000) return new Response(null, { status: 413 });
  const parsed = report.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  await recordProblem(parsed.data, "browser");
  return new Response(null, { status: 204 });
}
