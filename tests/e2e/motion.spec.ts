import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/** Animations run here (reduced motion is off). Each test guards against a bug that has happened. */
const jump = (page: Page, top: number) => page.evaluate((value) => window.scrollTo({ top: value, behavior: "instant" }), top);

test("dialogs rise straight up instead of flying in from a corner", async ({ page }) => {
  await page.goto("/resources");
  await page.evaluate(() => {
    const seen: number[] = []; Object.assign(window, { seen });
    const look = () => { const box = document.querySelector("[role=dialog]")?.getBoundingClientRect(); if (box) seen.push(box.left + box.width / 2 - document.documentElement.clientWidth / 2); if (seen.length < 40) requestAnimationFrame(look); };
    look();
  });
  await page.getByRole("button", { name: /^Get the free PDF/ }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { seen: number[] }).seen.length)).toBeGreaterThanOrEqual(40);
  expect(await page.evaluate(() => Math.max(...(window as unknown as { seen: number[] }).seen.map(Math.abs)))).toBeLessThan(12);
});

test("starting to scroll does not move the page content", async ({ page }) => {
  await page.goto("/courses");
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(500);
  expect(await height()).toBe(before);
});

test("course cards keep their design after fading in", async ({ page }) => {
  await page.goto("/courses");
  await page.getByRole("heading", { name: "Typing" }).scrollIntoViewIfNeeded();
  const card = page.locator("div.rounded-xl").filter({ has: page.getByRole("heading", { name: "Typing" }) });
  await expect(card).toHaveCSS("opacity", "1");
  await page.waitForTimeout(900);
  await expect(card).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

test("home text never shows, vanishes and shows again", async ({ page }) => {
  await page.addInitScript(() => {
    const seen: number[] = []; Object.assign(window, { seen });
    const look = () => { const text = document.querySelector("h1 + p"); if (text) seen.push(Number(getComputedStyle(text).opacity)); if (seen.length < 120) requestAnimationFrame(look); };
    requestAnimationFrame(look);
  });
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => (window as unknown as { seen: number[] }).seen.length), { timeout: 30_000 }).toBeGreaterThanOrEqual(120); // A busy computer draws few frames a second.
  const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen);
  expect(seen.every((value, index) => index === 0 || value >= seen[index - 1]!)).toBe(true);
  expect(seen.at(-1)).toBe(1);
});

test("each step lights up as the message arrives, not before", async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 1366, height: 850 });
  await page.goto("/");
  const start = await page.evaluate(() => document.querySelector("[data-hold]")!.getBoundingClientRect().top + window.scrollY);
  await jump(page, start);
  const lit = page.locator("[data-steps] .border-signal");
  await expect(lit).toHaveCount(1);
  // Down and up again. Each time a light changes, the packet must be at that station of the drawing.
  const changes = await page.evaluate(async (top) => {
    const stations = [[84, 214], [206, 158], [316, 176], [470, 268], [84, 150]] as const;
    const packet = document.querySelector<SVGGElement>("[data-scene] [data-packet]")!;
    const count = () => document.querySelectorAll("[data-steps] .border-signal").length;
    const found: { step: string; away: number }[] = []; let before = count();
    const frame = async () => {
      await new Promise(requestAnimationFrame);
      const now = count(); if (now === before) return;
      const { e, f } = packet.transform.baseVal.consolidate()!.matrix, [x, y] = stations[Math.max(now, before) - 1]!;
      found.push({ step: `${before}>${now}`, away: Math.hypot(e - x, f - y) }); before = now;
    };
    for (let y = 0; y <= 2400; y += 12) { window.scrollTo(0, top + y); await frame(); }
    for (let rest = 0; rest < 900 && count() < 5; rest++) await frame();
    for (let y = 2400; y >= 0; y -= 12) { window.scrollTo(0, top + y); await frame(); }
    for (let rest = 0; rest < 900 && count() > 1; rest++) await frame();
    return found;
  }, start);
  expect(changes.map((change) => change.step)).toEqual(["1>2", "2>3", "3>4", "4>5", "5>4", "4>3", "3>2", "2>1"]);
  for (const change of changes) expect(change.away, change.step).toBeLessThan(40);
  for (const [distance, steps] of [[375, 2], [2385, 5], [750, 3], [1830, 4], [0, 1]] as const) { await jump(page, start + distance); await expect(lit, `at ${distance}px`).toHaveCount(steps, { timeout: 15_000 }); }
});

test("on a phone the steps light up while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.mouse.wheel(0, 60); // The movement loads on the first scroll.
  const lit = page.locator("[data-steps] .border-signal");
  await expect(lit).toHaveCount(1);
  // One hard flick to the last step. The message still walks there, with the drawing in view.
  await page.locator("[data-steps] > li").last().evaluate((step) => step.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(1500);
  expect(await lit.count()).toBeLessThan(4);
  await expect(page.locator("[data-art]")).toBeInViewport({ ratio: 1 });
  await expect(lit).toHaveCount(5, { timeout: 15_000 });
});

test("numbers count up to the right value", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 600 });
  await page.goto("/");
  const number = page.getByLabel("New Tech in numbers").locator("dd").first();
  await number.scrollIntoViewIfNeeded();
  await expect(number).toHaveText("500+");
  await page.waitForTimeout(400);
  await expect(number).toHaveText("500+");
});

test("going back returns to the same place on the home page", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 850 });
  await page.goto("/");
  const link = page.locator("#enquire").locator("xpath=preceding-sibling::section[1]").getByRole("link");
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  const before = await page.evaluate(() => window.scrollY);
  await link.click();
  await expect(page).toHaveURL("/resources");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL("/");
  await expect.poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(40);
});

test("leaving a page in the middle of its animations causes no errors", async ({ page }) => {
  for (let round = 0; round < 3; round++) {
    await page.goto("/");
    await page.mouse.wheel(0, 700 * (round + 1));
    await page.waitForTimeout(120);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Courses" }).click();
    await expect(page).toHaveURL("/courses");
    await page.goBack();
    await page.waitForTimeout(200);
    await page.setViewportSize({ width: round % 2 ? 1280 : 800, height: 720 });
    await page.waitForTimeout(300);
    await page.setViewportSize({ width: 1280, height: 720 });
  }
});

test("links to the enquiry form land on it, however the visitor arrives", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const place = () => page.evaluate(() => Math.round(document.querySelector("#enquire")?.getBoundingClientRect().top ?? 9999));
  await page.goto("/#enquire");
  await expect.poll(place).toBe(96);
  for (const start of ["/courses", "/"]) {
    await page.goto(start);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Enquire" }).click();
    await expect.poll(place).toBe(96);
    await page.waitForTimeout(600);
    expect(await place()).toBe(96); // and nothing moves it afterwards
  }
});

test("the internet scene fits the screen while it holds still", async ({ page }) => {
  for (const [width, height] of [[1024, 600], [1366, 640], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await jump(page, await page.evaluate(() => document.querySelector("[data-hold]")!.getBoundingClientRect().top + window.scrollY + 800));
    await expect(page.locator("[data-scene] h2")).toBeInViewport({ ratio: 1 });
    await expect(page.locator("[data-scene]").getByRole("link")).toBeInViewport({ ratio: 1 });
  }
});
