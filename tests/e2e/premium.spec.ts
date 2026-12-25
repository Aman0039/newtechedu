import { expect, test } from "./fixtures";

/** The moving parts at the top of each page: they must work by keyboard, never trap the page, and stop when asked. */
test("the course deck turns by button and keyboard, and leads to the full course", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/courses");
  await expect(page.getByRole("link", { name: "See what ADCA+ covers" })).toBeVisible();
  await page.getByRole("button", { name: "Next course" }).click();
  const link = page.getByRole("link", { name: "See what DCA covers" });
  await expect(link).toBeVisible();
  await page.getByRole("group", { name: "Courses", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("link", { name: "See what Tally & GST covers" })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await link.click();
  await expect(page).toHaveURL(/#dca$/);
  await expect.poll(() => page.locator("#dca").evaluate((node) => { const box = node.getBoundingClientRect(); return box.top >= 72 && box.bottom <= innerHeight; })).toBe(true);
});

test("the wheel still scrolls the page over the deck, the question cards and the guide", async ({ page }) => {
  for (const [path, name] of [["/courses", "Courses"], ["/practice", ""], ["/resources", ""]] as const) {
    await page.setViewportSize({ width: 1366, height: 700 });
    await page.goto(path);
    if (name) await page.getByRole("group", { name, exact: true }).hover(); else await page.mouse.move(980, 380);
    await page.mouse.wheel(0, 400);
    await expect.poll(() => page.evaluate(() => window.scrollY), path).toBeGreaterThan(200);
  }
});

test("choosing a goal puts the right courses first and says how many", async ({ page }) => {
  await page.goto("/courses");
  await page.getByText("Work in accounts", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "3 courses fit this goal" })).toBeVisible();
  await expect(page.locator("main h3").first()).toHaveText("Tally & GST");
  await expect(page.getByText("Fits your goal", { exact: true })).toHaveCount(3);
  await expect(page.getByRole("heading", { level: 3, name: "Typing" })).toBeVisible();
  await page.getByText("Pass a typing test", { exact: true }).click();
  await expect(page.locator("main h3").first()).toHaveText("Typing");
});

test("the question cards on the Practice page answer and move on", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/practice");
  await expect(page.getByText("1 of 6", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "CPU", exact: true }).click();
  await expect(page.getByText("Correct.")).toBeVisible();
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.locator(":not([inert]) > *").getByText("2 of 6", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "CPU", exact: true })).toHaveCount(0);
});

test("moving things can be paused", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/resources");
  await page.getByRole("button", { name: "Pause the pages" }).click();
  await expect(page.getByRole("button", { name: "Play the pages" })).toBeVisible();
  await page.goto("/");
  const pause = page.getByRole("button", { name: "Pause background animation" });
  // Only on computers strong enough for the moving background.
  if (await page.evaluate(() => navigator.hardwareConcurrency >= 4)) { await pause.click(); await expect(page.getByRole("button", { name: "Play background animation" })).toBeVisible(); }
});

test("the director has one section on the home page, not in the first screen", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: /^Portrait of/ })).toHaveCount(1);
  await expect(page.locator("main > section").first().getByRole("img", { name: /^Portrait of/ })).toHaveCount(0);
});

test("the first screen of the home page fills a large screen exactly", async ({ page }) => {
  const below = () => page.evaluate(() => Math.round(document.querySelector("main section")!.getBoundingClientRect().bottom - innerHeight));
  for (const [width, height] of [[1366, 700], [1536, 695], [1920, 1080], [2560, 1440]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const close = page.getByRole("button", { name: "Close notice" });
    if (await close.isVisible()) { expect(await below(), `${width}x${height} with the notice`).toBe(0); await close.click(); }
    await expect.poll(below, `${width}x${height}`).toBe(0);
    await page.reload(); // The closed notice is hidden another way after a new visit.
    expect(await below(), `${width}x${height} on the next visit`).toBe(0);
    await page.evaluate(() => localStorage.clear());
  }
});
