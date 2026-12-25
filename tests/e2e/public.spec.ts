import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

const pages = ["/", "/courses", "/courses/dca", "/courses/tally-gst", "/practice", "/practice/full-forms", "/resources", "/notices", "/notices/free-computer-study-guide", "/verify-certificate", "/privacy", "/terms", "/admin"];

for (const path of pages) {
  test(`${path} is sound on phone and desktop`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [width, height] of [[360, 740], [1366, 850]] as const) {
      await page.setViewportSize({ width, height });
      expect((await page.goto(path))!.status()).toBe(200);
      await expect(page.locator("h1:visible")).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((item) => `${item.id}: ${item.nodes.map((node) => node.target).join(" | ")}`)).toEqual([]);
    }
  });
}

test("every internal link and image works", async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    for (const href of await page.locator("a[href^='/'], img").evaluateAll((nodes) => nodes.map((node) => (node instanceof HTMLImageElement ? node.src : (node as HTMLAnchorElement).href)))) links.add(href.split("#")[0]!);
  }
  links.forEach((link) => { if (link.includes("/notices/diwali")) links.delete(link); }); // The admin tests add and delete this one at the same time.
  const results = await Promise.all([...links].map(async (link) => [link, (await request.get(link)).status()] as const));
  expect(results.filter(([, status]) => status !== 200)).toEqual([]);
});

test("search and sharing basics", async ({ page, request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/practice/tally-gst");
  await page.goto("/");
  const image = await page.locator("meta[property='og:image']").getAttribute("content");
  expect((await request.get(new URL(image!).pathname)).headers()["content-type"]).toBe("image/png");
  // Every page Google is told about has its own title, description, address and sharing picture, and readable facts.
  const listed = [...(await (await request.get("/sitemap.xml")).text()).matchAll(/<loc>([^<]+)/g)].map((match) => new URL(match[1]!).pathname);
  expect(listed).toContain("/courses/adca-plus");
  const seen = { titles: new Set<string>(), descriptions: new Set<string>() };
  for (const path of listed) {
    const html = await (await request.get(path)).text(), find = (pattern: RegExp) => pattern.exec(html)?.[1] ?? "";
    const title = find(/<title>([^<]+)/), description = find(/name="description" content="([^"]+)/);
    expect(seen.titles.has(title), `${path} title`).toBe(false); expect(seen.descriptions.has(description), `${path} description`).toBe(false);
    seen.titles.add(title); seen.descriptions.add(description);
    expect(description.length, `${path} description length`).toBeGreaterThan(50); expect(description.length, `${path} description length`).toBeLessThan(175);
    expect(new URL(find(/rel="canonical" href="([^"]+)/)).pathname, path).toBe(path);
    const picture = await request.get(new URL(find(/property="og:image" content="([^"]+)/)).pathname);
    expect(picture.headers()["content-type"], `${path} picture`).toBe("image/png");
    for (const [, facts] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) expect(JSON.parse(facts!)["@context"]).toBe("https://schema.org");
  }
  for (const path of ["/favicon.ico", "/icon.svg", "/apple-icon.png", "/icons/192.png", "/icons/512.png", "/manifest.webmanifest"]) expect((await request.get(path)).status(), path).toBe(200);
  const missing = await request.get("/no-such-page");
  expect(missing.status()).toBe(404);
  expect(missing.headers()["x-frame-options"]).toBe("DENY");
  expect(missing.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
});

test("home page animates and still shows everything", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Learn computers by using them.");
  await expect(page.locator("[data-packet]").first()).toBeAttached();
  await page.locator("#enquire").scrollIntoViewIfNeeded();
  await expect(page.locator("#enquire").getByRole("button", { name: "Continue" })).toBeVisible();
  for (const link of await page.getByRole("link", { name: /^Ask about/ }).all()) await expect(link).toBeAttached();
});

test("phone menu opens, moves and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Practice" }).click();
  await expect(page).toHaveURL("/practice");
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
});

