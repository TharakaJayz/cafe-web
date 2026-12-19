import { expect, test } from "@playwright/test";
import { loginAs, waitForStore } from "./helpers";

const routes = [
  "/owner",
  "/owner/bookings",
  "/owner/orders",
  "/owner/menu",
  "/owner/menu/new",
  "/owner/specials",
  "/owner/feedback",
  "/owner/settings",
  "/owner/more",
];

for (const locale of ["si", "ta"]) {
  test(`owner screens in ${locale} fit a 360px phone and have no missing text`, async ({ page }) => {
    const missing: string[] = [];
    page.on("console", (m) => {
      if (/MISSING_MESSAGE|IntlError|FORMATTING_ERROR/.test(m.text())) missing.push(m.text());
    });
    await page.setViewportSize({ width: 360, height: 740 });
    await page.context().addCookies([{ name: "NEXT_LOCALE", value: locale, url: "http://localhost:3100" }]);
    await loginAs(page, "owner");
    for (const route of routes) {
      await page.goto(route);
      await waitForStore(page);
      await expect(page.getByRole("main").getByRole("heading").first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${route} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
    expect(missing).toEqual([]);
  });
}
