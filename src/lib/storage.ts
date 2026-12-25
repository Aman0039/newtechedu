import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { BlobNotFoundError, del, get, list, put } from "@vercel/blob";

/**
 * The only module that touches stored data. On Vercel it uses one private Blob
 * store; on a developer machine it uses the git-ignored `.data` folder.
 */
export interface StoredFile { body: Buffer; etag: string; contentType: string }
export interface WriteOptions { contentType?: string; /** Overwrite only if the stored copy still has this etag. */ ifMatch?: string }
export interface Store {
  kind: "blob" | "local" | "none";
  read(key: string): Promise<StoredFile | null>;
  /** Without `ifMatch` the write fails if the key already exists. */
  write(key: string, body: Buffer | string, options?: WriteOptions): Promise<void>;
  remove(key: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
}

export class ConflictError extends Error { constructor() { super("This was changed somewhere else. Reload and try again."); } }
export class StorageUnavailableError extends Error { constructor() { super("Storage is not connected. Add a private Blob store to this project in Vercel."); } }

const KEY = /^(?:[a-z0-9][a-zA-Z0-9._-]*\/)*[a-z0-9][a-zA-Z0-9._-]*$/;
function assertKey(key: string) {
  if (!KEY.test(key) || key.includes("..")) throw new Error("Invalid storage key");
}

const TYPES: Record<string, string> = { ".json": "application/json", ".pdf": "application/pdf", ".webp": "image/webp" };
const typeOf = (key: string) => TYPES[path.extname(key)] ?? "application/octet-stream";

/** A file that was compressed on its way here has its etag marked as weak: W/"abc". Only the plain "abc" is accepted when saving. */
const strong = (etag: string) => etag.replace(/^W\//, "");

// Left alone, the storage library keeps trying for many minutes when Vercel does not answer. A visitor should not wait for that.
const patience = (key: string) => AbortSignal.timeout(/\.(pdf|webp)$/.test(key) ? 45_000 : 6_000);

const blobStore: Store = {
  kind: "blob",
  async read(key) {
    assertKey(key);
    try {
      const result = await get(key, { access: "private", useCache: false, abortSignal: patience(key), headers: { "accept-encoding": "identity" } });
      if (!result || result.statusCode !== 200) return null;
      const body = Buffer.from(await new Response(result.stream).arrayBuffer());
      return { body, etag: strong(result.blob.etag), contentType: result.blob.contentType };
    } catch (error) {
      if (error instanceof BlobNotFoundError) return null;
      throw error;
    }
  },
  async write(key, body, options = {}) {
    assertKey(key);
    const abortSignal = patience(key);
    try {
      await put(key, body, {
        abortSignal,
        access: "private", contentType: options.contentType ?? typeOf(key), addRandomSuffix: false, cacheControlMaxAge: 60,
        ...(options.ifMatch ? { allowOverwrite: true, ifMatch: options.ifMatch } : { allowOverwrite: false }),
      });
    } catch (error) {
      if (abortSignal.aborted) throw new Error("The storage did not answer in time");
      // A changed etag or an existing key both mean someone else wrote first.
      const current = await this.read(key).catch(() => null);
      if (current && current.etag !== options.ifMatch) throw new ConflictError();
      throw error;
    }
  },
  async remove(key) { assertKey(key); await del(key); },
  async list(prefix) {
    const keys: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix, cursor, limit: 1000 });
      keys.push(...page.blobs.map((blob) => blob.pathname));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return keys;
  },
};

const etagOf = (body: Buffer) => createHash("sha1").update(body).digest("hex");
const isMissing = (error: unknown) => (error as NodeJS.ErrnoException)?.code === "ENOENT";

/** On Windows, OneDrive or an antivirus can hold a file for a moment, so try again for up to two seconds. */
async function replaceFile(from: string, to: string) {
  for (let attempt = 1; ; attempt++) {
    try { return await rename(from, to); } catch (error) {
      if (attempt === 10 || !["EPERM", "EACCES", "EBUSY"].includes((error as NodeJS.ErrnoException).code ?? "")) { await rm(from, { force: true }); throw error; }
      await new Promise((done) => setTimeout(done, attempt * 45));
    }
  }
}

export function createLocalStore(root: string): Store {
  let queue: Promise<unknown> = Promise.resolve();
  const exclusive = <T>(task: () => Promise<T>): Promise<T> => {
    const run = queue.then(task, task);
    queue = run.catch(() => undefined);
    return run;
  };
  const file = (key: string) => { assertKey(key); return path.join(/*turbopackIgnore: true*/ root, ...key.split("/")); };

  const store: Store = {
    kind: "local",
    async read(key) {
      try {
        const body = await readFile(file(key));
        return { body, etag: etagOf(body), contentType: typeOf(key) };
      } catch (error) {
        if (isMissing(error)) return null;
        throw error;
      }
    },
    write: (key, body, options = {}) => exclusive(async () => {
      const target = file(key);
      const current = await store.read(key);
      if ((current?.etag ?? undefined) !== options.ifMatch) throw new ConflictError();
      await mkdir(path.dirname(target), { recursive: true });
      const temporary = `${target}.${randomUUID()}.tmp`;
      await writeFile(temporary, body);
      await replaceFile(temporary, target);
    }),
    remove: (key) => exclusive(() => rm(file(key), { force: true, maxRetries: 5, retryDelay: 100 })),
    async list(prefix) {
      const walk = async (folder: string): Promise<string[]> => {
        const entries = await readdir(folder, { withFileTypes: true }).catch((error) => { if (isMissing(error)) return []; throw error; });
        const nested = await Promise.all(entries.map((entry) => {
          const full = path.join(folder, entry.name);
          return entry.isDirectory() ? walk(full) : Promise.resolve([full]);
        }));
        return nested.flat();
      };
      const start = path.join(/*turbopackIgnore: true*/ root, ...prefix.split("/").slice(0, -1));
      if (!(await stat(start).catch(() => null))) return [];
      return (await walk(start))
        .map((full) => path.relative(root, full).split(path.sep).join("/"))
        .filter((key) => key.startsWith(prefix) && !key.endsWith(".tmp"))
        .sort();
    },
  };
  return store;
}

const noStore: Store = {
  kind: "none",
  read: async () => null,
  write: async () => { throw new StorageUnavailableError(); },
  remove: async () => { throw new StorageUnavailableError(); },
  list: async () => [],
};

let local: Store | undefined;
export function getStore(): Store {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return blobStore;
  if (process.env.VERCEL) return noStore;
  return (local ??= createLocalStore(path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.DATA_DIR ?? ".data")));
}

/** Reads a JSON document, or its starter version from the repo if it was never saved. */
export async function readDoc<T>(key: string, seed: T): Promise<{ data: T; etag?: string }> {
  const stored = await getStore().read(key);
  if (!stored) return { data: seed };
  return { data: JSON.parse(stored.body.toString("utf8")) as T, etag: stored.etag };
}

/** Read, change, write. Retries when another save lands in between, so no edit is lost. */
export async function updateDoc<T>(key: string, seed: T, change: (current: T) => T): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const { data, etag } = await readDoc(key, seed);
    const next = change(structuredClone(data));
    try {
      await getStore().write(key, JSON.stringify(next, null, 2), { ifMatch: etag });
      return next;
    } catch (error) {
      if (!(error instanceof ConflictError) || attempt >= 4) throw error;
    }
  }
}
