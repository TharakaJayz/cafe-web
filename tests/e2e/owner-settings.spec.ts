import { expect, test, type Page } from "@playwright/test";
import { loginAs, waitForStore } from "./helpers";

const state = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("spice-rock-demo-v1")!).state);

test("staff see a locked screen, owner sees the settings", async ({ page }) => {
  await loginAs(page, "staff");
  await page.goto("/owner/settings");
  await expect(page.getByRole("heading", { name: "Only the owner can open settings" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Opening hours" })).toHaveCount(0);
  await page.getByRole("link", { name: "Back to today" }).click();
  await expect(page).toHaveURL(/\/owner$/);
});

test.describe("owner", () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, "owner");
    await page.goto("/owner/settings");
    await waitForStore(page);
    await expect(page.getByRole("heading", { name: "Opening hours" })).toBeVisible();
  });

  test("opening hours: day off, time check, save and Undo", async ({ page }) => {
    await page.getByRole("switch", { name: "Sunday: open" }).click();
    await expect(page.getByLabel("Sunday: opens at")).toHaveCount(0);

    await page.getByLabel("Monday: closes at").fill("06:00");
    await page.getByRole("button", { name: "Save hours" }).click();
    await expect(page.getByText("Monday: Closing time must be after opening time.")).toBeVisible();
    await expect(page.getByLabel("Monday: closes at")).toHaveValue("06:00");

    await page.getByLabel("Monday: closes at").fill("21:00");
    await page.getByRole("button", { name: "Save hours" }).click();
    await expect(page.getByText("Opening hours saved")).toBeVisible();
    const saved = (await state(page)).restaurant.hours;
    expect(saved[0]).toMatchObject({ day: 0, closes: "21:00" });
    expect(saved[6].closed).toBe(true);

    await page.getByRole("button", { name: "Undo" }).click();
    await expect.poll(async () => (await state(page)).restaurant.hours[0].closes).toBe("22:00");
  });

  test("a holiday closure shows Closed today on the website, and can be removed", async ({ page }) => {
    await page.getByRole("button", { name: "Add a holiday closure" }).click();
    const today = await page.evaluate(() => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date()));
    await page.getByLabel("First closed day").fill(today);
    await page.getByLabel("Last closed day").fill(today);
    await page.getByLabel(/Note/).fill("Staff holiday");
    await page.getByRole("button", { name: "Add closure" }).click();
    await expect(page.getByText("Staff holiday")).toBeVisible();

    const guest = await page.context().newPage();
    await guest.goto("/");
    await expect(guest.getByRole("banner").getByText("Closed today").locator("visible=true")).toBeVisible();
    await guest.close();

    await page.getByRole("button", { name: /^Remove closure/ }).click();
    await expect(page.getByText("Closure removed")).toBeVisible();
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(page.getByText("Staff holiday")).toBeVisible();
  });

  test("closure end date can't be before the start", async ({ page }) => {
    await page.getByRole("button", { name: "Add a holiday closure" }).click();
    await page.getByLabel("First closed day").fill("2099-05-10");
    await page.getByLabel("Last closed day").fill("2099-05-08");
    await page.getByRole("button", { name: "Add closure" }).click();
    await expect(page.getByText("The last day can't be before the first day.")).toBeVisible();
  });

  test("bookings: guest limit, times and WhatsApp number", async ({ page }) => {
    await page.getByRole("button", { name: "Fewer guests" }).click();
    await page.getByRole("button", { name: "Fewer guests" }).click();
    await page.getByRole("button", { name: "18:30", exact: true }).click();
    await page.getByRole("button", { name: "12:00", exact: true }).click(); // switch off

    await page.getByLabel("WhatsApp number for bookings and orders").fill("0771");
    await page.getByRole("button", { name: "Save bookings" }).click();
    await expect(page.getByText(/Enter a full number with the country code/).first()).toBeVisible();
    await expect(page.getByLabel("WhatsApp number for bookings and orders")).toHaveValue("0771");

    await page.getByLabel("WhatsApp number for bookings and orders").fill("+94 77 555 0100");
    await page.getByRole("button", { name: "Save bookings" }).click();
    await expect(page.getByText("Booking settings saved")).toBeVisible();
    const r = (await state(page)).restaurant;
    expect(r.maxGuestsPerSlot).toBe(22);
    expect(r.whatsapp).toBe("+94 77 555 0100");
    expect(r.slots.sunset).toContain("18:30");
    expect(r.slots.lunch).not.toContain("12:00");
  });

  test("at least one booking time must stay on", async ({ page }) => {
    for (const time of ["12:00", "12:30", "13:00", "13:30", "17:30", "18:00", "19:00", "19:30", "20:00", "20:30"]) {
      await page.getByRole("button", { name: time, exact: true }).click();
    }
    await page.getByRole("button", { name: "Save bookings" }).click();
    await expect(page.getByText("Switch on at least one time.")).toBeVisible();
  });

  test("exchange rates", async ({ page }) => {
    await page.getByLabel("1 USD = LKR").fill("");
    await page.getByRole("button", { name: "Save rates" }).click();
    await expect(page.getByText("Enter a number above 0.")).toBeVisible();
    await page.getByLabel("1 USD = LKR").fill("320");
    await page.getByLabel("1 EUR = LKR").fill("345.5");
    await page.getByRole("button", { name: "Save rates" }).click();
    await expect(page.getByText("Exchange rates saved")).toBeVisible();
    expect((await state(page)).restaurant.rates).toEqual({ USD: 320, EUR: 345.5 });
  });

  test("QR codes: shown, downloaded, copied and printed on an A6 card", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
    await page.evaluate(() => {
      (window as unknown as { printed: number }).printed = 0;
      window.print = () => {
        (window as unknown as { printed: number }).printed++;
      };
    });
    for (const name of ["Table menu", "Rate your meal", "Book a table", "Pre-order"]) {
      await expect(page.getByRole("img", { name: `QR code: ${name}` })).toBeVisible();
    }
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PNG Table menu" }).click();
    expect((await download).suggestedFilename()).toBe("spice-rock-menu-qr.png");

    await page.getByRole("button", { name: "Copy link Book a table" }).click();
    await expect(page.getByText(/Link copied|Couldn't copy/)).toBeVisible();

    await page.getByRole("button", { name: "Print Rate your meal" }).click();
    await expect(page.getByTestId("qr-print")).toContainText("Scan to rate your meal");
    await expect(page.getByTestId("qr-print")).toContainText("/rate");
    await expect.poll(() => page.evaluate(() => (window as unknown as { printed: number }).printed)).toBe(1);
  });

  test("staff accounts: add with checks, remove with Undo", async ({ page }) => {
    await expect(page.getByText("Kasun")).toBeVisible();
    await page.getByRole("button", { name: "Add staff member" }).click();
    await expect(page.getByText("Enter their name.")).toBeVisible();
    await page.getByLabel("Name", { exact: true }).first().fill("Ruwan");
    await page.getByRole("button", { name: "Add staff member" }).click();
    await expect(page.getByText(/Enter a full number with the country code/).last()).toBeVisible();
    await expect(page.getByLabel("Name", { exact: true }).first()).toHaveValue("Ruwan");

    await page.getByLabel("WhatsApp number", { exact: true }).fill("+94 71 222 3333");
    await page.getByRole("button", { name: "Add staff member" }).click();
    await expect(page.getByText("Ruwan added")).toBeVisible();
    await expect(page.getByText("Staff · +94 71 222 3333")).toBeVisible();

    await page.getByRole("button", { name: "Remove Kasun" }).click();
    await expect(page.getByText("Kasun removed")).toBeVisible();
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(page.getByText("Cashier · +94 77 234 5678")).toBeVisible();
  });

  test("restaurant details and demo reset", async ({ page }) => {
    await page.getByLabel("Address").fill("");
    await page.getByRole("button", { name: "Save details" }).click();
    await expect(page.getByText("Enter the address.")).toBeVisible();
    await page.getByLabel("Address").fill("Station Road, Ella");
    await page.getByLabel("Instagram").fill("@newhandle");
    await page.getByRole("button", { name: "Save details" }).click();
    await expect(page.getByText("Details saved")).toBeVisible();
    const r = (await state(page)).restaurant;
    expect(r).toMatchObject({ address: "Station Road, Ella", instagram: "newhandle" });

    await page.getByRole("button", { name: "Reset demo data" }).click();
    await expect(page.getByText("Demo data reset")).toBeVisible();
    await expect(page.getByLabel("Address")).toHaveValue("Main Street, Ella 90090");
  });
});
