import type { Page } from "@playwright/test";

/** Each test starts from fresh demo data. */
export async function resetDemo(page: Page) {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
}

/** Signs in to the dashboard as the demo owner or staff member (demo-session cookie). */
export async function loginAs(page: Page, role: "owner" | "staff") {
  await page.context().addCookies([{ name: "demo-session", value: role, url: "http://localhost:3100" }]);
}