test("the open menu fits every small screen, and its bar stands exactly on the page's bar", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [[320, 568], [390, 844], [820, 1180], [844, 390]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/courses"); // With the notice above the bar.
    const button = page.getByRole("button", { name: "Open menu" }), menu = page.getByRole("dialog", { name: "Menu" });
    const before = (await button.boundingBox())!;
    await button.click();
    const cross = menu.getByRole("button", { name: "Close menu" });
    await expect(cross).toBeVisible();
    const after = (await cross.boundingBox())!;
    expect(Math.abs(after.x - before.x) + Math.abs(after.y - before.y), `${width}x${height}`).toBeLessThan(1.5);
    await expect(menu.getByRole("link", { name: "Courses" })).toHaveAttribute("aria-current", "page");
    for (const name of ["Verify certificate", "Enquire now", /^Call/]) { const link = menu.getByRole("link", { name }); await link.scrollIntoViewIfNeeded(); await expect(link).toBeInViewport({ ratio: 1 }); }
    if (width === 390) { const { violations } = await new AxeBuilder({ page }).include("dialog[open]").analyze(); expect(violations.map(({ id }) => id)).toEqual([]); }
    await cross.click(); await expect(menu).toBeHidden(); await expect(button).toBeFocused();
  }
});

test("the Enquire button works from another page", async ({ page }) => {
  await page.goto("/courses");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Enquire" }).click();
  await expect(page.getByLabel("Full name")).toBeInViewport({ timeout: 10_000 });
});

test("a full test works by keyboard and survives a refresh", async ({ page }) => {
  await page.goto("/practice/ms-office");
  await page.getByRole("button", { name: "Start test" }).click();
  for (let number = 1; number <= 10; number++) {
    await expect(page.getByText(`Question ${number} of 10`)).toBeVisible();
    if (number === 4) { await page.reload(); await expect(page.getByText("Question 4 of 10")).toBeVisible(); }
    await page.keyboard.press("1");
    await expect(page.getByRole("button", { name: number === 10 ? "See my score" : "Next question" })).toBeFocused();
    if (number === 10) { const saved = page.waitForResponse("**/api/practice"); await page.keyboard.press("Enter"); expect((await saved).status()).toBe(204); } else await page.keyboard.press("Enter");
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/You got \d+ of 10 right/);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Question 1 of 10")).toBeVisible();
});

test("a question works by touch and explains the answer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/practice/full-forms");
  await page.getByRole("radio", { name: "20 questions" }).click();
  await page.getByRole("button", { name: "Start test" }).click();
  await page.getByRole("listitem").getByRole("button").first().click();
  await expect(page.getByRole("status").filter({ hasText: /Correct\.|The answer is/ })).toBeVisible();
  await expect(page.getByRole("listitem").getByRole("button").first()).toBeDisabled();
});

test("practice results are checked on the server", async ({ request, baseURL }) => {
  const send = (data: unknown, origin = baseURL!) => request.post("/api/practice", { data, headers: { origin } }).then((response) => response.status());
  expect(await send({ topic: "ms-office", score: 11, total: 10 })).toBe(400);
  expect(await send({ topic: "../../x", score: 1, total: 10 })).toBe(400);
  expect(await send({ topic: "ms-office", score: 1, total: 10 }, "https://evil.example")).toBe(403);
});

test("enquiry form explains mistakes and keeps what was typed", async ({ page }) => {
  await page.goto("/#enquire");
  await page.getByLabel("Full name").fill("Venkatanarasimharaju Subramaniam");
  await page.getByLabel("Mobile number").fill("12345");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter a 10-digit mobile number")).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toBeFocused();
  await expect(page.getByLabel("Full name")).toHaveValue("Venkatanarasimharaju Subramaniam");
  await page.getByLabel("Mobile number").fill("+91 98765 43210");
  await page.getByLabel("Email (optional)").fill("not an email");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByLabel("Email (optional)")).toBeFocused(); // Back to the step that has the mistake.
  await page.getByLabel("Email (optional)").fill("");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator("#enquiry-course-error")).toBeVisible();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByLabel("Full name")).toHaveValue("Venkatanarasimharaju Subramaniam");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "DCA:" }).check();
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByRole("heading", { name: "Enquiry sent" })).toBeVisible();
});

test("enquiry form says so when it cannot send", async ({ page }) => {
  await page.goto("/#enquire");
  await page.getByLabel("Full name").fill("Asha Kumari");
  await page.getByLabel("Mobile number").fill("9876543210");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "DCA:" }).check();
  await page.route("**/*", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("No connection. Check your internet and try again.")).toBeVisible();
});

