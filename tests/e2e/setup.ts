import { ADMIN_STATE, expect, test as setup } from "./fixtures";

setup("sign in", async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("Username").fill("tester");
  await page.getByLabel("Password", { exact: true }).fill("browser-test-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.context().storageState({ path: ADMIN_STATE });
});
