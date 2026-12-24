import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hashPassword, verifyPassword } from "./password";
import { readToken, signToken } from "./tokens";
import { SESSION_COOKIE } from "./constants";
import { readDoc, updateDoc } from "./storage";

const HOURS = 8;
const digest = (value: string) => createHash("sha256").update(value).digest();

/**
 * The first password is ADMIN_PASSWORD_HASH. One changed in the panel is kept, hashed, in private storage and used instead.
 * It counts only while ADMIN_PASSWORD_HASH is still the one it replaced, so a new value there always wins: the way back in
 * for someone who forgot the password.
 */
interface ChangedPassword { hash: string; replaces: string; changedAt: string }
const PASSWORD_KEY = "private/admin-password.json";
const fingerprint = (hash: string) => digest(hash).toString("base64url").slice(0, 22);

/** Read once per request. If storage fails this throws, because the old password must not quietly work again. */
const passwordHash = cache(async () => {
  const first = process.env.ADMIN_PASSWORD_HASH;
  if (!first) throw new Error("ADMIN_PASSWORD_HASH is not set");
  const { data } = await readDoc<ChangedPassword | null>(PASSWORD_KEY, null);
  return data?.replaces === fingerprint(first) ? data.hash : first;
});

let decoy: Promise<string> | undefined;

export async function checkCredentials(username: string, password: string) {
  const expectedUser = process.env.ADMIN_USERNAME;
  if (!expectedUser) throw new Error("ADMIN_USERNAME is not set");
  const storedHash = await passwordHash();
  const userOk = timingSafeEqual(digest(username), digest(expectedUser));
  // Always do the slow hash, so a wrong username takes as long as a wrong password.
  const passwordOk = await verifyPassword(password, userOk ? storedHash : await (decoy ??= hashPassword("decoy")));
  return userOk && passwordOk;
}

/** Saves the new password, signs out every device, and keeps this one signed in. False when the current password is wrong. */
export async function changePassword(current: string, next: string) {
  if (!(await verifyPassword(current, await passwordHash()))) return false;
  const hash = await hashPassword(next), replaces = fingerprint(process.env.ADMIN_PASSWORD_HASH!);
  await updateDoc<ChangedPassword | null>(PASSWORD_KEY, null, () => ({ hash, replaces, changedAt: new Date().toISOString() }));
  await startSession(hash);
  return true;
}

/** The session names the password it was opened with, so it ends when that password is changed. */
export async function startSession(hash?: string) {
  (await cookies()).set(SESSION_COOKIE, await signToken("admin-session", { role: "admin", password: fingerprint(hash ?? (await passwordHash())) }, `${HOURS}h`), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isAdmin() {
  const payload = await readToken("admin-session", (await cookies()).get(SESSION_COOKIE)?.value);
  return payload?.role === "admin" && payload.password === fingerprint(await passwordHash());
}

/** Call first in every admin page and admin action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}
