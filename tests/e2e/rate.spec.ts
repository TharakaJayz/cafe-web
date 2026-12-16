import { expect, test } from "@playwright/test";
import { waitForStore } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/rate");
  await waitForStore(page);
});

test("5 stars shows the Google button", async ({ page }) => {
  await page.getByRole("radio", { name: "5 stars" }).click();
  await expect(page.getByText("Excellent", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Share it on Google" })).toHaveAttribute("href", /google\./);
  await expect(page.getByRole("link", { name: "Maybe later" })).toBeVisible();
});

test("arrow keys move between stars", async ({ page }) => {
  await page.getByRole("radio", { name: "1 star" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "2 stars" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("radio", { name: "2 stars" })).toBeFocused();
});

test("2 stars needs text and saves feedback for the owner", async ({ page }) => {
  await page.getByRole("radio", { name: "2 stars" }).click();
  await page.getByRole("button", { name: "Send to the owner" }).click();
  await expect(page.getByText("Write a few words so the owner knows what happened.")).toBeVisible();

  await page.getByLabel("Tell us what happened").fill("Food was cold");
  await page.getByLabel(/WhatsApp number, if you'd like a reply/).fill("+44 7700 900456");
  await page.getByRole("button", { name: "Send to the owner" }).click();
  await expect(page.getByRole("heading", { name: "Thank you for telling us" })).toBeVisible();

  const feedback = await page.evaluate(() => JSON.parse(localStorage.getItem("spice-rock-demo-v1")!).state.feedback[0]);
  expect(feedback).toMatchObject({ stars: 2, text: "Food was cold", phone: "+44 7700 900456", handled: false });

  await page.reload();
  await expect(page.getByRole("heading", { name: "Thanks, you've already rated today" })).toBeVisible();
});
