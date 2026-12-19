import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/owner/login");
});

test("demo login as owner opens the dashboard", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(/\/owner$/);
  await expect(page.getByRole("heading", { name: /Good (morning|afternoon|evening), Nimal|Today/ }).first()).toBeVisible();
  const cookies = await page.context().cookies();
  expect(cookies.find((c) => c.name === "demo-session")?.value).toBe("owner");
});

test("demo login as staff sets the staff role", async ({ page }) => {
  await page.getByRole("button", { name: "Staff", exact: true }).click();
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(/\/owner$/);
  const cookies = await page.context().cookies();
  expect(cookies.find((c) => c.name === "demo-session")?.value).toBe("staff");
});

test("errors appear inline and the fields keep their values", async ({ page }) => {
  await page.getByLabel("Email").fill("");
  await page.getByLabel("Password", { exact: true }).fill("abc");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByText("Enter your email address.")).toBeVisible();
  await expect(page.getByText("Your password needs at least 6 characters.")).toBeVisible();
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue("abc");
  await expect(page).toHaveURL(/\/owner\/login/);

  await page.getByLabel("Email").fill("anna@spicerock.lk");
  await expect(page.getByText("Enter your email address.")).toBeHidden();
});

test("password can be shown and hidden", async ({ page }) => {
  const password = page.getByLabel("Password", { exact: true });
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
});

test("forgot password shows the reset toast", async ({ page }) => {
  await page.getByRole("button", { name: "Forgot password?" }).click();
  await expect(page.getByText("We've sent a reset link to nimal@spicerock.lk")).toBeVisible();
});

test("the guard sends you back to the page you wanted", async ({ page }) => {
  await page.goto("/owner/bookings");
  await expect(page).toHaveURL(/\/owner\/login\?next=%2Fowner%2Fbookings/);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(/\/owner\/bookings$/);
});

test("language chips switch the screen language", async ({ page }) => {
  await page.getByRole("button", { name: "தமிழ்" }).click();
  await expect(page.getByRole("button", { name: "தமிழ்" })).toHaveAttribute("aria-pressed", "true");
  const cookies = await page.context().cookies();
  expect(cookies.find((c) => c.name === "NEXT_LOCALE")?.value).toBe("ta");
});