test("PDFs need contact details once, then a private link", async ({ page, request }) => {
  await page.goto("/resources");
  await page.getByRole("button", { name: "Get the free PDF: New Tech Computer Study Guide" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Continue" }).click();
  await expect(dialog.getByText("Enter your full name")).toBeVisible();
  await expect(dialog.getByLabel("Full name")).toBeFocused();
  await dialog.getByLabel("Full name").fill("Ravi Ranjan");
  await dialog.getByLabel("Mobile number").fill("9123456780");
  await page.keyboard.press("Enter");
  await expect(dialog.getByRole("radio", { name: /^ADCA/ })).toBeFocused();
  await dialog.getByRole("button", { name: "Back" }).click();
  await expect(dialog.getByLabel("Full name")).toHaveValue("Ravi Ranjan");
  await dialog.getByRole("button", { name: "Continue" }).click();
  await dialog.getByRole("button", { name: "Continue" }).click();
  await expect(dialog.getByText("Choose a course, or")).toBeVisible();
  await dialog.getByRole("radio", { name: "CCC:" }).check();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("radio", { name: "MS Office:" })).toBeChecked();
  await dialog.getByRole("button", { name: "Continue" }).click();
  await dialog.getByRole("button", { name: "Download PDF" }).click();
  await expect(dialog.getByText("Please agree before downloading")).toBeVisible();
  await dialog.getByRole("checkbox").check();
  const first = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Download PDF" }).click();
  expect((await first).suggestedFilename()).toBe("New-Tech-Computer-Study-Guide.pdf");
  await expect(page.getByText("is downloading")).toBeVisible();
  const seen = (await page.context().cookies()).find((cookie) => cookie.name === "nt_pdf")!;
  expect(seen.httpOnly).toBe(true);
  expect(Math.round((seen.expires - Date.now() / 1000) / 86400)).toBe(7); // Remembered for a week.

  const second = page.waitForEvent("download");
  await page.getByRole("button", { name: "Get the free PDF: New Tech Computer Study Guide" }).click();
  expect((await second).suggestedFilename()).toBe("New-Tech-Computer-Study-Guide.pdf");

  for (const url of ["/api/download", "/api/download?token=made-up", "/content/pdfs/new-tech-study-guide.pdf", "/pdfs/new-tech-study-guide.pdf", "/media/..%2F..%2Fcontent%2Fnotices.json"]) {
    const response = await request.get(url);
    expect(response.headers()["content-type"], url).not.toContain("pdf");
    expect(await response.text(), url).not.toContain("%PDF");
  }
});

test("certificate check never sends letters and shows each result", async ({ page, request, baseURL }) => {
  const send = (number: unknown) => request.post("/api/certificate", { data: { number }, headers: { origin: baseURL! } });
  for (const value of ["A", "12345 OR 1=1", 12345, null]) expect((await send(value)).status()).toBe(400);
  expect((await request.post("/api/certificate", { data: { number: "12345" }, headers: { origin: "https://evil.example" } })).status()).toBe(403);

  await page.goto("/verify-certificate");
  const field = page.getByLabel("Certificate number");
  const verify = page.getByRole("button", { name: "Verify" });
  await field.fill("A"); await verify.click();
  await expect(page.getByText("using digits only")).toBeVisible();
  const answers: [object, string][] = [
    [{ status: "verified", certificate: { number: "12345", name: "Test Student", father: "R•••• K••••", course: "DCA", issued: "05-01-2024" } }, "This certificate is in New Tech’s records."],
    [{ status: "not-found" }, "No certificate has this number"], [{ status: "unavailable" }, "We could not check right now"], [{ status: "limited" }, "Too many checks"],
  ];
  for (const [body, text] of answers) {
    await page.route("**/api/certificate", (route) => route.fulfill({ json: body }), { times: 1 });
    await field.fill("12345"); await verify.click();
    await expect(page.getByText(text)).toBeVisible();
    if (text.startsWith("This")) await page.keyboard.press("Escape");
  }
});

test("a genuine certificate opens in a dialog with confetti and downloads as a PNG", async ({ page }) => {
  const certificate = { number: "12345", name: 'Test <img src=x onerror="alert(1)"> & Student', father: "R•••• K••••", course: "Advanced Diploma in Computer Application Plus", issued: "05-01-2024" };
  await page.route("**/api/certificate", (route) => route.fulfill({ json: { status: "verified", certificate } }));
  // Keeps the text of the drawing, because the site's security rules stop scripts from reading it back.
  await page.addInitScript(() => { const make = URL.createObjectURL.bind(URL); URL.createObjectURL = (file) => { if (file instanceof Blob && file.type === "image/svg+xml") void file.text().then((drawing) => Object.assign(window, { drawing })); return make(file); }; });
  for (const [width, height] of [[360, 740], [1024, 600], [1366, 650], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/verify-certificate");
    await page.getByLabel("Certificate number").fill("12345");
    await page.getByRole("button", { name: "Verify" }).click();
    const dialog = page.getByRole("dialog", { name: "Genuine certificate" });
    await expect(dialog.getByRole("img", { name: /^Certificate 12345/ })).toBeVisible();
    await expect(page.locator("[data-confetti]")).toBeAttached();
    await expect(page.locator("[data-slot=dialog-overlay]")).toHaveCSS("backdrop-filter", /blur/);
    expect(await dialog.evaluate((node) => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(0);
    await expect(dialog.getByRole("button", { name: "Download as PNG" })).toBeInViewport({ ratio: 1 });
    await expect.poll(() => dialog.evaluate((node) => { const box = node.getBoundingClientRect(); return [Math.abs(box.left + box.right - document.documentElement.clientWidth) <= 2, Math.abs(box.top + box.bottom - window.innerHeight) <= 2]; })).toEqual([true, true]);
    const drawing = await page.evaluate(() => { const text = (window as unknown as { drawing: string }).drawing; const file = new DOMParser().parseFromString(text, "image/svg+xml"); return { fonts: text.match(/@font-face/g)?.length, broken: !!file.querySelector("parsererror"), injected: !!file.querySelector("img"), words: file.documentElement.textContent }; });
    expect(drawing).toMatchObject({ fonts: 3, broken: false, injected: false });
    expect(drawing.words).toContain(certificate.name);
    await expect(dialog.getByRole("img", { name: /^Certificate 12345/ })).toHaveCSS("pointer-events", "none"); // Its menu would save the drawing as an SVG.
    await expect(dialog.getByText("SVG")).toHaveCount(0);
    const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("button", { name: "Download as PNG" }).click()]);
    expect(download.suggestedFilename()).toBe("new-tech-certificate-12345.png");
    const png = await readFile((await download.path())!);
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([3360, 2376]);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "View certificate" })).toBeFocused();
  }
});

