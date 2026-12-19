import { expect, test } from "@playwright/test";
import { loginAs, waitForStore } from "./helpers";

test.describe("More screen", () => {
  test("links to the other screens, with unread feedback", async ({ page }) => {
    await loginAs(page, "owner");
    await page.goto("/owner/more");
    await waitForStore(page);
    await expect(page.getByRole("heading", { name: "More", level: 1 })).toBeVisible();
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: /Feedback/ })).toContainText("2");
    await expect(main.getByRole("link", { name: "View website" })).toHaveAttribute("href", "/");
    await main.getByRole("link", { name: "Specials and events" }).click();
    await expect(page).toHaveURL(/\/owner\/specials$/);
  });

  test("staff see Settings marked owner only", async ({ page }) => {
    await loginAs(page, "staff");
    await page.goto("/owner/more");
    const settings = page.getByRole("main").getByRole("link", { name: /Settings/ });
    await expect(settings).toContainText("Owner only");
    await settings.click();
    await expect(page.getByRole("heading", { name: "Only the owner can open settings" })).toBeVisible();
  });

  test("language switch changes the dashboard to Sinhala and Tamil", async ({ page }) => {
    await loginAs(page, "owner");
    await page.goto("/owner/more");
    await waitForStore(page);
    await page.getByRole("main").getByLabel("Dashboard language").selectOption("si");
    await expect(page.getByRole("heading", { name: "තවත්", level: 1 })).toBeVisible();
    await page.goto("/owner/settings");
    await expect(page.getByRole("heading", { name: "සැකසුම්", level: 1 })).toBeVisible();
    await page.goto("/owner/more");
    await page.getByRole("main").getByRole("combobox").selectOption("ta");
    await expect(page.getByRole("heading", { name: "மேலும்", level: 1 })).toBeVisible();
    await page.goto("/owner/feedback");
    await expect(page.getByRole("heading", { name: "கருத்துகள்", level: 1 })).toBeVisible();
    // Back to English so other tests aren't affected (each test has a fresh context anyway).
  });

  test("Log out returns to the login screen", async ({ page }) => {
    await loginAs(page, "owner");
    await page.goto("/owner/more");
    await waitForStore(page);
    await page.getByRole("main").getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/owner\/login/);
  });
});
