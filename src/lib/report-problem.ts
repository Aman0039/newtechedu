import type { browserAreas } from "@/features/problems";

const told = new Set<string>();

/** Tells the server about a problem in this browser, for the admin's Logs page. Each one once per visit, five at most, and never with what the visitor typed. */
export function reportProblem(area: (typeof browserAreas)[number], message: string) {
  const key = `${area}|${message}`;
  if (!message || told.has(key) || told.size >= 5) return;
  told.add(key);
  void fetch("/api/log", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify({ area, message: message.slice(0, 500), page: window.location.pathname, device: window.matchMedia("(pointer: coarse)").matches ? "Phone" : "Computer" }) }).catch(() => undefined);
}