test("certificate guessing is limited", async ({ request, baseURL }) => {
  const statuses: number[] = [];
  for (let index = 0; index < 17; index++) statuses.push((await request.post("/api/certificate", { data: { number: "x" }, headers: { origin: baseURL!, "x-forwarded-for": "10.99.99.1" } })).status());
  expect(statuses.slice(-2)).toEqual([429, 429]);
});

test("the home button and the New Tech name always open the first screen of the home page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const top = () => page.evaluate(() => window.scrollY);
  const down = async () => { await page.mouse.wheel(0, 3000); await expect.poll(top).toBeGreaterThan(1000); };
  const button = page.getByRole("link", { name: "Home", exact: true });
  const name = page.getByRole("banner").getByRole("link", { name: "New Tech, home" });
  for (const link of [button, name]) {
    for (const start of ["/", "/courses", "/#enquire"]) {
      await page.goto(start);
      if (start !== "/#enquire") await down();
      await link.click();
      await expect(page).toHaveURL("/");
      await expect.poll(top).toBe(0);
      await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
      await expect(button).toBeHidden();
    }
  }
  await page.goto("/courses");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "New Tech, home" }).click();
  await expect(page).toHaveURL("/");
});

test("the PDF form fits without scrolling, and every step is accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [[360, 640], [768, 620], [1366, 640]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/resources");
    await page.getByRole("button", { name: /^Get the free PDF/ }).click();
    const dialog = page.getByRole("dialog");
    for (const [step, message] of ["Enter your full name", "Choose a course, or", "Please agree before downloading"].entries()) {
      const button = dialog.getByRole("button", { name: step < 2 ? "Continue" : "Download PDF" });
      const fits = async (state: string) => {
        await expect(button).toBeInViewport({ ratio: 1 });
        expect(await dialog.evaluate((node) => [node, ...node.querySelectorAll("div")].filter((part) => getComputedStyle(part).overflowY !== "visible").map((part) => part.scrollHeight - part.clientHeight).filter((extra) => extra > 1)), `${width}x${height} step ${step + 1} ${state}`).toEqual([]);
      };
      await fits("empty");
      const { violations } = await new AxeBuilder({ page }).include("[role=dialog]").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(violations.map((item) => item.id)).toEqual([]);
      await button.click();
      await expect(dialog.getByText(message)).toBeVisible();
      await fits("with errors");
      if (step === 0) { await dialog.getByLabel("Full name").fill("Asha Kumari"); await dialog.getByLabel("Mobile number").fill("9876543210"); await button.click(); }
      if (step === 1) { await dialog.getByRole("radio", { name: "DTP:" }).check(); await button.click(); }
    }
  }
});

