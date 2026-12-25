import { ADMIN_STATE, expect, test } from "./fixtures";

const panel = ["dashboard", "leads", "notices", "questions", "resources", "profile", "password", "logs"].map((name) => `/admin/${name}`);

test("signed-out visitors reach no admin page or API", async ({ page, request, context, baseURL }) => {
  for (const path of panel) { await page.goto(path); await expect(page).toHaveURL("/admin"); }
  await context.addCookies([{ name: "nt_admin", value: "eyJhbGciOiJub25lIn0.eyJyb2xlIjoiYWRtaW4ifQ.", url: baseURL! }]);
  await page.goto("/admin/leads"); await expect(page).toHaveURL("/admin");
  for (const path of ["/api/admin/leads", "/api/admin/backup", "/api/admin/pdf/new-tech-study-guide"]) expect((await request.get(path)).status(), path).toBe(401);
  for (const path of ["/api/admin/upload", "/api/admin/photo"]) expect((await request.post(path, { data: "x", headers: { origin: baseURL! } })).status(), path).toBe(401);
});

test("an admin action replayed without the session changes nothing", async ({ browser, baseURL, playwright }) => {
  const admin = await browser.newContext({ storageState: ADMIN_STATE, baseURL });
  const page = await admin.newPage();
  await page.goto("/admin/notices");
  await page.getByRole("button", { name: "New notice" }).click();
  await page.getByLabel("Title").fill("Replay target");
  await page.getByLabel("Message").fill("Saved by the real admin.");
  await page.getByRole("button", { name: "Next" }).click();
  const sent = page.waitForRequest((request) => request.method() === "POST" && !!request.headers()["next-action"]);
  await page.getByRole("button", { name: "Save as draft" }).click();
  const original = await sent;
  await expect(page.getByText("Draft saved")).toBeVisible();
  const stranger = await playwright.request.newContext({ baseURL });
  const { "next-action": action, "content-type": type } = original.headers();
  const body = original.postData()!.replace("Replay target", "Hacked notice");
  expect(body).toContain("Hacked notice");
  await stranger.post("/admin/notices", { headers: { "next-action": action!, "content-type": type!, origin: baseURL! }, data: body, maxRedirects: 0 });
  await stranger.post("/", { headers: { "next-action": action!, "content-type": type!, origin: baseURL! }, data: body, maxRedirects: 0 });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Replay target" })).toBeVisible();
  await expect(page.getByText("Hacked notice")).toHaveCount(0);
  await admin.close();
});

test("wrong details are refused without saying which, then limited", async ({ page }) => {
  await page.goto("/admin");
  const attempt = async (username: string, password: string) => {
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
  };
  await attempt("tester", "wrong"); await expect(page.getByText("The username or password is not correct.")).toBeVisible();
  await attempt("nobody", "browser-test-password"); await expect(page.getByText("The username or password is not correct.")).toBeVisible();
  for (let index = 0; index < 7; index++) await attempt("tester", "wrong");
  await expect(page.getByText("Too many attempts")).toBeVisible();
  await attempt("tester", "browser-test-password"); await expect(page.getByText("Too many attempts")).toBeVisible();
});

test("signing out ends access", async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("Username").fill("tester");
  await page.getByLabel("Password", { exact: true }).fill("browser-test-password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text");
  await page.keyboard.press("Tab"); await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/admin/dashboard");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/admin");
  await page.goto("/admin/leads"); await expect(page).toHaveURL("/admin");
});
