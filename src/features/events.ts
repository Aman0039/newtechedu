import "server-only";
import { randomUUID } from "node:crypto";
import { getStore } from "@/lib/storage";
import { eventKey, monthsBetween, parseEventKey, type ActivityEvent } from "./analytics";

/** The file name holds the data, so the dashboard only needs to list files, not open them. */
export async function recordEvent(event: Omit<ActivityEvent, "at">) {
  try {
    await getStore().write(eventKey({ ...event, at: Date.now() }, randomUUID().slice(0, 8)), "1", { contentType: "text/plain" });
  } catch (error) {
    // Analytics must never stop a visitor from getting what they asked for.
    console.error("Could not record activity", error instanceof Error ? error.message : error);
  }
}

export async function readEvents(from: number, to: number) {
  const keys = (await Promise.all(monthsBetween(from, to).map((month) => getStore().list(`events/${month}/`)))).flat();
  return keys.map(parseEventKey).filter((event): event is ActivityEvent => !!event && event.at >= from && event.at < to);
}
