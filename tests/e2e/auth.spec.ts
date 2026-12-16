import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test("dashboard redirects to login without a session", async ({ page }) => {
  await page.goto("/owner");
  await expect(page).toHaveURL(/\/owner\/login$/);
  await page.goto("/owner/bookings");
  await expect(page).toHaveURL(/\/owner\/login\?next=%2Fowner%2Fbookings$/);
});

test("a signed-in visitor skips the login screen", async ({ page }) => {
  await loginAs(page, "owner");
  await page.goto("/owner/login");
  await expect(page).toHaveURL(/\/owner$/);
});

test("demo login sets the session and log out clears it", async ({ page, isMobile }) => {
  await page.goto("/owner/login");
  await page.getByRole("button", { name: "Log in as Staff (demo)" }).click();
  await expect(page).toHaveURL(/\/owner$/);
  test.skip(isMobile, "Log out lives in the More screen on phones");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/owner\/login$/);
});

test("the menu reads the shared demo store", async ({ page }) => {
  await page.goto("/menu");
  await page.evaluate(() => {
    const raw = localStorage.getItem("spice-rock-demo-v1");
    const saved = raw ? JSON.parse(raw) : null;
    if (!saved) throw new Error("demo store was not saved");
    saved.state.dishes.find((d: { id: string }) => d.id === "jackfruit").soldOut = true;
    localStorage.setItem("spice-rock-demo-v1", JSON.stringify(saved));
  });
  await page.reload();
  await expect(page.getByRole("button", { name: /Jackfruit curry and red rice/ })).toContainText("Sold out");
});
