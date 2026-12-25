import "server-only";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { refresh } from "@/lib/refresh";
import { getStore, readDoc, updateDoc } from "@/lib/storage";
import { leadSchema, type Lead } from "@/lib/schemas";
import { monthOf } from "./analytics";

// The id contains the month and time, so it leads straight to the file and sorts by date.
const LEAD_ID = /^(\d{4}-\d{2})_(\d{13})_[a-f0-9]{8}$/;
const keyOf = (id: string) => {
  const match = LEAD_ID.exec(id);
  if (!match) throw new Error("Invalid contact id");
  return `leads/${match[1]}/${id}.json`;
};

export async function saveLead(input: Omit<Lead, "id" | "createdAt" | "status">) {
  const now = Date.now();
  const lead: Lead = { ...input, id: `${monthOf(now)}_${now}_${randomUUID().slice(0, 8)}`, createdAt: new Date(now).toISOString(), status: "new" };
  await getStore().write(keyOf(lead.id), JSON.stringify(lead));
  return lead;
}

/** Once per page: listing files is what the free storage plan counts most strictly. */
const listLeadIds = cache(async () =>
  (await getStore().list("leads/")).map((key) => key.split("/").pop()!.replace(/\.json$/, "")).filter((id) => LEAD_ID.test(id)).sort().reverse());

const tagOf = (id: string) => `lead:${id}`;

/** Each contact is cached on its own, so opening the list does not re-read every file. */
const readLead = (id: string) => unstable_cache(async () => {
  const stored = await getStore().read(keyOf(id));
  const parsed = stored && leadSchema.safeParse(JSON.parse(stored.body.toString("utf8")));
  return parsed?.success ? parsed.data : null;
}, ["lead", id], { tags: [tagOf(id)], revalidate: 86400 })();

async function readLeads(ids: string[]) {
  const leads: Lead[] = [];
  for (let index = 0; index < ids.length; index += 20) {
    const batch = await Promise.all(ids.slice(index, index + 20).map(readLead));
    leads.push(...batch.filter((lead) => lead !== null));
  }
  return leads;
}

export const getAllLeads = async () => readLeads(await listLeadIds());
export const getRecentLeads = async (count: number) => readLeads((await listLeadIds()).slice(0, count));

export const getLeadsSince = async (from: number) => readLeads((await listLeadIds()).filter((id) => Number(id.split("_")[1]) >= from));

export async function setLeadStatus(id: string, status: Lead["status"]) {
  const key = keyOf(id);
  const { data } = await readDoc<Lead | null>(key, null);
  if (!data) throw new Error("This contact no longer exists");
  await updateDoc<Lead>(key, data, (lead) => ({ ...lead, status }));
  refresh(tagOf(id));
}
export async function deleteLead(id: string) {
  await getStore().remove(keyOf(id));
  refresh(tagOf(id));
}
