import { expect, test, type Page } from "@playwright/test";
import { loginAs, waitForStore } from "./helpers";

const guestRoutes = ["/", "/menu", "/book", "/book/sent", "/preorder", "/preorder/sent", "/rate", "/no-such-page"];
const ownerRoutes = [
  "/owner",
  "/owner/bookings",
  "/owner/orders",
  "/owner/menu",
  "/owner/menu/new",
  "/owner/menu/hopper",
  "/owner/specials",
  "/owner/feedback",
  "/owner/settings",
  "/owner/more",
];

// The guide's viewport list: phones first, then tablets and desktops.
const phoneWidths = [320, 360, 390, 412];
const wideWidths = [768, 1024, 1440, 1920];

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test.describe("no horizontal overflow", () => {
  test("guest pages", async ({ page, isMobile }) => {
    for (const width of isMobile ? phoneWidths : wideWidths) {
      await page.setViewportSize({ width, height: width < 700 ? 740 : 900 });
      for (const route of guestRoutes) {
        await page.goto(route);
        await waitForStore(page);
        expect(await overflow(page), `${route} at ${width}px`).toBeLessThanOrEqual(0);
      }
    }
  });

  test("dashboard pages, as owner", async ({ page, isMobile }) => {
    await loginAs(page, "owner");
    for (const width of isMobile ? phoneWidths : wideWidths) {
      await page.setViewportSize({ width, height: width < 700 ? 740 : 900 });
      for (const route of ownerRoutes) {
        await page.goto(route);
        await waitForStore(page);
        await expect(page.getByRole("main")).toBeVisible();
        expect(await overflow(page), `${route} at ${width}px`).toBeLessThanOrEqual(0);
      }
    }
  });

  test("dashboard login", async ({ page, isMobile }) => {
    for (const width of isMobile ? phoneWidths : wideWidths) {
      await page.setViewportSize({ width, height: 740 });
      await page.goto("/owner/login");
      expect(await overflow(page), `login at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
});

test.describe("navigation matches the device", () => {
  test("guest bottom bar is phone only", async ({ page, isMobile }) => {
    await page.goto("/menu");
    const bar = page.getByRole("navigation", { name: "Quick actions" });
    if (isMobile) await expect(bar).toBeVisible();
    else await expect(bar).toBeHidden();
  });

  test("dashboard: bottom tabs on phones, sidebar on desktop", async ({ page, isMobile }) => {
    await loginAs(page, "owner");
    await page.goto("/owner");
    const nav = page.locator("nav[aria-label='Dashboard']:visible");
    await expect(nav).toHaveCount(1);
    if (isMobile) {
      await expect(nav.getByRole("link", { name: "More" })).toBeVisible();
      const box = await nav.boundingBox();
      expect(box!.y + box!.height).toBeGreaterThan(700); // pinned to the bottom of the screen
    } else {
      await expect(nav.getByRole("link", { name: "Settings" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "More" })).toHaveCount(0);
    }
  });

  test("content isn't hidden behind the bottom tabs on phones", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phones only");
    await loginAs(page, "owner");
    await page.goto("/owner/settings");
    await waitForStore(page);
    await page.getByRole("button", { name: "Reset demo data" }).scrollIntoViewIfNeeded();
    const button = await page.getByRole("button", { name: "Reset demo data" }).boundingBox();
    const nav = await page.locator("nav[aria-label='Dashboard']:visible").boundingBox();
    expect(button!.y + button!.height).toBeLessThanOrEqual(nav!.y);
  });
});

test.describe("dialogs fit the screen", () => {
  const fits = async (page: Page, name: string | RegExp) => {
    const dialog = page.getByRole("dialog", { name });
    await expect(dialog).toBeVisible();
    const view = page.viewportSize()!;
    // The sheet slides up, so wait for it to settle before measuring.
    await expect
      .poll(async () => {
        const box = (await dialog.boundingBox())!;
        return box.x >= -1 && box.x + box.width <= view.width + 1 && box.y + box.height <= view.height + 1;
      })
      .toBe(true);
    return dialog;
  };

  test("dish details", async ({ page }) => {
    await page.goto("/menu");
    await page.getByRole("button", { name: /Jackfruit curry and red rice/ }).click();
    const dialog = await fits(page, /Jackfruit curry/);
    const close = dialog.getByRole("button", { name: "Back to menu" });
    const closeBox = (await close.boundingBox())!;
    expect(closeBox.height).toBeGreaterThanOrEqual(43);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("photo viewer", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open photo: The rooftop at sunset" }).click();
    const viewer = await fits(page, "Photos");
    await expect(viewer.getByRole("button", { name: "Next photo" })).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();
  });

  test("keyboard focus stays inside the dish dialog", async ({ page }) => {
    await page.goto("/menu");
    await page.getByRole("button", { name: /Jackfruit curry and red rice/ }).click();
    const dialog = page.getByRole("dialog", { name: /Jackfruit curry/ });
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
  });
});
