import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hashPassword, verifyPassword } from "./password";
import { readToken, signToken } from "./tokens";
import { SESSION_COOKIE } from "./constants";

const HOURS = 8;
const digest = (value: string) => createHash("sha256").update(value).digest();

let decoy: Promise<string> | undefined;

export async function checkCredentials(username: string, password: string) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const storedHash = process.env.ADMIN_PASSWORD_HASH;
  if (!expectedUser || !storedHash) throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD_HASH are not set");
  const userOk = timingSafeEqual(digest(username), digest(expectedUser));
  // Always do the slow hash, so a wrong username takes as long as a wrong password.
  const passwordOk = await verifyPassword(password, userOk ? storedHash : await (decoy ??= hashPassword("decoy")));
  return userOk && passwordOk;
}

export async function startSession() {
  (await cookies()).set(SESSION_COOKIE, await signToken("admin-session", { role: "admin" }, `${HOURS}h`), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isAdmin() {
  const payload = await readToken("admin-session", (await cookies()).get(SESSION_COOKIE)?.value);
  return payload?.role === "admin";
}

/** Call first in every admin page and admin action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}