test("an expired download link explains what to do", async ({ page, request }) => {
  expect((await request.get("/api/download?token=old", { maxRedirects: 0 })).headers().location).toBe("/resources?expired=1");
  await page.goto("/api/download?token=old");
  await expect(page).toHaveURL(/\/resources\?expired/);
  await expect(page.getByText("That download link has expired")).toBeVisible();
});

test("the phone keyboard never covers the field being filled in", async ({ page }) => {
  // A browser test has no real keyboard. This changes what the browser reports, exactly as a phone does when its keyboard opens.
  await page.addInitScript(() => {
    const view = Object.assign(new EventTarget(), { offsetTop: 0, scale: 1, cover: 0 });
    Object.defineProperty(view, "height", { get: () => window.innerHeight - view.cover });
    Object.defineProperty(window, "visualViewport", { value: view });
    Object.assign(window, { keyboard: (cover: number, offsetTop = 0) => { Object.assign(view, { cover, offsetTop }); view.dispatchEvent(new Event("resize")); } });
  });
  const keyboard = (cover: number, top = 0) => page.evaluate(([size, move]) => (window as unknown as { keyboard: (size: number, move: number) => void }).keyboard(size!, move!), [cover, top]);
  const dialog = page.getByRole("dialog");
  // The last number is how far an iPhone has pushed the page up by itself. The two last screens are shrunk by the phone, or lie on their side.
  for (const [width, height, cover, top] of [[320, 568, 260, 0], [360, 740, 330, 0], [390, 844, 390, 120], [768, 1024, 400, 0], [360, 330, 0, 0], [740, 360, 200, 0]] as const) {
    const where = `${width}x${height}`, seen = height - cover;
    await page.setViewportSize({ width, height });
    await page.goto("/resources");
    await page.getByRole("button", { name: /^Get the free PDF/ }).click();
    await expect(dialog).toBeVisible();
    const inSight = async (label: string) => {
      const field = dialog.getByLabel(label); await field.focus();
      await expect.poll(async () => { const box = (await field.boundingBox())!; return box.y >= top && box.y + box.height <= top + seen; }, `${label} at ${where}`).toBe(true);
      await expect.poll(async () => { const frame = (await dialog.boundingBox())!; return frame.y >= top && frame.y + frame.height <= top + seen; }, `the whole card at ${where}`).toBe(true);
    };
    await keyboard(cover, top);
    await inSight("Full name"); await dialog.getByLabel("Full name").fill("Asha Kumari");
    await inSight("Mobile number"); await dialog.getByLabel("Mobile number").fill("9876543210");
    await page.keyboard.press("Enter");
    await dialog.getByRole("radio", { name: "DTP:" }).check();
    await dialog.getByRole("button", { name: "Continue" }).click();
    await inSight("Email (optional)");
    await keyboard(0);
    if (height > 480) await expect(dialog).not.toHaveAttribute("data-tight");
  }
});

test("a course page explains the course and its form already has it chosen", async ({ page }) => {
  await page.goto("/courses");
  await page.getByRole("link", { name: "Ask about Typing" }).click();
  await expect(page).toHaveURL("/courses/typing#enquire");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Typing course in Daudnagar");
  const form = page.locator("#enquire");
  await expect(form).toBeInViewport();
  await form.getByLabel("Full name").fill("Test Visitor"); await form.getByLabel("Mobile number").fill("9000022222");
  await form.getByRole("button", { name: "Continue" }).click();
  await expect(form.getByRole("radio", { name: /^Typing/ })).toBeChecked();
  expect((await page.goto("/courses/no-such-course"))!.status()).toBe(404);
});

