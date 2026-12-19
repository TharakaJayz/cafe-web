import { expect, test } from "@playwright/test";
import { editStore, waitForStore } from "./helpers";

test("gallery viewer opens, moves and closes", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open photo: The rooftop at sunset" }).click();
  const viewer = page.getByRole("dialog", { name: "Photos" });
  await expect(viewer).toBeVisible();
  await expect(viewer).toContainText("1 of 7");
  await viewer.getByRole("button", { name: "Next photo" }).click();
  await expect(viewer).toContainText("2 of 7");
  await page.keyboard.press("ArrowRight");
  await expect(viewer).toContainText("3 of 7");
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
});

test("home shows the owner's special and events from the store", async ({ page }) => {
  await page.goto("/");
  await editStore(
    page,
    `state.special.title = { en: "Devilled chicken" }; state.events[0].title = { en: "Poetry evening" };`,
  );
  await expect(page.getByRole("heading", { name: "Devilled chicken" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Poetry evening" })).toBeVisible();
});

test("closing the café updates the open badge", async ({ page }) => {
  await page.goto("/");
  await editStore(page, "state.restaurant.status.open = false;");
  await expect(page.getByRole("banner")).toContainText("Closed");
});

test("sold-out dish is greyed on the menu after the switch changes", async ({ page }) => {
  await page.goto("/menu");
  await waitForStore(page);
  const dish = page.getByRole("button", { name: /Chicken kottu/ });
  await expect(dish).not.toContainText("Sold out");
  await editStore(page, `state.dishes.find((d) => d.id === "chicken-kottu").soldOut = true;`);
  await expect(dish).toContainText("Sold out");
  // The photo is greyed and the name struck through; the text stays readable.
  await expect(dish.getByRole("heading", { name: "Chicken kottu" })).toHaveClass(/line-through/);
});

test("menu deep link opens the dish with its allergens", async ({ page }) => {
  await page.goto("/menu#watalappan");
  const dialog = page.getByRole("dialog", { name: "Watalappan" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("egg, dairy, nuts");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/menu$/);
});
