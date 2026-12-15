import { expect, test } from "@playwright/test";

test("home page shows the hero and booking actions", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Curry, coffee");
  await expect(page.getByRole("link", { name: /Book a table/ }).first()).toBeVisible();
});

test("phones get the bottom action bar, desktops don't", async ({ page, isMobile }) => {
  await page.goto("/");
  const bar = page.getByRole("navigation", { name: "Quick actions" });
  if (isMobile) await expect(bar).toBeVisible();
  else await expect(bar).toBeHidden();
});

test("menu switches currency and opens a dish", async ({ page }) => {
  await page.goto("/menu");
  const dish = page.getByRole("button", { name: /Jackfruit curry and red rice/ });
  await expect(dish).toContainText("LKR 1,850");
  await page.getByRole("button", { name: "USD", exact: true }).click();
  await expect(dish).toContainText("$6.2");
  await dish.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Back to menu" }).click();
  await expect(dialog).toBeHidden();
});

test("menu language switch translates labels", async ({ page }) => {
  await page.goto("/menu");
  await page.getByRole("button", { name: "Deutsch" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Speisekarte");
});

test("menu filters hide spicy dishes", async ({ page }) => {
  await page.goto("/menu");
  await page.getByRole("button", { name: "Not spicy" }).click();
  await expect(page.getByRole("button", { name: /Chicken kottu/ })).toHaveCount(0);
});

test("unknown pages show the friendly 404", async ({ page }) => {
  await page.goto("/does-not-exist");
  await expect(page.getByRole("heading", { name: "This page wandered off" })).toBeVisible();
});
