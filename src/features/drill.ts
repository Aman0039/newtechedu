import type { Lead } from "@/lib/schemas";
import { bandOf, dayOf, slotOf, type ActivityEvent, type EventType } from "./analytics";

/** What someone chose in a chart. Every condition that is set must match. */
export interface DrillFilter { title: string; type?: EventType; /** Calendar day in India */ day?: string; /** Day of the week and part of the day, as in the busiest-times map */ slot?: [number, number]; /** PDF id or topic */ subject?: string; /** Score range */ band?: number; course?: string; status?: Lead["status"] }
export type Person = Pick<Lead, "id" | "kind" | "name" | "phone" | "course" | "resourceTitle" | "createdAt" | "status">;
export type Activity = ActivityEvent;

export const stages = [
  { status: "new", name: "Waiting for a call", colour: "var(--stage-new)" }, { status: "contacted", name: "Contacted", colour: "var(--stage-contacted)" }, { status: "closed", name: "Closed", colour: "var(--stage-closed)" },
] as const;
export const stageOf = (status: Lead["status"]) => stages.find((stage) => stage.status === status)!;

/** The activity and the people behind one part of a chart, newest first. */
export function drill(filter: DrillFilter, events: Activity[], people: Person[], pdfTitle: (id: string) => string) {
  const inTime = (at: number) => (!filter.day || dayOf(at) === filter.day) && (!filter.slot || String(slotOf(at)) === String(filter.slot));
  const aboutPeople = !!filter.course || !!filter.status; // Activity is counted without names, so it has no course or status.
  const found = aboutPeople ? [] : events.filter((event) => inTime(event.at) && (!filter.type || event.type === filter.type) && (!filter.subject || event.subject === filter.subject) && (filter.band === undefined || (event.total > 0 && bandOf(event) === filter.band)));
  const named = filter.type === "test" || filter.band !== undefined ? [] : people.filter((person) => inTime(Date.parse(person.createdAt)) && (!filter.type || person.kind === filter.type) && (!filter.subject || person.resourceTitle === pdfTitle(filter.subject)) && (!filter.course || person.course === filter.course) && (!filter.status || person.status === filter.status));
  const tests = found.filter((event) => event.type === "test" && event.total > 0).sort((a, b) => b.at - a.at);
  const count = (type: EventType) => found.filter((event) => event.type === type).length;
  const pdfs = count("pdf");
  return {
    people: [...named].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), tests, events: found, pdfs, enquiries: count("enquiry"),
    average: tests.length ? Math.round((tests.reduce((sum, test) => sum + test.score / test.total, 0) / tests.length) * 100) : null,
    /** Downloads by someone who had already filled in the form, or whose contact was deleted. */
    unnamed: aboutPeople ? 0 : Math.max(0, pdfs - named.filter((person) => person.kind === "pdf").length),
  };
}

export function tally<T>(items: T[], nameOf: (item: T) => string) {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(nameOf(item), (counts.get(nameOf(item)) ?? 0) + 1);
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}
