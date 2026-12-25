import "server-only";
import { randomUUID } from "node:crypto";
import { unstable_cache } from "next/cache";
import { getStore, readDoc, updateDoc } from "@/lib/storage";
import { monthOf } from "./analytics";
import { groupProblems, markKey, scrub, type MarkState, type Marks, type Problem } from "./problems";

const LOG_KEY = /^logs\/\d{4}-\d{2}\/(\d{13})_[a-f0-9]{8}\.json$/;
const KEEP_DAYS = 60, SHOWN = 200;
const timeOf = (key: string) => Number(LOG_KEY.exec(key)?.[1] ?? 0);

// Each entry is one saved file, and saves are limited on Vercel's free plan. The same problem is written once in ten
// minutes, and one server writes at most thirty an hour, so a broken page or a prankster cannot use them up.
const QUIET = 600_000, HOUR = 3_600_000, MOST = 30;
// Next.js loads this file once for each part of the server, so what was written is kept in one place they all share.
const shared = globalThis as typeof globalThis & { ntLog?: { recent: Map<string, number>; written: number[] } };
const memory = (shared.ntLog ??= { recent: new Map(), written: [] });
const { recent } = memory;

/** Never throws, and never holds up the visitor for long. Problems with the storage itself can only be seen in Vercel's own logs. */
export async function recordProblem({ area, message, page, device }: Omit<Problem, "id" | "at">) {
  const text = scrub(message) || "Unknown problem", now = Date.now(), key = markKey({ area, message: text });
  console.error(`[${area}] ${text}`);
  if (getStore().kind === "none" || now - (recent.get(key) ?? 0) < QUIET) return;
  memory.written = memory.written.filter((at) => now - at < HOUR);
  if (memory.written.length >= MOST) return;
  if (recent.size > 500) recent.clear();
  recent.set(key, now); memory.written.push(now);
  try {
    await getStore().write(`logs/${monthOf(now)}/${now}_${randomUUID().slice(0, 8)}.json`, JSON.stringify({ area, message: text, page: page?.split(/[?#]/)[0]?.slice(0, 120), device }));
  } catch (error) {
    recent.delete(key);
    console.error("The log could not be saved", error instanceof Error ? error.message : error);
  }
}
export const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

const listKeys = async () => (await getStore().list("logs/")).filter((key) => LOG_KEY.test(key)).sort((a, b) => timeOf(b) - timeOf(a));

/** An entry never changes, so it is read from storage only once. */
const read = (key: string) => unstable_cache(async () => {
  const stored = await getStore().read(key);
  return stored ? (JSON.parse(stored.body.toString("utf8")) as Omit<Problem, "id" | "at">) : null;
}, ["log", key], { revalidate: 86_400 })();

/** The newest problems first. Old ones are named in `expired`, for the page to remove afterwards. */
export async function getProblems(now: number) {
  const keys = await listKeys(), oldest = now - KEEP_DAYS * 86_400_000;
  const entries = await Promise.all(keys.filter((key) => timeOf(key) >= oldest).slice(0, SHOWN).map(async (key) => { const entry = await read(key); return entry && { ...entry, id: key, at: new Date(timeOf(key)).toISOString() }; }));
  return { problems: entries.filter((entry): entry is Problem => entry !== null), expired: keys.filter((key) => timeOf(key) < oldest) };
}
/** One small file says which problems the admin has acknowledged or fixed. The entries themselves never change. */
const MARKS = "logs/marks.json";
export const getMarks = async () => (await readDoc<Marks>(MARKS, {})).data;

/** `seen` is when the admin's page was made: a problem that happened after that was not looked at yet. */
export async function markProblem(problem: Pick<Problem, "area" | "message">, state: MarkState, seen: number) {
  const key = markKey(problem), now = Date.now(), oldest = now - KEEP_DAYS * 86_400_000;
  await updateDoc<Marks>(MARKS, {}, (marks) => {
    const kept = Object.entries(marks).filter(([name, mark]) => name !== key && mark.at >= oldest);
    return Object.fromEntries(state === "new" ? kept : [...kept, [key, { state, at: Math.min(seen, now) }]]);
  });
  recent.delete(key); // If it was not really fixed, the next one should be seen at once.
}

/** Problems of the last days that nobody has acknowledged or fixed. */
export async function countNewProblems(now: number, days: number) {
  const [{ problems }, marks] = await Promise.all([getProblems(now), getMarks()]);
  return groupProblems(problems, marks).filter((group) => group.state === "new" && Date.parse(group.at) >= now - days * 86_400_000).length;
}

export async function removeProblems(keys: string[]) {
  for (let at = 0; at < keys.length; at += 20) await Promise.all(keys.slice(at, at + 20).map((key) => getStore().remove(key)));
}
/** Up to a moment ago: a problem that arrives while the admin is reading is kept. */
export async function clearProblems(upTo: number) {
  await removeProblems((await listKeys()).filter((key) => timeOf(key) <= upTo));
  if (Object.keys(await getMarks()).length) await updateDoc<Marks>(MARKS, {}, () => ({}));
  recent.clear(); // If it happens again, it should be seen again.
}
