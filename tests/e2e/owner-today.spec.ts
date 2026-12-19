import { expect, test } from "@playwright/test";
import { editStore, loginAs, waitForStore } from "./helpers";

test.beforeEach(async ({ page }) => {
  await loginAs(page, "owner");
  await page.goto("/owner");
  await waitForStore(page);
});

test("greets by name and shows counters from the store", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Nimal");
  await expect(page.getByRole("link", { name: /New bookings to confirm/ })).toContainText("3");
  await expect(page.getByRole("link", { name: /New pre-orders/ })).toContainText("1");
  await expect(page.getByRole("link", { name: /Feedback to read/ })).toContainText("2");
});

test("a switch updates the website and Undo puts it back", async ({ page }) => {
  const sw = page.getByRole("switch", { name: "Fully booked tonight" });
  await expect(sw).toHaveAttribute("aria-checked", "false");
  await sw.click();
  await expect(sw).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText("Evening booking times are hidden")).toBeVisible();

  // The guest booking page reads the same store.
  const guest = await page.context().newPage();
  await guest.goto("/book");
  await expect(guest.getByText("We're fully booked tonight.")).toBeVisible();
  await guest.close();

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(sw).toHaveAttribute("aria-checked", "false");
});

test("closing pre-orders pauses the guest page", async ({ page }) => {
  await page.getByRole("switch", { name: "Taking pre-orders" }).click();
  const guest = await page.context().newPage();
  await guest.goto("/preorder");
  await expect(guest.getByText("Pre-orders are paused right now.")).toBeVisible();
  await guest.close();
});

test("timeline lists today's bookings by time and has an empty state", async ({ page }) => {
  const rows = page.getByRole("list").filter({ hasText: "Anna Keller" }).getByRole("listitem");
  // Pick-ups and bookings are mixed and sorted by time.
  await expect(rows.nth(0)).toContainText("08:30");
  await expect(rows.nth(0)).toContainText("P-230");
  await expect(rows.nth(0)).toContainText("preparing");
  await expect(rows.nth(2)).toContainText("12:30");
  await expect(rows.nth(2)).toContainText("Anna Keller");
  await expect(rows.nth(2)).toContainText("confirmed");
  await expect(page.getByText("Liam O'Brien · 4 people · sunset")).toBeVisible();
  await expect(page.getByText("needs reply").first()).toBeVisible();

  await editStore(page, "state.bookings = []; state.preorders = [];");
  await expect(page.getByText("Nothing booked for today yet.")).toBeVisible();
});

test("quick buttons go to the specials and menu screens", async ({ page }) => {
  await page.getByRole("link", { name: "Post today's special" }).click();
  await expect(page).toHaveURL(/\/owner\/specials$/);
  await page.goBack();
  await page.getByRole("link", { name: "Mark something sold out" }).click();
  await expect(page).toHaveURL(/\/owner\/menu$/);
});
