import { expect, test } from "@playwright/test";
import { loginAs, waitForStore } from "./helpers";

test.beforeEach(async ({ page }) => {
  await loginAs(page, "owner");
  await page.goto("/owner/specials");
  await waitForStore(page);
});

test("posting a special updates the preview, the home page and the menu", async ({ page }) => {
  const preview = page.getByRole("group", { name: "Preview" });
  await expect(preview).toContainText("Jackfruit curry and red rice");

  await page.getByLabel("Dish", { exact: true }).fill("Devilled chicken");
  await page.getByLabel("One line about it").fill("Fresh from the wok");
  await page.getByLabel("Price (LKR)").fill("2100");
  // The preview follows typing before anything is posted.
  await expect(preview).toContainText("Devilled chicken");
  await expect(preview).toContainText("LKR 2,100");

  await page.getByRole("button", { name: "Post special" }).click();
  await expect(page.getByText("Special posted on the website and menu")).toBeVisible();

  const guest = await page.context().newPage();
  await guest.goto("/");
  await expect(guest.getByRole("heading", { name: "Devilled chicken" })).toBeVisible();
  await guest.goto("/menu");
  await expect(guest.getByRole("heading", { name: "Devilled chicken" })).toBeVisible();
  await guest.close();

  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem("spice-rock-demo-v1")!).state.special.title.en)).toBe(
    "Jackfruit curry and red rice",
  );
});

test("the special needs a dish name and a price", async ({ page }) => {
  await page.getByLabel("Dish", { exact: true }).fill("");
  await page.getByLabel("Price (LKR)").fill("");
  await page.getByRole("button", { name: "Post special" }).click();
  await expect(page.getByText("Add a dish name.")).toBeVisible();
  await expect(page.getByText("Add a price in LKR, for example 1800.")).toBeVisible();
  await page.getByLabel("Dish", { exact: true }).fill("Dhal");
  await expect(page.getByText("Add a dish name.")).toBeHidden();
});

test("events can be added and removed with Undo", async ({ page }) => {
  await expect(page.getByText("Live acoustic night")).toBeVisible();
  await expect(page.getByText("Village BBQ night")).toBeVisible();

  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Enter an event name.")).toBeVisible();

  await page.getByLabel("Event name").fill("Poetry evening");
  await page.getByLabel("Details").fill("Open mic on the terrace");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Poetry evening")).toBeVisible();
  await expect(page.getByLabel("Event name")).toHaveValue("");

  const guest = await page.context().newPage();
  await guest.goto("/");
  await expect(guest.getByRole("heading", { name: "Poetry evening" })).toBeVisible();
  await guest.close();

  await page.getByRole("button", { name: "Remove Live acoustic night" }).click();
  await expect(page.getByText("Event removed")).toBeVisible();
  await expect(page.getByText("Live acoustic night")).toBeHidden();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Live acoustic night")).toBeVisible();
});
