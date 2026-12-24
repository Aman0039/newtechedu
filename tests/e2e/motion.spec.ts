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
  await expect.poll(() => page.evaluate(() => (window as unknown as { seen: number[] }).seen.length)).toBeGreaterThanOrEqual(120);
  const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen);
  expect(seen.every((value, index) => index === 0 || value >= seen[index - 1]!)).toBe(true);
  expect(seen.at(-1)).toBe(1);
});

test("each step lights up as the message arrives, not before", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 850 });
  await page.goto("/");
  const start = await page.evaluate(() => document.querySelector("[data-hold]")!.getBoundingClientRect().top + window.scrollY);
  await jump(page, start);
  await expect(page.locator("[data-steps] .border-signal")).toHaveCount(1);
  for (const distance of [0, 250, 500, 820, 1220, 1590, 900]) {
    await jump(page, start + distance);
    // Every frame for 0.9s. The lights may be a few frames behind a fast dot, but never stay wrong.
    const wrong = await page.evaluate(async () => {
      const dot = document.querySelector<HTMLElement>("[data-scene] [data-packet]")!; let now = 0, longest = 0;
      for (const end = performance.now() + 900; performance.now() < end;) {
        await new Promise(requestAnimationFrame);
        const lit = document.querySelectorAll("[data-steps] .border-signal").length - 1;
        now = lit === Math.floor(parseFloat(dot.style.left) / 25 + 0.12) ? 0 : now + 1; longest = Math.max(longest, now);
      }
      return { longest, atRest: now };
    });
    expect(wrong.atRest, `at ${distance}px`).toBe(0);
    expect(wrong.longest, `at ${distance}px`).toBeLessThanOrEqual(4);
  }
});

test("on a phone the steps light up while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const lit = page.locator("[data-steps] .border-signal");
  await expect(lit).toHaveCount(1);
  await page.locator("[data-steps] > li").last().scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 700);
  await expect(lit).toHaveCount(5);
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
