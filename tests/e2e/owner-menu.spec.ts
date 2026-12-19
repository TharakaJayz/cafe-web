import { expect, test } from "@playwright/test";
import { loginAs, waitForStore } from "./helpers";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
const dishes = () =>
  JSON.parse(localStorage.getItem("spice-rock-demo-v1")!).state.dishes as {
    id: string;
    name: { en: string };
    priceLkr: number;
    soldOut: boolean;
    order: number;
    photoUrl?: string;
    category: string;
    tags: string[];
    allergens: string[];
    spice: number;
  }[];

test.describe("owner", () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, "owner");
    await page.goto("/owner/menu");
    await waitForStore(page);
  });

  test("sold-out switch greys the dish on the guest menu, and Undo restores it", async ({ page }) => {
    const sw = page.getByRole("switch", { name: "Chicken kottu available" });
    await expect(sw).toHaveAttribute("aria-checked", "true");
    await sw.click();
    await expect(sw).toHaveAttribute("aria-checked", "false");
    await expect(page.getByText("Chicken kottu is sold out")).toBeVisible();

    const guest = await page.context().newPage();
    await guest.goto("/menu");
    await expect(guest.getByRole("button", { name: /Chicken kottu/ })).toContainText("Sold out");
    await guest.close();

    await page.getByRole("button", { name: "Undo" }).click();
    await expect(sw).toHaveAttribute("aria-checked", "true");
  });

  test("dishes are grouped by category and can be reordered", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /^Kottu/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Move Cheese kottu up" })).toBeDisabled();
    await page.getByRole("button", { name: "Move Cheese kottu down" }).click();
    const order = await page.evaluate(() => {
      const d = (JSON.parse(localStorage.getItem("spice-rock-demo-v1")!).state.dishes as { id: string; order: number; category: string }[])
        .filter((x) => x.category === "kottu")
        .sort((a, b) => a.order - b.order);
      return d.map((x) => x.id);
    });
    expect(order).toEqual(["chicken-kottu", "cheese-kottu"]);
  });

  test("add a dish with a photo and see it on the guest menu", async ({ page }) => {
    await page.getByRole("link", { name: "Add dish" }).click();
    await expect(page.getByRole("heading", { name: "Add a dish" })).toBeVisible();
    await page.getByLabel("Dish name").fill("Fish curry with red rice");
    await page.getByLabel("Price (LKR)").fill("2200");
    await page.getByLabel("Category").selectOption("seafood");
    await page.getByLabel("Short description").fill("Coconut fish curry");
    await page.getByRole("button", { name: "Vegetarian" }).click();
    await page.getByRole("button", { name: "Contains seafood" }).click();
    await page.getByRole("radio", { name: "Medium" }).click();
    await page.locator('input[type="file"]').last().setInputFiles({ name: "dish.png", mimeType: "image/png", buffer: png });
    await page.getByRole("button", { name: "Save dish" }).click();

    await expect(page).toHaveURL(/\/owner\/menu$/);
    await expect(page.getByText("Fish curry with red rice saved. Guests see it now.")).toBeVisible();
    const saved = (await page.evaluate(dishes)).find((d) => d.name.en === "Fish curry with red rice")!;
    expect(saved).toMatchObject({ priceLkr: 2200, category: "seafood", tags: ["veg"], spice: 2, soldOut: false });
    expect(saved.allergens).toContain("shellfish");
    expect(saved.photoUrl).toMatch(/^data:image\//);

    const guest = await page.context().newPage();
    await guest.goto("/menu");
    await expect(guest.getByRole("button", { name: /Fish curry with red rice/ })).toContainText("LKR 2,200");
    await guest.close();
  });

  test("the dish needs a name and a price, and keeps what was typed", async ({ page }) => {
    await page.goto("/owner/menu/new");
    await page.getByLabel("Short description").fill("Keep me");
    await page.getByRole("button", { name: "Save dish" }).click();
    await expect(page.getByText("Give the dish a name.")).toBeVisible();
    await expect(page.getByText("Enter a price in LKR, for example 1800.")).toBeVisible();
    await expect(page.getByLabel("Short description")).toHaveValue("Keep me");
    await page.getByLabel("Dish name").fill("X");
    await expect(page.getByText("Give the dish a name.")).toBeHidden();
  });

  test("edit changes the price, and remove can be undone", async ({ page }) => {
    await page.getByRole("link", { name: "Edit Cheese kottu" }).click();
    await expect(page.getByRole("heading", { name: "Edit dish" })).toBeVisible();
    await expect(page.getByLabel("Dish name")).toHaveValue("Cheese kottu");
    await page.getByLabel("Price (LKR)").fill("1700");
    await page.getByRole("button", { name: "Save dish" }).click();
    await expect(page).toHaveURL(/\/owner\/menu$/);
    expect((await page.evaluate(dishes)).find((d) => d.id === "cheese-kottu")!.priceLkr).toBe(1700);

    await page.getByRole("link", { name: "Edit Cheese kottu" }).click();
    await page.getByRole("button", { name: "Remove dish" }).click();
    await expect(page.getByText("Cheese kottu removed")).toBeVisible();
    expect((await page.evaluate(dishes)).some((d) => d.id === "cheese-kottu")).toBe(false);
    await page.getByRole("button", { name: "Undo" }).click();
    await expect.poll(async () => (await page.evaluate(dishes)).some((d) => d.id === "cheese-kottu")).toBe(true);
  });

  test("leaving with unsaved changes asks first", async ({ page }) => {
    await page.getByRole("link", { name: "Edit Cheese kottu" }).click();
    await page.getByLabel("Dish name").fill("Cheese kottu deluxe");
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByText("You have unsaved changes.")).toBeVisible();
    await page.getByRole("button", { name: "Keep editing" }).click();
    await expect(page.getByLabel("Dish name")).toHaveValue("Cheese kottu deluxe");
    await page.getByRole("button", { name: "Cancel" }).click();
    await page.getByRole("button", { name: "Leave" }).click();
    await expect(page).toHaveURL(/\/owner\/menu$/);
    expect((await page.evaluate(dishes)).find((d) => d.id === "cheese-kottu")!.name.en).toBe("Cheese kottu");
  });
});

test.describe("staff", () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, "staff");
    await page.goto("/owner/menu");
    await waitForStore(page);
  });

  test("cannot add dishes, change prices or remove dishes", async ({ page }) => {
    await expect(page.getByRole("link", { name: "Add dish" })).toHaveCount(0);
    await page.goto("/owner/menu/new");
    await expect(page).toHaveURL(/\/owner\/menu$/);

    await page.getByRole("link", { name: "Edit Cheese kottu" }).click();
    await expect(page.getByLabel("Price (LKR)")).toBeDisabled();
    await expect(page.getByText("Only the owner can change prices.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Remove dish" })).toHaveCount(0);

    await page.getByLabel("Dish name").fill("Cheese kottu special");
    await page.getByRole("button", { name: "Save dish" }).click();
    const d = (await page.evaluate(dishes)).find((x) => x.id === "cheese-kottu")!;
    expect(d.name.en).toBe("Cheese kottu special");
    expect(d.priceLkr).toBe(1650);
  });

  test("can still mark a dish sold out", async ({ page }) => {
    await page.getByRole("switch", { name: "Cheese kottu available" }).click();
    await expect(page.getByText("Cheese kottu is sold out")).toBeVisible();
  });
});
