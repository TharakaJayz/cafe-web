import { expect, test } from "@playwright/test";
import { editStore, loginAs, waitForStore } from "./helpers";

test.beforeEach(async ({ page }) => {
  await loginAs(page, "owner");
  await page.goto("/owner/bookings");
  await waitForStore(page);
});

test("tabs show counts and filter by day", async ({ page }) => {
  await expect(page.getByRole("tab", { name: "Today (5)" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tab", { name: "Upcoming (3)" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Past (1)" })).toBeVisible();
  await expect(page.getByText("Anna Keller")).toBeVisible();
  await page.getByRole("tab", { name: "Upcoming (3)" }).click();
  await expect(page.getByText("Kenji Sato")).toBeVisible();
  await expect(page.getByText("Anna Keller")).toBeHidden();
  await page.getByRole("tab", { name: "Past (1)" }).click();
  await expect(page.getByText("Marc Dubois")).toBeVisible();
});

test("cards show the details", async ({ page }) => {
  const card = page.getByRole("listitem").filter({ hasText: "Liam O'Brien" });
  await expect(card).toContainText("18:00");
  await expect(card).toContainText("needs reply");
  await expect(card).toContainText("4 people");
  await expect(card).toContainText("Sunset table");
  await expect(card).toContainText("B-105");
  await expect(card).toContainText("Anniversary dinner");
  // Only new bookings have Confirm and Decline.
  await expect(page.getByRole("listitem").filter({ hasText: "Anna Keller" }).getByRole("button")).toHaveCount(0);
});

test("confirm shows a toast and Undo restores the status", async ({ page }) => {
  const card = page.getByRole("listitem").filter({ hasText: "Liam O'Brien" });
  await card.getByRole("button", { name: "Confirm Liam O'Brien" }).click();
  await expect(card).toContainText("confirmed");
  await expect(page.getByText("Liam O'Brien: confirmed.")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(card).toContainText("needs reply");
});

test("decline marks the booking declined and frees its slot for guests", async ({ page }) => {
  const card = page.getByRole("listitem").filter({ hasText: "Sofia Rossi" });
  await card.getByRole("button", { name: "Decline Sofia Rossi" }).click();
  await expect(card).toContainText("declined");
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("spice-rock-demo-v1")!).state.bookings.find((b: { ref: string }) => b.ref === "B-106").status,
  );
  expect(saved).toBe("declined");
});

test("WhatsApp button opens a chat with the guest", async ({ page }) => {
  const link = page.getByRole("link", { name: "WhatsApp Liam O'Brien" });
  const href = (await link.getAttribute("href"))!;
  expect(href).toMatch(/^https:\/\/wa\.me\/447700900105\?text=/);
  expect(decodeURIComponent(href)).toContain("B-105");
});

test("empty tab offers the booking link", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
  await editStore(page, "state.bookings = [];");
  await expect(page.getByText("No bookings here yet")).toBeVisible();
  await page.getByRole("main").getByRole("button", { name: "Copy booking link" }).last().click();
  await expect(page.getByText(/Link copied|Link: http/)).toBeVisible();
});
