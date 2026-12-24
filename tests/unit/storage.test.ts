import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";
import { ConflictError, createLocalStore, getStore, readDoc, updateDoc } from "@/lib/storage";

let folder: string;
beforeAll(async () => { folder = await mkdtemp(path.join(tmpdir(), "nt-")); process.env.DATA_DIR = folder; delete process.env.BLOB_READ_WRITE_TOKEN; delete process.env.BLOB_STORE_ID; delete process.env.VERCEL; });
afterAll(() => rm(folder, { recursive: true, force: true }));

test("reads the starter version until something is saved", async () => {
  expect((await readDoc("content/a.json", [1])).data).toEqual([1]);
  await updateDoc("content/a.json", [1], (list) => [...list, 2]);
  expect((await readDoc("content/a.json", [1])).data).toEqual([1, 2]);
});
test("simultaneous edits are all kept", async () => {
  await Promise.all([1, 2, 3, 4].map((n) => updateDoc<number[]>("content/race.json", [], (list) => [...list, n])));
  expect((await readDoc<number[]>("content/race.json", [])).data.sort()).toEqual([1, 2, 3, 4]);
});
test("a stale copy cannot overwrite a newer one", async () => {
  const store = createLocalStore(folder);
  await store.write("content/b.json", "1");
  const old = await store.read("content/b.json");
  await store.write("content/b.json", "2", { ifMatch: old!.etag });
  await expect(store.write("content/b.json", "3", { ifMatch: old!.etag })).rejects.toBeInstanceOf(ConflictError);
  await expect(store.write("content/b.json", "3")).rejects.toBeInstanceOf(ConflictError);
});
test.each(["../.env", "content/../../.env", "/etc/passwd", "C:\\x", "content//a", ".env"])("rejects the unsafe path %s", async (key) => {
  await expect(createLocalStore(folder).read(key)).rejects.toThrow("Invalid storage key");
});
test("lists by prefix only", async () => {
  await getStore().write("leads/2027-01/a.json", "{}");
  await getStore().write("leads/2027-02/b.json", "{}");
  expect(await getStore().list("leads/2027-01/")).toEqual(["leads/2027-01/a.json"]);
  expect(await getStore().list("nothing/")).toEqual([]);
});
