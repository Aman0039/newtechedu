import { z } from "zod";
import { recordEvent } from "@/features/events";
import { topicSlugs } from "@/features/topics";
import { allowRequest, isSameOrigin } from "@/lib/request";

const result = z.object({ topic: z.enum(topicSlugs), score: z.number().int().min(0), total: z.number().int().min(1).max(50) }).refine((value) => value.score <= value.total);

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  if (!(await allowRequest("practice", 20, 600))) return new Response(null, { status: 429 });
  const parsed = result.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  await recordEvent({ type: "test", subject: parsed.data.topic, score: parsed.data.score, total: parsed.data.total });
  return new Response(null, { status: 204 });
}
