import { expect, test, type Page } from "@playwright/test";
import { editStore, waitForStore } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.context().route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp" }));
  await page.goto("/preorder");
  await waitForStore(page);
});

const send = (page: Page) => page.getByRole("button", { name: "Send on WhatsApp" });
const summary = (page: Page) => page.getByRole("region", { name: "Your order" }).or(page.getByRole("complementary", { name: "Your order" }));

test("adding and removing items updates the total", async ({ page }) => {
  const box = page.getByRole("button", { name: "Add one Hiker breakfast box" });
  await box.click();
  await box.click();
  await page.getByRole("button", { name: "Add one Pot of Ella tea" }).click();
  await expect(summary(page).filter({ visible: true })).toContainText("LKR 3,800");
  await page.getByRole("button", { name: "Remove one Hiker breakfast box" }).click();
  await expect(summary(page).filter({ visible: true })).toContainText("LKR 2,200");
});

test("an empty order shows an error", async ({ page }) => {
  await page.getByLabel("Your name").fill("Chloé Martin");
  await page.getByLabel("WhatsApp number").fill("6 12 34 56 78");
  await send(page).click();
  await expect(page.getByText("Add at least one box or item.")).toBeVisible();
  await page.getByRole("button", { name: "Add one Hiker lunch box" }).click();
  await expect(page.getByText("Add at least one box or item.")).toBeHidden();
});

test("delivery needs a guesthouse, then the order is sent", async ({ page }) => {
  await page.getByRole("button", { name: "Add one Hiker breakfast box" }).click();
  await page.getByRole("button", { name: "Deliver to my guesthouse" }).click();
  await page.getByLabel("Your name").fill("Chloé Martin");
  await page.getByRole("combobox", { name: "Country code" }).selectOption("+33");
  await page.getByLabel("WhatsApp number").fill("6 12 34 56 78");
  await send(page).click();
  await expect(page.getByText("Enter the name of your guesthouse.")).toBeVisible();
  await expect(page).toHaveURL(/\/preorder$/);

  await page.getByLabel("Guesthouse name").fill("Green Hill Homestay");
  const popup = page.waitForEvent("popup");
  await send(page).click();
  const wa = await popup;
  await wa.waitForURL(/wa\.me/);
  expect(decodeURIComponent(wa.url())).toContain("How: Deliver to Green Hill Homestay");
  await expect(page).toHaveURL(/\/preorder\/sent\?ref=P-232/);
  await expect(page.getByRole("heading", { name: "Order sent" })).toBeVisible();
  await expect(page.getByText("1 × Hiker breakfast box")).toBeVisible();
  await expect(page.getByText("LKR 1,600 · pay when you collect")).toBeVisible();
});

test("paused pre-orders disable the form", async ({ page }) => {
  await editStore(page, "state.restaurant.status.preordersOn = false;");
  await expect(page.getByText("Pre-orders are paused right now.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add one Hiker breakfast box" })).toBeDisabled();
  await expect(send(page)).toBeDisabled();
});