test("practice pages show sample questions as text, with answers to open", async ({ page }) => {
  await page.goto("/practice/ms-office");
  const first = page.getByText("Show the answer").first();
  await first.click();
  await expect(page.locator("details[open] strong").first()).toHaveText(/^[A-D]\. ./);
  expect(await page.getByText("Show the answer").count()).toBe(6);
});

test("Back closes what is open, and only then leaves the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/courses"); await page.goto("/resources");
  const menu = page.getByRole("dialog", { name: "Menu" }), open = page.getByRole("button", { name: "Open menu" });
  // The test tool's own click scrolls the page to reach a bar that floats. A visitor's does not.
  const press = async () => { const box = (await open.boundingBox())!; await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await expect(menu).toBeVisible(); };

  await press();
  await page.goBack(); await expect(menu).toBeHidden(); await expect(page).toHaveURL("/resources");

  // Closed with its own button, it leaves nothing behind in the history.
  await press(); await menu.getByRole("button", { name: "Close menu" }).click(); await expect(menu).toBeHidden();
  await page.getByRole("button", { name: /^Get the free PDF/ }).click();
  const form = page.getByRole("dialog"); await expect(form.getByLabel("Full name")).toBeVisible();
  await page.goBack(); await expect(form).toHaveCount(0); await expect(page).toHaveURL("/resources");
  await page.goBack(); await expect(page).toHaveURL("/courses");

  // A link in the menu: one Back returns to the page the menu was opened on, where it was scrolled to.
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  await press(); await menu.getByRole("link", { name: "Notices" }).click();
  await expect(page).toHaveURL("/notices"); await expect(menu).toBeHidden();
  await page.goBack(); await expect(page).toHaveURL("/courses"); await expect(menu).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(900);

  // The page does not move when the menu closes.
  await press(); await menu.getByRole("button", { name: "Close menu" }).click(); await expect(menu).toBeHidden();
  await expect.poll(() => page.evaluate(() => [window.scrollY, !!history.state?.ntPopup])).toEqual([900, false]);
});

test("on a laptop, Back works as it always did", async ({ page }) => {
  await page.goto("/courses"); await page.goto("/resources");
  await page.getByRole("button", { name: /^Get the free PDF/ }).click();
  await expect(page.getByRole("dialog").getByLabel("Full name")).toBeVisible();
  expect(await page.evaluate(() => !!history.state?.ntPopup)).toBe(false);
  await page.goBack(); await expect(page).toHaveURL("/courses");
});

test("two quick presses of Back open Home, and the next one leaves the website", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const follow = async (name: string, url: string) => { await page.getByRole("button", { name: "Open menu" }).click(); await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name }).click(); await expect(page).toHaveURL(url); };
  const back = (gap?: number) => page.evaluate((gap) => { history.back(); if (gap) setTimeout(() => history.back(), gap); }, gap);
  const hint = page.getByText("Press Back again to exit");
  await page.goto("/courses"); await page.goto("/resources"); // Two pages that were loaded whole, then three through the menu.
  await follow("Notices", "/notices"); await follow("Practice", "/practice"); await follow("Verify certificate", "/verify-certificate");

  await back(); await expect(page).toHaveURL("/practice");
  await page.waitForTimeout(800); // Two slow presses are two pages back, as always.
  await back(); await expect(page).toHaveURL("/notices"); await expect(hint).toHaveCount(0);
  await follow("Practice", "/practice");

  await back(200);
  await expect(page).toHaveURL("/"); await expect(hint).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Learn computers by using them.");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  expect(await page.evaluate(() => (window as unknown as { navigation: { currentEntry: { index: number } } }).navigation.currentEntry.index)).toBe(0);
  await expect(hint).toHaveCount(0); // It goes away by itself.
  await page.goBack(); expect(page.url()).toBe("about:blank");
});

test("a page that was reloaded with the menu open needs only one Back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/courses"); await page.goto("/notices");
  await page.getByRole("button", { name: "Open menu" }).click(); await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!history.state?.ntPopup)).toBe(false);
  await page.goBack(); await expect(page).toHaveURL("/courses");
});
