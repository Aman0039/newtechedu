import "server-only";
import { headers } from "next/headers";

const hits = new Map<string, { count: number; resetAt: number }>();

/**
 * Best-effort limit held in memory by each server instance. The Vercel Firewall
 * rule described in the README is the limit that covers all instances.
 */
export async function allowRequest(name: string, limit: number, windowSeconds: number) {
  const now = Date.now();
  if (hits.size > 5000) for (const [key, entry] of hits) if (entry.resetAt < now) hits.delete(key);
  const id = `${name}:${await clientAddress()}`;
  const entry = hits.get(id);
  if (!entry || entry.resetAt < now) {
    hits.set(id, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

async function clientAddress() {
  const list = await headers();
  return list.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/** Route handlers have no built-in origin check, unlike Server Actions. */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}
