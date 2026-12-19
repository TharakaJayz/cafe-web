import { expect, test } from "@playwright/test";
import { editStore, loginAs } from "./helpers";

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

test("the menu reads the shared demo store", async ({ page }) => {
  await page.goto("/menu");
  await editStore(page, `state.dishes.find((d) => d.id === "jackfruit").soldOut = true;`);
  await expect(page.getByRole("button", { name: /Jackfruit curry and red rice/ })).toContainText("Sold out");
});
