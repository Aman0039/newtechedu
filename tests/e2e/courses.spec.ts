import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import sharp from "sharp";
import { ADMIN_STATE, expect, test } from "./fixtures";

test.use({ storageState: ADMIN_STATE });

/** The page as a visitor or a search engine gets it, with everything hidden inside it. */
const source = async (page: Page, path: string) => (await page.request.get(path)).text();

test("courses: create, price, hide, show, edit, move and delete show on the website", async ({ page, context }) => {
  test.slow(); // Many page loads in two tabs, while other tests run beside it.
  const site = await context.newPage(), dialog = page.getByRole("dialog");
  await page.goto("/admin/courses");
  await page.getByRole("button", { name: "New course" }).click();
  await dialog.getByRole("button", { name: "Price" }).click();
  await dialog.getByRole("button", { name: "Publish" }).click();
  await expect(dialog.getByText("Name is required")).toBeVisible(); // Back on the first step, where the mistake is.
  await dialog.getByLabel("Name", { exact: true }).fill("Web Design");
  await dialog.getByLabel("Length").fill("4");
  await dialog.getByLabel("A few words about it").fill("Make websites");
  await dialog.getByRole("button", { name: "Next" }).click();
  await dialog.getByLabel("Description").fill("Make simple websites from the first line of code.");
  await dialog.getByLabel("Choose this course if").fill("You want to build pages of your own.");
  await dialog.getByLabel("Where it can lead").fill("Freelance work and small web jobs.");
  await dialog.getByRole("button", { name: "Next" }).click();
  await dialog.getByLabel("Topics").fill("HTML: The words and pictures of a page.\nCSS");
  await dialog.getByLabel("Design and print").check();
  await dialog.getByRole("button", { name: "Next" }).click();
  await dialog.getByRole("radio", { name: "Drawing for DTP" }).check();
  await dialog.getByLabel("Photo file").setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: await sharp({ create: { width: 900, height: 900, channels: 3, background: "#0e7490" } }).png().toBuffer() });
  await expect(dialog.getByRole("button", { name: /^(Next|Publish|Save)/ })).toHaveCount(0); // So a photo that is not placed yet is never left out.
  await dialog.getByRole("button", { name: "Use this photo" }).click();
  await expect(dialog.getByRole("radio", { name: "Your own photo" })).toBeChecked();
  await dialog.getByRole("button", { name: "Next" }).click();
  await dialog.getByLabel("Original price in rupees").fill("₹ 9,642");
  await dialog.getByLabel("Offer price (optional)").fill("9700");
  await dialog.getByRole("button", { name: "Publish" }).click();
  await expect(dialog.getByText("The offer price must be lower than the original price")).toBeVisible();
  await dialog.getByLabel("Offer price (optional)").fill("7531");
  await expect(dialog.getByText("Save ₹2,111")).toBeVisible(); // The preview.
  await dialog.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Course saved. It is live")).toBeVisible();

  await site.goto("/courses/web-design");
  await expect(site.getByRole("heading", { level: 1 })).toHaveText("Web Design course in Daudnagar");
  await expect(site.getByText("₹7,531").first()).toBeVisible();
  await expect(site.locator("s").first()).toContainText("₹9,642");
  await expect(site.getByText("The words and pictures of a page.")).toBeVisible();
  const photo = site.locator("header img[src*='media']").first();
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(300);
  expect((await new AxeBuilder({ page: site }).analyze()).violations.map((item) => item.id)).toEqual([]);
  await site.goto("/courses"); await expect(site.locator("#web-design")).toContainText("₹7,531");
  await site.goto("/#enquire"); await site.getByLabel("Full name").fill("Course Tester"); await site.getByLabel("Mobile number").fill("9000012345"); await site.getByRole("button", { name: "Continue" }).click();
  await expect(site.getByRole("radio", { name: "Web Design: Make websites" })).toBeVisible();
  expect(await source(page, "/sitemap.xml")).toContain("/courses/web-design");
  await page.bringToFront(); // Chrome slows down hidden tabs

  // Hidden means gone from the page, not only out of sight.
  await page.getByRole("button", { name: "Hide price of Web Design" }).click();
  await expect(page.getByText("The price of Web Design is hidden.")).toBeVisible();
  for (const path of ["/courses/web-design", "/courses"]) expect(await source(page, path), path).not.toMatch(/7,?531|9,?642/);
  await page.getByRole("button", { name: "Show price of Web Design" }).click();
  await expect(page.getByText("The price of Web Design is shown.")).toBeVisible();
  expect(await source(page, "/courses/web-design")).toMatch(/7,531/);
  const all = page.getByRole("switch", { name: "Show prices on the website" });
  await all.click();
  await expect(all).not.toBeChecked();
  await expect(page.getByText("All prices are hidden.", { exact: true })).toBeVisible();
  for (const path of ["/courses/web-design", "/courses"]) expect(await source(page, path), path).not.toMatch(/7,?531|9,?642/);
  await all.click();
  await expect(page.getByText("Prices are shown on the website.")).toBeVisible();
  expect(await source(page, "/courses")).toMatch(/7,531/);
  expect((await new AxeBuilder({ page }).analyze()).violations.map((item) => item.id)).toEqual([]);

  // A new name keeps the old address.
  await page.getByRole("button", { name: "Edit Web Design" }).click();
  await dialog.getByLabel("Name", { exact: true }).fill("dca");
  await dialog.getByRole("button", { name: "Save changes" }).click();
  await expect(dialog.getByText("Another course has this name")).toBeVisible();
  await dialog.getByLabel("Name", { exact: true }).fill("Website Making");
  await dialog.getByRole("button", { name: "Save changes" }).click();
  await expect(dialog).toBeHidden();
  await site.goto("/courses/web-design"); await expect(site.getByRole("heading", { level: 1 })).toHaveText("Website Making course in Daudnagar");
  await page.bringToFront(); // Chrome slows down hidden tabs

  const names = () => page.getByRole("listitem").getByRole("heading").allInnerTexts();
  await expect.poll(async () => (await names()).at(-1)).toContain("Website Making");
  const up = page.getByRole("button", { name: "Move Website Making up" });
  await up.focus(); await page.keyboard.press("Enter");
  await expect.poll(async () => (await names()).at(-2)).toContain("Website Making");
  await expect(up).toBeFocused(); // Ready for the next place.

  await page.getByRole("button", { name: "Edit Website Making" }).click();
  await dialog.getByRole("button", { name: "Move to drafts" }).click();
  await expect(page.getByText("Draft saved")).toBeVisible();
  expect((await page.request.get("/courses/web-design")).status()).toBe(404);
  await page.getByRole("button", { name: "Delete Website Making" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Course deleted")).toBeVisible();
  await expect(page.getByRole("heading", { name: /Website Making/ })).toHaveCount(0);
});

test("the course editor fits a phone in every step, and the bar at the bottom has room for its links", async ({ page }) => {
  for (const [width, height] of [[320, 568], [390, 740]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/admin/courses");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width} page`).toBeLessThanOrEqual(0);
    expect(await page.getByRole("navigation", { name: "Admin" }).getByRole("link").evaluateAll((links) => links.filter((link) => link.scrollWidth > link.clientWidth).map((link) => link.textContent)), `${width} bar`).toEqual([]);
    await page.getByRole("button", { name: "Edit DCA" }).click();
    const dialog = page.getByRole("dialog");
    for (const step of ["Details", "Topics", "Picture", "Price"]) {
      expect(await dialog.evaluate((node) => { const box = node.getBoundingClientRect(); return node.scrollWidth <= node.clientWidth && box.top >= 0 && box.bottom <= innerHeight; }), `${width} before ${step}`).toBe(true);
      await dialog.getByRole("button", { name: step }).click();
    }
    await expect(dialog.getByLabel("Original price in rupees")).toBeVisible();
    await page.keyboard.press("Escape");
  }
});
