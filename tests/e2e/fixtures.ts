import { test as base, expect } from "@playwright/test";

export const ADMIN_STATE = "test-results/.auth/admin.json";

/** Each test gets its own address (for rate limits), blocked emails, and fails on browser errors. */
export const test = base.extend<{ errors: string[] }>({
  errors: [async ({ page, context }, run) => {
    const errors: string[] = [];
    await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.${[1, 2, 3].map(() => Math.floor(Math.random() * 250)).join(".")}` });
    await context.route(/api\.emailjs\.com/, (route) => route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, body: "OK" }));
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error" && !/Failed to load resource|emailjs|preflight/i.test(message.text())) errors.push(message.text()); });
    await run(errors);
    expect(errors).toEqual([]);
  }, { auto: true }],
});
export { expect };
