import { expect, test } from "@playwright/test";
import { loginAs, waitForStore } from "./helpers";

test.beforeEach(async ({ page }) => {
  await loginAs(page, "owner");
  await page.goto("/owner/feedback");
  await waitForStore(page);
});

test("shows counters, and puts handled feedback last and dimmed", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Feedback", level: 1 })).toBeVisible();
  const summary = page.getByRole("list", { name: "This week" });
  await expect(summary.getByRole("listitem").nth(2)).toContainText("2");
  await expect(summary.getByRole("listitem").nth(2)).toContainText("Waiting for you");

  const cards = page.getByRole("list").last().getByRole("listitem");
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText("Waited 40 minutes");
  await expect(cards.nth(0)).toContainText("+44 7700 900123");
  await expect(cards.nth(1)).toContainText("No number left");
  await expect(cards.nth(2)).toContainText("booking was not found");
  await expect(cards.nth(2)).toContainText("Handled");
  await expect(cards.nth(2).getByRole("button", { name: "Mark as handled" })).toHaveCount(0);
});

test("Reply opens WhatsApp, and only for guests who left a number", async ({ page }) => {
  await expect(page.getByRole("link", { name: "Reply" })).toHaveCount(2); // f1 and handled f3
  const href = await page.getByRole("link", { name: "Reply" }).first().getAttribute("href");
  expect(href).toContain("https://wa.me/447700900123?text=");
});

test("marking as handled moves it down, and Undo brings it back", async ({ page }) => {
  const first = page.getByRole("list").last().getByRole("listitem").first();
  await first.getByRole("button", { name: "Mark as handled" }).click();
  await expect(page.getByText("Marked as handled")).toBeVisible();
  const summary = page.getByRole("list", { name: "This week" });
  await expect(summary.getByRole("listitem").nth(2)).toContainText("1");
  await expect(page.getByRole("list").last().getByRole("listitem").first()).toContainText("Kottu was too oily");

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(summary.getByRole("listitem").nth(2)).toContainText("2");
  await expect(page.getByRole("list").last().getByRole("listitem").first()).toContainText("Waited 40 minutes");
});

test("a new private rating from a guest shows up here", async ({ page }) => {
  await page.goto("/rate");
  await page.getByRole("radio", { name: "1 star" }).click();
  await page.getByLabel("Tell us what happened").fill("Cold tea");
  await page.getByRole("button", { name: "Send to the owner" }).click();
  await expect(page.getByRole("heading", { name: "Thank you for telling us" })).toBeVisible();
  await page.goto("/owner/feedback");
  await expect(page.getByText("Cold tea")).toBeVisible();
  await expect(page.getByText("just now")).toBeVisible();
});

test("staff can see and handle feedback", async ({ page }) => {
  await loginAs(page, "staff");
  await page.goto("/owner/feedback");
  await expect(page.getByRole("button", { name: "Mark as handled" }).first()).toBeVisible();
});
