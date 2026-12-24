import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

const first = "browser-test-password", second = "four quiet river stones";

async function signIn(page: Page, password: string) {
  await page.goto("/admin");
  await page.getByLabel("Username").fill("tester");
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}
async function change(page: Page, current: string, next: string, again = next) {
  await page.getByLabel("Current password").fill(current);
  await page.getByLabel("New password", { exact: true }).fill(next);
  await page.getByLabel("New password again").fill(again);
  await page.getByRole("button", { name: "Change password" }).click();
}

test("the admin password can be changed, and other devices are signed out", async ({ page, browser, baseURL }) => {
  await signIn(page, first);
  await expect(page).toHaveURL("/admin/dashboard");
  const other = await (await browser.newContext({ baseURL })).newPage();
  await signIn(other, first);
  await expect(other).toHaveURL("/admin/dashboard");

  await page.getByRole("link", { name: "Change password" }).click();
  await change(page, "wrong password", second); await expect(page.getByText("This is not your current password")).toBeVisible();
  await expect(page.getByLabel("Current password")).toBeFocused();
  await change(page, first, "short"); await expect(page.getByText("Use at least 12 characters")).toBeVisible();
  await change(page, first, second, "something else"); await expect(page.getByText("The two new passwords are not the same")).toBeVisible();
  for (const width of [360, 1366]) {
    await page.setViewportSize({ width, height: 740 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations.map((item) => item.id)).toEqual([]);
  }

  await change(page, first, second);
  await expect(page.getByText("Password changed.")).toBeVisible();
  await page.goto("/admin/leads"); await expect(page).toHaveURL("/admin/leads"); // This device stays signed in.
  await other.goto("/admin/leads"); await expect(other).toHaveURL("/admin");
  expect((await other.request.get("/api/admin/leads")).status()).toBe(401);
  await signIn(other, first); await expect(other.getByText("The username or password is not correct.")).toBeVisible();
  await signIn(other, second); await expect(other).toHaveURL("/admin/dashboard");
  expect(await (await other.request.get("/api/admin/backup")).text()).not.toContain("scrypt:");

  await other.goto("/admin/password"); await change(other, second, first); // Back to the start for the next run.
  await expect(other.getByText("Password changed.")).toBeVisible();
  await other.context().close();
});
