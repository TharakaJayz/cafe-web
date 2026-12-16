import { expect, test, type Page } from "@playwright/test";
import { editStore, waitForStore } from "./helpers";

// WhatsApp opens in a new tab; answer it locally so tests never leave the machine.
test.beforeEach(async ({ page }) => {
  await page.context().route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp" }));
  await page.goto("/book");
  await waitForStore(page);
});

const send = (page: Page) => page.getByRole("button", { name: "Send on WhatsApp" });

test("guest books a table and the owner sees it", async ({ page }) => {
  await page.getByRole("group", { name: "Pick a day" }).getByRole("button", { name: "Tomorrow" }).click();
  await page.getByRole("button", { name: "12:30", exact: true }).click();
  await page.getByRole("button", { name: "More people" }).click();
  await page.getByRole("switch", { name: "Sunset or view table" }).click();
  await page.getByLabel("Your name").fill("Anna Keller");
  await page.getByLabel("WhatsApp number").fill("77 123 4567");
  await page.getByLabel(/Anything we should know/).fill("Anniversary");

  const popup = page.waitForEvent("popup");
  await send(page).click();
  const wa = await popup;
  await expect(wa).toHaveURL(/wa\.me\/94771234567\?text=New%20table%20booking/);
  expect(decodeURIComponent(wa.url())).toContain("People: 3 · Sunset table: yes");

  await expect(page).toHaveURL(/\/book\/sent\?ref=B-110/);
  await expect(page.getByRole("heading", { name: "Request sent" })).toBeVisible();
  await expect(page.getByText("B-110")).toBeVisible();
  await expect(page.getByText("We'll confirm on WhatsApp within 30 minutes")).toBeVisible();

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("spice-rock-demo-v1")!).state.bookings);
  expect(saved.find((b: { ref: string }) => b.ref === "B-110")).toMatchObject({
    name: "Anna Keller",
    phone: "+94 77 123 4567",
    time: "12:30",
    guests: 3,
    sunset: true,
    note: "Anniversary",
    status: "new",
  });
});

test("validation errors appear inline and clear when fixed", async ({ page }) => {
  await send(page).click();
  await expect(page.getByText("Pick a time to continue.")).toBeVisible();
  await expect(page.getByText("Enter your name so we know who to expect.")).toBeVisible();
  await expect(page.getByText("Enter a WhatsApp number with at least 7 digits.")).toBeVisible();
  await expect(page.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");

  await page.getByLabel("Your name").fill("A");
  await expect(page.getByText("Enter your name so we know who to expect.")).toBeHidden();
  await page.getByRole("group", { name: "Pick a day" }).getByRole("button", { name: "Tomorrow" }).click();
  await page.getByRole("button", { name: "12:00", exact: true }).click();
  await expect(page.getByText("Pick a time to continue.")).toBeHidden();

  await page.getByLabel("WhatsApp number").fill("123");
  await send(page).click();
  await expect(page.getByText("Enter your name so we know who to expect.")).toBeVisible();
  await expect(page.getByText("Enter a WhatsApp number with at least 7 digits.")).toBeVisible();
  // The form keeps what the guest typed.
  await expect(page.getByLabel("WhatsApp number")).toHaveValue("123");
  await expect(page).toHaveURL(/\/book$/);
});

test("full times are crossed out", async ({ page }) => {
  await page.getByRole("group", { name: "Pick a day" }).getByRole("button", { name: "Tomorrow" }).click();
  await expect(page.getByRole("button", { name: "18:00, full" })).toBeDisabled();
});

test("fully booked tonight hides evening times for today", async ({ page }) => {
  await editStore(page, "state.restaurant.status.fullyBookedTonight = true;");
  await expect(page.getByText("We're fully booked tonight.")).toBeVisible();
  await expect(page.getByRole("group", { name: "Sunset" })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Dinner" })).toHaveCount(0);
  await page.getByRole("group", { name: "Pick a day" }).getByRole("button", { name: "Tomorrow" }).click();
  await expect(page.getByRole("group", { name: "Dinner" })).toBeVisible();
});
