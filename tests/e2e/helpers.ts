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

/** Waits until the page has hydrated and saved the demo store. */
export async function waitForStore(page: Page) {
  await page.waitForFunction(() => localStorage.getItem("spice-rock-demo-v1") !== null);
}

/** Changes the demo store directly, then reloads so the page reads it. */
export async function editStore(page: Page, edit: string) {
  await waitForStore(page);
  await page.evaluate((code) => {
    const saved = JSON.parse(localStorage.getItem("spice-rock-demo-v1")!);
    new Function("state", code)(saved.state);
    localStorage.setItem("spice-rock-demo-v1", JSON.stringify(saved));
  }, edit);
  await page.reload();
}
