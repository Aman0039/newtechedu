import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { updateDoc } from "@/lib/storage";

/** A stand-in for Vercel's storage. Like the real one, it marks the etag of a compressed file as weak, and refuses a weak one when saving. */
const files = vi.hoisted(() => new Map<string, { body: string; etag: string }>());
vi.mock("@vercel/blob", () => ({
  BlobNotFoundError: class extends Error {}, del: vi.fn(), list: vi.fn(),
  get: async (key: string) => {
    const file = files.get(key);
    return file ? { statusCode: 200, stream: file.body, blob: { etag: `W/${file.etag}`, contentType: "application/json" } } : null;
  },
  put: async (key: string, body: string, { ifMatch }: { ifMatch?: string }) => {
    if (files.get(key)?.etag !== ifMatch) throw new Error("Precondition failed: ETag mismatch");
    files.set(key, { body, etag: `"${Number(files.get(key)?.etag.replaceAll('"', "") ?? 0) + 1}"` });
  },
}));
beforeEach(() => vi.stubEnv("BLOB_READ_WRITE_TOKEN", "test"));
afterEach(() => vi.unstubAllEnvs());

test("a document on Vercel can be saved again and again, however its etag is marked", async () => {
  for (const next of ["one", "two", "three"]) await updateDoc<string[]>("content/list.json", [], (list) => [...list, next]);
  expect(JSON.parse(files.get("content/list.json")!.body)).toEqual(["one", "two", "three"]);
});
