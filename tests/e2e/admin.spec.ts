import AxeBuilder from "@axe-core/playwright";
import { ADMIN_STATE, expect, test } from "./fixtures";

test.use({ storageState: ADMIN_STATE });

/** A page being built during a save can show the old content for a few seconds, never longer. See src/lib/refresh.ts. */
const soon = (check: () => Promise<void>) => expect(check).toPass({ timeout: 20_000 });
const quick = { timeout: 1000 };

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
  await soon(async () => { await site.goto("/courses"); await expect(site.getByLabel("Latest notice").getByRole("link")).toHaveText("Diwali holiday", quick); });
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
  await soon(async () => { await site.goto("/notices/diwali-holiday"); await expect(site.getByRole("heading", { level: 1 })).toHaveText("Diwali holiday dates", quick); });
  await page.bringToFront(); // Chrome slows down hidden tabs

  await page.getByRole("button", { name: "Delete Diwali holiday dates" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Notice deleted")).toBeVisible();
  await soon(async () => { await site.goto("/notices"); await expect(site.getByText("Diwali holiday")).toHaveCount(0, quick); });
  await soon(async () => { expect((await site.goto("/notices/diwali-holiday"))!.status()).toBe(404); });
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
  await soon(async () => { await site.goto("/resources"); await expect(site.getByRole("heading", { name: "Typing Guide" })).toBeVisible(quick); });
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
  await soon(async () => { await site.goto("/resources"); await expect(site.getByText("Typing Guide")).toHaveCount(0, quick); });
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
    for (const name of ["dashboard", "leads", "notices", "questions", "resources", "profile", "logs"]) for (const width of [390, 1366]) {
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

test("saving a contact and emailing it do not depend on each other", async ({ page, context }) => {
  test.slow(); // Three forms, start to finish.
  const emails: Record<string, string>[] = []; let status = 412;
  await context.route(/api\.emailjs\.com/, (route) => {
    if (route.request().method() === "POST") emails.push((route.request().postDataJSON() as { template_params: Record<string, string> }).template_params);
    return route.fulfill({ status, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: status === 200 ? "OK" : "Gmail_API: Invalid grant" });
  });
  const visitor = await context.newPage();
  const enquire = async (name: string) => {
    await visitor.goto("about:blank"); await visitor.goto("/courses/dca#enquire"); // A fresh form each time.
    await visitor.getByLabel("Full name").fill(name); await visitor.getByLabel("Mobile number").fill("+91 90000 33333");
    await visitor.getByRole("button", { name: "Continue" }).click();
    await visitor.getByRole("button", { name: "Send enquiry" }).click();
  };

  // The email fails: the visitor is told it was sent, because the admin panel has it.
  await enquire("Mail Down");
  await expect(visitor.getByRole("heading", { name: "Enquiry sent" })).toBeVisible();
  await expect.poll(() => emails.length).toBe(1);
  expect(emails[0]).toEqual({ user_name: "Mail Down", user_email: "", user_phone: "+919000033333", course_name: "DCA" });

  // The PDF form does the same, and its email says which PDF was asked for.
  await visitor.goto("/resources");
  await visitor.getByRole("button", { name: /^Get the free PDF/ }).click();
  const dialog = visitor.getByRole("dialog");
  await dialog.getByLabel("Full name").fill("Pdf Mail Down"); await dialog.getByLabel("Mobile number").fill("9000044444");
  await dialog.getByRole("button", { name: "Continue" }).click(); await dialog.getByRole("radio", { name: "CCC:" }).check();
  await dialog.getByRole("button", { name: "Continue" }).click(); await dialog.getByRole("checkbox").check();
  const download = visitor.waitForEvent("download");
  await dialog.getByRole("button", { name: "Download PDF" }).click();
  await download;
  await expect.poll(() => emails.at(-1)?.course_name).toMatch(/^CCC \(asked for the PDF: .+\)$/);

  // Saving fails: the email alone is enough. Both fail: the visitor is told.
  const block = (url: URL) => !url.host.includes("emailjs");
  await visitor.route(block, (route) => (route.request().method() === "POST" ? route.abort() : route.fallback()));
  status = 200;
  await enquire("Saving Down");
  await expect(visitor.getByRole("heading", { name: "Enquiry sent" })).toBeVisible();
  expect(emails.at(-1)!.user_name).toBe("Saving Down");
  status = 412;
  await enquire("Both Down");
  await expect(visitor.getByText("No connection. Check your internet and try again.")).toBeVisible();

  // The server takes the enquiry but never answers: the email does not wait for it.
  await visitor.unrouteAll({ behavior: "ignoreErrors" });
  await visitor.route(block, (route) => (route.request().method() === "POST" ? new Promise<void>(() => undefined) : route.fallback()));
  status = 200;
  await enquire("Server Silent");
  await expect(visitor.getByRole("heading", { name: "Enquiry sent" })).toBeVisible({ timeout: 20_000 });
  expect(emails.at(-1)!.user_name).toBe("Server Silent");
  // The PDF form as well: there is no PDF, but the details arrive and the visitor is told so.
  await visitor.unrouteAll({ behavior: "ignoreErrors" });
  await context.clearCookies({ name: "nt_pdf" });
  await visitor.goto("/resources"); await visitor.getByRole("button", { name: /^Get the free PDF/ }).click();
  await dialog.getByLabel("Full name").fill("Pdf Server Down"); await dialog.getByLabel("Mobile number").fill("9000055555");
  await dialog.getByRole("button", { name: "Continue" }).click(); await dialog.getByRole("radio", { name: "CCC:" }).check();
  await dialog.getByRole("button", { name: "Continue" }).click(); await dialog.getByRole("checkbox").check();
  await visitor.route(block, (route) => (route.request().method() === "POST" ? route.abort() : route.fallback()));
  await dialog.getByRole("button", { name: "Download PDF" }).click();
  await expect(dialog.getByText("We have your details, but the PDF could not be prepared.")).toBeVisible();
  expect(emails.at(-1)!.user_name).toBe("Pdf Server Down");

  await page.bringToFront(); // Chrome slows down hidden tabs
  await page.goto("/admin/leads");
  for (const name of ["Mail Down", "Pdf Mail Down"]) await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
  for (const name of ["Saving Down", "Both Down"]) await expect(page.getByText(name, { exact: true })).toHaveCount(0);

  // The Logs page says why, and what to do.
  await page.goto("/admin/logs");
  const line = page.getByRole("listitem").filter({ hasText: "EmailJS did not send an email (412): Gmail_API: Invalid grant" });
  await expect(line).toContainText("reconnect the account");
});

test("problems on the website reach the Logs page without private details, and can be cleared", async ({ page, context, request, baseURL }) => {
  const send = (data: object, origin = baseURL!) => request.post("/api/log", { data, headers: { origin, "x-forwarded-for": "10.9.8.7" } });
  expect((await send({ area: "website", message: "x" }, "https://evil.example")).status()).toBe(403);
  expect((await send({ area: "signin", message: "made up" })).status()).toBe(400); // Browsers may not write about sign-in.
  expect((await send({ area: "website", message: "x".repeat(501) })).status()).toBe(400);
  expect((await send({ area: "pdf", message: "Failed for asha@example.com on +91 98765 43210", page: "/resources", device: "Phone" })).status()).toBe(204);
  const visitor = await context.newPage();
  await visitor.goto("/terms");
  const told = visitor.waitForResponse("**/api/log");
  await visitor.evaluate(() => {
    window.dispatchEvent(new ErrorEvent("error", { message: "Extension trouble", filename: "chrome-extension://abc/x.js" }));
    window.dispatchEvent(new ErrorEvent("error", { message: "Menu is not a function", filename: `${location.origin}/_next/static/x.js` }));
  });
  expect((await told).status()).toBe(204);

  await page.bringToFront();
  await page.goto("/admin/dashboard"); await page.getByRole("link", { name: "See the logs" }).click();
  await expect(page).toHaveURL("/admin/logs");
  await expect(page.getByText("Failed for [email] on [number]")).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Menu is not a function" })).toContainText("Page /terms, Computer");
  await expect(page.getByText("Extension trouble")).toHaveCount(0);
  await expect(page.getByText("98765")).toHaveCount(0);

  // Acknowledged stays on the list, fixed leaves it, and a problem that happens again comes back.
  const pdf = page.getByRole("listitem").filter({ hasText: "Failed for [email]" }), menu = page.getByRole("listitem").filter({ hasText: "Menu is not a function" });
  await menu.getByRole("button", { name: "Acknowledge" }).click();
  await expect(menu).toContainText("Acknowledged");
  await expect(menu.getByRole("button", { name: "Acknowledge" })).toHaveCount(0);
  await pdf.getByRole("button", { name: "Fixed" }).click();
  await expect(pdf).toHaveCount(0);
  await page.reload();
  await expect(menu).toContainText("Acknowledged"); await expect(pdf).toHaveCount(0);
  await page.getByLabel("Status").selectOption("fixed");
  await expect(pdf.getByRole("button", { name: "Reopen" })).toBeVisible(); await expect(menu).toHaveCount(0);
  expect((await send({ area: "pdf", message: "Failed for ravi@example.com on 9876543210", page: "/resources" })).status()).toBe(204);
  await page.reload();
  await expect(pdf).toContainText("It happened again after you marked it as fixed.");
  await page.getByLabel("Part of the website").selectOption("pdf");
  await expect(page.getByText("Menu is not a function")).toHaveCount(0);
  await page.getByRole("button", { name: "Clear all logs" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Logs cleared")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Failed for [email]")).toHaveCount(0); await expect(page.getByText("Menu is not a function")).toHaveCount(0);
});

test("Back closes an editor, but not without asking when something was typed", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/admin/dashboard"); await page.goto("/admin/notices");
  await page.getByRole("button", { name: "New notice" }).click();
  await page.getByLabel("Title").fill("Half written");
  let answer = false, asked = 0;
  page.on("dialog", (dialog) => { asked++; void (answer ? dialog.accept() : dialog.dismiss()); });
  await page.goBack().catch(() => undefined);
  await expect.poll(() => asked).toBe(1);
  await expect(page.getByLabel("Title")).toHaveValue("Half written");
  answer = true;
  await expect.poll(() => page.evaluate(() => !!history.state?.ntPopup)).toBe(true);
  await page.goBack().catch(() => undefined);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL("/admin/notices");
});
