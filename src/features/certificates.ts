import "server-only";
import { JWT } from "google-auth-library";

export interface Certificate { number: string; name: string; father: string; course: string; issued: string }

/** Certificate numbers are digits only. Anything else never reaches the sheet. */
export const cleanNumber = (input: string) => { const digits = input.replace(/\s/g, ""); return /^\d{4,12}$/.test(digits) ? digits : null; };

/** "Ramesh Kumar" -> "R•••• K••••": enough to recognise, not enough to collect. */
export const maskName = (name: string) => name.trim().split(/\s+/).filter(Boolean).map((part) => `${[...part][0]}••••`).join(" ");

export function formatIssueDate(value: unknown): string {
  if (value == null || value === "") return "Not recorded";
  const match = /^Date\((\d+),(\d+),(\d+)/.exec(String(value));
  return match ? `${match[3]!.padStart(2, "0")}-${String(Number(match[2]) + 1).padStart(2, "0")}-${match[1]}` : String(value);
}

/** Columns: A certificate no., B registration no., C student, D father, E course, F issue date, G address (never returned). */
export function pickCertificate(rows: unknown[][], number: string): Certificate | null {
  const row = rows.find((cells) => String(cells[0] ?? "").trim() === number);
  if (!row) return null;
  const text = (index: number) => String(row[index] ?? "").trim();
  return { number, name: text(2), father: maskName(text(3)), course: text(4), issued: formatIssueDate(row[5]) };
}

async function readPrivateSheet(sheetId: string, sheetName: string, email: string, key: string) {
  const client = new JWT({ email, key: Buffer.from(key, "base64").toString("utf8"), scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"] });
  const range = encodeURIComponent(`'${sheetName.replace(/'/g, "''")}'!A:F`);
  const { data } = await client.request<{ values?: unknown[][] }>({ url: `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}`, timeout: 10_000 });
  return data.values ?? [];
}

/** Used only until the service account is set up. */
async function readLinkSharedSheet(sheetId: string, sheetName: string, number: string) {
  const query = encodeURIComponent(`SELECT A, B, C, D, E, F WHERE A = ${number} LIMIT 1`);
  const response = await fetch(`https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}&tq=${query}`, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
  const body = /setResponse\(([\s\S]*)\);?\s*$/.exec(await response.text())?.[1];
  if (!response.ok || !body) throw new Error("The certificate sheet could not be read");
  const result = JSON.parse(body) as { status: string; table?: { rows: { c: ({ v: unknown } | null)[] }[] } };
  if (result.status !== "ok" || !result.table) throw new Error("The certificate sheet rejected the request");
  return result.table.rows.map((row) => row.c.map((entry) => entry?.v ?? ""));
}

export async function findCertificate(number: string) {
  const { GOOGLE_SHEET_ID: id, GOOGLE_SHEET_NAME: name, GOOGLE_SERVICE_ACCOUNT_EMAIL: email, GOOGLE_PRIVATE_KEY_BASE64: key } = process.env;
  if (!id || !name) throw new Error("GOOGLE_SHEET_ID and GOOGLE_SHEET_NAME are not set");
  const rows = email && key ? await readPrivateSheet(id, name, email, key) : await readLinkSharedSheet(id, name, number);
  return pickCertificate(rows, number);
}
