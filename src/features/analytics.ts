export type EventType = "pdf" | "enquiry" | "test";
export interface ActivityEvent { type: EventType; at: number; /** PDF id or topic */ subject: string; score: number; total: number }

const DAY = 86_400_000;
const IST = 5.5 * 3_600_000;

export const monthOf = (at: number) => new Date(at).toISOString().slice(0, 7);
export function monthsBetween(from: number, to: number) {
  const months: string[] = [];
  const cursor = new Date(`${monthOf(from)}-01T00:00:00Z`);
  while (cursor.getTime() <= to) { months.push(cursor.toISOString().slice(0, 7)); cursor.setUTCMonth(cursor.getUTCMonth() + 1); }
  return months;
}

export const eventKey = (event: ActivityEvent, id: string) =>
  `events/${monthOf(event.at)}/${event.at}_${event.type}_${event.subject.replace(/[^a-zA-Z0-9-]/g, "-")}_${event.score}_${event.total}_${id}`;

export function parseEventKey(key: string): ActivityEvent | null {
  const match = /^events\/[\d-]+\/(\d+)_(pdf|enquiry|test)_([a-zA-Z0-9-]+)_(\d+)_(\d+)_/.exec(key);
  return match ? { at: Number(match[1]), type: match[2] as EventType, subject: match[3]!, score: Number(match[4]), total: Number(match[5]) } : null;
}

/** Calendar day in India. */
export const dayOf = (at: number) => new Date(at + IST).toISOString().slice(0, 10);
export const startOfDay = (at: number) => Date.parse(`${dayOf(at)}T00:00:00Z`) - IST;

export interface Summary { pdf: number; enquiry: number; test: number; averageScore: number | null }
export function summarise(events: ActivityEvent[]): Summary {
  const count = (type: EventType) => events.filter((event) => event.type === type).length;
  const tests = events.filter((event) => event.type === "test" && event.total > 0);
  return {
    pdf: count("pdf"), enquiry: count("enquiry"), test: count("test"),
    averageScore: tests.length ? Math.round((tests.reduce((sum, event) => sum + event.score / event.total, 0) / tests.length) * 100) : null,
  };
}

/** Three-hour parts of the day in the busiest-times map. */
export const DAY_PARTS = 8;
export const SCORE_BANDS = ["0–19", "20–39", "40–59", "60–79", "80–100"];
/** Day of the week from Monday, and part of the day, in India. */
export const slotOf = (at: number): [number, number] => { const local = new Date(at + IST); return [(local.getUTCDay() + 6) % 7, Math.floor(local.getUTCHours() / 3)]; };
export const bandOf = ({ score, total }: { score: number; total: number }) => Math.min(SCORE_BANDS.length - 1, Math.floor((score / total) * SCORE_BANDS.length));

function perDay(events: ActivityEvent[], from: number, days: number) {
  const daily = Array.from({ length: days }, (_, index) => ({ day: dayOf(from + index * DAY), pdf: 0, enquiry: 0, test: 0 }));
  const byDay = new Map(daily.map((entry) => [entry.day, entry]));
  for (const event of events) { const entry = byDay.get(dayOf(event.at)); if (entry) entry[event.type] += 1; }
  return daily;
}

export function buildReport(events: ActivityEvent[], days: number, now: number) {
  const to = startOfDay(now) + DAY;
  const from = to - days * DAY;
  const current = events.filter((event) => event.at >= from && event.at < to);
  const previous = events.filter((event) => event.at >= from - days * DAY && event.at < from);
  const daily = perDay(current, from, days);

  const pdfs = new Map<string, number>();
  const topics = new Map<string, { tests: number; ratio: number }>();
  const week = Array.from({ length: 7 }, () => new Array<number>(DAY_PARTS).fill(0)); // Monday first, India time
  const scores = new Array<number>(SCORE_BANDS.length).fill(0);
  for (const event of current) {
    const [weekday, part] = slotOf(event.at);
    week[weekday]![part]! += 1;
    if (event.type === "pdf") pdfs.set(event.subject, (pdfs.get(event.subject) ?? 0) + 1);
    if (event.type === "test" && event.total > 0) {
      const entry = topics.get(event.subject) ?? { tests: 0, ratio: 0 };
      scores[bandOf(event)]! += 1;
      topics.set(event.subject, { tests: entry.tests + 1, ratio: entry.ratio + event.score / event.total });
    }
  }
  return {
    current: summarise(current), previous: summarise(previous), daily, dailyBefore: perDay(previous, from - days * DAY, days), week, scores, from, to, events: current,
    topPdfs: [...pdfs].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count).slice(0, 5),
    topics: [...topics].map(([slug, entry]) => ({ slug, tests: entry.tests, average: Math.round((entry.ratio / entry.tests) * 100) })).sort((a, b) => a.average - b.average),
  };
}
export type Report = ReturnType<typeof buildReport>;
