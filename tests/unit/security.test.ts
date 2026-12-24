import { execFileSync } from "node:child_process";
import { beforeAll, expect, test } from "vitest";
import { toCsv } from "@/lib/csv";
import { hashPassword, verifyPassword } from "@/lib/password";
import { readToken, signToken } from "@/lib/tokens";

beforeAll(() => { process.env.SESSION_SECRET = "unit-test-secret-that-is-long-enough-123"; });

test("password hashes verify only the right password and are .env safe", async () => {
  const hash = await hashPassword("correct horse battery");
  expect(hash).not.toMatch(/[$#\s"']/);
  expect(await verifyPassword("correct horse battery", hash)).toBe(true);
  expect(await verifyPassword("wrong", hash)).toBe(false);
  expect(await verifyPassword("anything", "")).toBe(false);
});
test("the admin:password script makes hashes the site accepts", async () => {
  const output = execFileSync("node", ["scripts/admin-password.mjs", "my-own-password-1"], { encoding: "utf8" });
  expect(await verifyPassword("my-own-password-1", /ADMIN_PASSWORD_HASH=(\S+)/.exec(output)![1]!)).toBe(true);
});
test("tokens work only for their own purpose, unchanged and in time", async () => {
  const token = await signToken("pdf-download", { resource: "x" }, "10m");
  expect((await readToken("pdf-download", token))?.resource).toBe("x");
  expect(await readToken("admin-session", token)).toBeNull();
  expect(await readToken("pdf-download", token.slice(0, -3) + "abc")).toBeNull();
  expect(await readToken("pdf-download", await signToken("pdf-download", {}, "-1s"))).toBeNull();
  expect(await readToken("pdf-download", undefined)).toBeNull();
});
test("spreadsheet formulas in contact details are neutralised", () => {
  expect(toCsv([['=HYPERLINK("x")', "+91987", "Asha, K"]])).toBe('\uFEFF"\'=HYPERLINK(""x"")","\'+91987","Asha, K"');
});
