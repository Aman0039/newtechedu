import AxeBuilder from "@axe-core/playwright";
import { ADMIN_STATE, expect, test } from "./fixtures";

test.use({ storageState: ADMIN_STATE });

/** The smallest thing the site accepts as a PDF with this many pages. */
const pdf = (pages: number) => ({ name: "file.pdf", mimeType: "application/pdf", buffer: Buffer.from(`%PDF-1.4\n${"<</Type /Page>>\n".repeat(pages)}%%EOF`) });

test("notices: create, publish, pin, edit and delete show on the website", async ({ page, context }) => {
  test.slow(); // About 15 page loads in two tabs, while other tests run beside it.
  const site = await context.newPage();
  await page.goto("/admin/notices");
  await page.getByRole("button", { name: "New notice" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Title is required")).toBeVisible();
  await page.getByLabel("Title").fill("Diwali holiday");
  await page.getByLabel("Message").fill("<b>Closed</b> on Monday.\n\nOpen on Tuesday.");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Diwali holiday" })).toBeVisible();
  await page.getByRole("button", { name: "Save as draft" }).click();
  await expect(page.getByText("Draft saved")).toBeVisible();
  await site.goto("/notices"); await expect(site.getByText("Diwali holiday")).toHaveCount(0);
  expect((await site.goto("/notices/diwali-holiday"))!.status()).toBe(404);
  await page.bringToFront(); // Chrome slows down hidden tabs

  await page.getByRole("button", { name: "Edit Diwali holiday" }).click();
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Notice published")).toBeVisible();
  await site.goto("/courses"); await expect(site.getByLabel("Latest notice").getByRole("link")).toHaveText("Diwali holiday");
  await site.getByLabel("Latest notice").getByRole("link").click();
  await expect(site.getByText("<b>Closed</b> on Monday.")).toBeVisible();

  // Once a visitor closes the notice, it must not flash on later pages.
  await site.addInitScript(() => {
    Object.assign(window, { flashed: false });
    const look = () => { if (document.querySelector<HTMLElement>("[data-notice-bar]")?.offsetHeight) Object.assign(window, { flashed: true }); requestAnimationFrame(look); };
    requestAnimationFrame(look);
  });
  await site.getByRole("button", { name: "Close notice" }).click();
  await expect(site.getByLabel("Latest notice")).toBeHidden();
  await site.reload();
  await site.waitForTimeout(800);
  expect(await site.evaluate(() => (window as unknown as { flashed: boolean }).flashed)).toBe(false);
  await page.bringToFront(); // Chrome slows down hidden tabs

  await page.getByRole("button", { name: "Edit Diwali holiday" }).click();
  await page.getByLabel("Title").fill("Diwali holiday dates");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Diwali holiday dates" })).toBeVisible();
  await site.goto("/notices/diwali-holiday"); await expect(site.getByRole("heading", { level: 1 })).toHaveText("Diwali holiday dates");
  await page.bringToFront(); // Chrome slows down hidden tabs

  await page.getByRole("button", { name: "Delete Diwali holiday dates" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Notice deleted")).toBeVisible();
  await site.goto("/notices"); await expect(site.getByText("Diwali holiday")).toHaveCount(0);
  expect((await site.goto("/notices/diwali-holiday"))!.status()).toBe(404);
});

test("editing the same question in two windows cannot lose work", async ({ page, context }) => {
  const other = await context.newPage();
  for (const tab of [page, other]) { await tab.goto("/admin/questions"); await tab.getByLabel("Topic", { exact: true }).selectOption("computer-basics"); await tab.getByRole("button", { name: /^Edit question: How many bits make one byte/ }).click(); await tab.getByRole("button", { name: "Explanation" }).click(); }
  await page.getByLabel("Explanation").fill("First window."); await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Question published")).toBeVisible();
  await other.getByLabel("Explanation").fill("Second window."); await other.getByRole("button", { name: "Save changes" }).click();
  await expect(other.getByText("This was changed somewhere else")).toBeVisible();
});

test("questions: create, find, edit and delete", async ({ page, request }) => {
  await page.goto("/admin/questions");
  await page.getByLabel("Topic", { exact: true }).selectOption("tally-gst");
  await expect(page.getByText("20 questions in Tally & GST")).toBeVisible();
  await page.getByRole("button", { name: "New question" }).click();
  await page.getByRole("textbox", { name: "Question" }).fill("What is a test voucher?");
  await page.getByRole("button", { name: "Next" }).click();
  for (const [index, text] of ["One", "Two", "Two", "Four"].entries()) await page.getByRole("textbox", { name: `Option ${index + 1}` }).fill(text);
  await page.getByRole("radio", { name: "Option 4 is correct" }).check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Explanation").fill("Because it is four.");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("The four options must be different")).toBeVisible();
  await page.getByRole("textbox", { name: "Option 3" }).fill("Three");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("21 questions in Tally & GST")).toBeVisible();
  await expect.poll(async () => (await request.get("/practice/tally-gst")).text()).toContain("What is a test voucher?");
  await page.getByLabel("Search questions").fill("test voucher");
  await expect(page.getByText("Answer: Four")).toBeVisible();
  await page.getByRole("button", { name: /^Edit question: What is a test/ }).click();
  await page.getByRole("button", { name: "Move to drafts" }).click();
  await expect(page.getByText("Draft saved")).toBeVisible();
  await expect.poll(async () => (await request.get("/practice/tally-gst")).text()).not.toContain("What is a test voucher?");
  await page.getByRole("button", { name: /^Delete question: What is a test/ }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Question deleted")).toBeVisible();
});

test("PDFs: upload, publish, replace and delete", async ({ page, context }) => {
  const site = await context.newPage();
  await page.goto("/admin/resources");
  await page.getByRole("button", { name: "Upload a PDF" }).click();
  await page.getByLabel("Title").fill("Typing Guide");
  await page.getByLabel("Short description").fill("Ten finger practice.");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("PDF file").setInputFiles({ name: "fake.pdf", mimeType: "application/pdf", buffer: Buffer.from("<script>not a pdf</script>") });
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("dialog").getByRole("alert").filter({ hasText: /PDF/ })).toBeVisible();
  await page.getByLabel("PDF file").setInputFiles(pdf(2));
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("PDF published")).toBeVisible();
  await site.goto("/resources"); await expect(site.getByRole("heading", { name: "Typing Guide" })).toBeVisible();
  await expect(site.getByRole("article").filter({ hasText: "Ten finger practice." }).getByText("2 pages")).toBeVisible();

  await page.getByRole("button", { name: "Edit Typing Guide" }).click();
  await page.getByRole("button", { name: "File" }).click();
  await page.getByLabel("Replace the file (optional)").setInputFiles(pdf(3));
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Typing Guide" }).getByText("3 pages")).toBeVisible();
  const opened = await context.request.get((await page.getByRole("link", { name: "Open Typing Guide" }).getAttribute("href"))!);
  expect((await opened.body()).equals(pdf(3).buffer)).toBe(true);
  await page.getByRole("button", { name: "Delete Typing Guide" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("PDF deleted")).toBeVisible();
  await site.goto("/resources"); await expect(site.getByText("Typing Guide")).toHaveCount(0);
});

test("profile: photo and details change on the home page", async ({ page, context }) => {
  const site = await context.newPage();
  await page.goto("/admin/profile");
  // A file set before the page's scripts have started goes unnoticed, so try until the photo opens.
  await expect(async () => { await page.getByLabel("Photo file").setInputFiles("public/images/bgimg.webp"); await expect(page.getByLabel("Zoom")).toBeVisible({ timeout: 2_000 }); }).toPass();
  await page.getByLabel("Zoom").fill("1.5");
  await page.getByRole("button", { name: "Use this photo" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByLabel("Name", { exact: true }).fill("Mr. Test Director");
  await page.getByLabel("Details").fill("Teaches with patience.");
  await expect(page.getByRole("figure").getByText("Mr. Test Director")).toBeVisible();
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Profile saved")).toBeVisible();
  await site.goto("/");
  await expect(site.getByText("Teaches with patience.")).toBeVisible();
  const photo = site.getByAltText("Portrait of Mr. Test Director");
  await expect(photo).toHaveAttribute("src", /media/);
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
  // Saved upright and large enough to stay sharp.
  const saved = decodeURIComponent((await photo.getAttribute("src"))!).match(/\/media\/[\w-]+\.webp/)![0];
  expect(await site.evaluate(async (path) => { const image = new Image(); image.src = path; await image.decode(); return [image.naturalWidth, image.naturalHeight]; }, saved)).toEqual([832, 1040]);
  await page.reload(); await expect(page.getByLabel("Title")).toHaveValue("Director & Lead Instructor");
});

test("a contact arrives, is counted, updated, exported and deleted", async ({ page, context }) => {
  const visitor = await context.newPage();
  await visitor.goto("/#enquire");
  await visitor.getByLabel("Full name").fill("Kavita Contact");
  await visitor.getByLabel("Mobile number").fill("9000011111");
  await visitor.getByRole("button", { name: "Continue" }).click();
  await visitor.getByRole("radio", { name: "Tally & GST:" }).check();
  await visitor.getByRole("button", { name: "Send enquiry" }).click();
  await expect(visitor.getByRole("heading", { name: "Enquiry sent" })).toBeVisible();
  await page.bringToFront(); // Chrome slows down hidden tabs

  await page.goto("/admin/dashboard?days=7");
  await expect(page.getByText("Kavita Contact")).toBeVisible();
  await expect(page.locator("dl > div").filter({ hasText: "Admission enquiries" }).locator("dd span").first()).toHaveText(/^[1-9]\d*$/);
  await page.getByRole("button", { name: "Enquiries", exact: true }).click();
  await page.getByRole("group", { name: /Use the left and right arrow keys/ }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("status").filter({ hasText: "Enquiries on" })).toBeVisible();

  // Every chart opens the people or tests behind it.
  const details = page.getByRole("dialog");
  await page.keyboard.press("Enter");
  await expect(details.getByText("Everything recorded on this day")).toBeVisible();
  await expect(details.getByText("Kavita Contact")).toBeVisible();
  await page.keyboard.press("Escape"); await expect(details).toHaveCount(0);
  await expect(page.getByRole("group", { name: /Use the left and right arrow keys/ })).toBeFocused();
  for (const name of ["Admission enquiries: see details", /^Waiting for a call/, /^Tally & GST\s*\d/, /[1-9]\d* visitor actions?$/]) {
    await page.getByRole("button", { name }).first().click();
    await expect(details.getByRole("heading").first()).toBeVisible();
    if (typeof name === "string" || name.source.startsWith("^")) await expect(details.getByText("Kavita Contact")).toBeVisible();
    await page.keyboard.press("Escape"); await expect(details).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Tests completed: see details" }).click();
  await expect(details.getByText("Kavita Contact")).toHaveCount(0); // Tests carry no names.
  await page.keyboard.press("Escape");

  await page.goto("/admin/leads");
  await page.getByLabel("Search contacts").fill("90000 11111");
  await expect(page.getByText("1 contact", { exact: true })).toBeVisible();
  await page.getByLabel("Status of Kavita Contact").selectOption("contacted");
  await expect(page.getByText("Status updated")).toBeVisible();
  await page.reload(); await expect(page.getByLabel("Status of Kavita Contact")).toHaveValue("contacted");
  const csv = await (await context.request.get("/api/admin/leads")).text();
  expect(csv).toContain("Kavita Contact"); expect(csv).toContain("'+919000011111");
  expect(await (await context.request.get("/api/admin/backup")).text()).toContain("Kavita Contact");
  await page.getByRole("button", { name: "Delete Kavita Contact" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Contact deleted")).toBeVisible();
  await page.reload(); await expect(page.getByText("Kavita Contact")).toHaveCount(0);
});

test("admin screens are accessible on phone and desktop, light and dark", async ({ page }) => {
  test.slow(); // 26 full accessibility scans.
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const theme of ["Dark mode", "Light mode"]) {
    await page.setViewportSize({ width: 1366, height: 850 });
    await page.goto("/admin/dashboard"); await page.getByRole("button", { name: theme }).click();
    for (const name of ["dashboard", "leads", "notices", "questions", "resources", "profile"]) for (const width of [390, 1366]) {
      await page.setViewportSize({ width, height: 850 });
      await page.goto(`/admin/${name}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${name} ${width}`).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(violations.map((item) => `${name} ${width} ${theme} ${item.id}: ${item.nodes.map((node) => node.target).join(" | ")}`)).toEqual([]);
    }
    await page.goto("/admin/dashboard"); await page.getByRole("button", { name: "PDF requests: see details" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations.map((item) => `details ${theme} ${item.id}`)).toEqual([]);
  }
});
