import { expect, test, type Page } from "@playwright/test";
import { loginAs, waitForStore } from "./helpers";

test.beforeEach(async ({ page }) => {
  await loginAs(page, "owner");
  await page.goto("/owner/orders");
  await waitForStore(page);
});

/** Phones show one step at a time behind tabs; desktop shows all four columns. */
async function showStep(page: Page, isMobile: boolean, step: string, count: number) {
  if (isMobile) await page.getByRole("tab", { name: `${step} (${count})` }).click();
}

test("steps show their orders with counts", async ({ page, isMobile }) => {
  if (isMobile) {
    for (const [step, n] of [["New", 1], ["Preparing", 1], ["Ready", 1], ["Collected", 1]] as const)
      await expect(page.getByRole("tab", { name: `${step} (${n})` })).toBeVisible();
  } else {
    await expect(page.getByRole("tab")).toHaveCount(0);
    for (const step of ["New", "Preparing", "Ready", "Collected"])
      await expect(page.getByRole("heading", { name: new RegExp(`^${step}`) })).toBeVisible();
  }
  const card = page.getByRole("listitem").filter({ hasText: "P-231" });
  await expect(card).toContainText("Chloé M.");
  await expect(card).toContainText("2 × Hiker breakfast box");
  await expect(card).toContainText("05:45");
  await expect(card).toContainText("Pick up");
  await expect(card).toContainText("LKR 3,200");
});

test("one big button moves an order along, with Undo", async ({ page, isMobile }) => {
  await page.getByRole("button", { name: "Start preparing P-231" }).click();
  await expect(page.getByText("P-231 is being prepared.")).toBeVisible();
  await showStep(page, isMobile, "Preparing", 2);
  await expect(page.getByRole("button", { name: "Mark ready P-231" })).toBeVisible();
  await page.getByRole("button", { name: "Mark ready P-231" }).click();
  await expect(page.getByText(/P-231 is ready\. Tap WhatsApp on the card to tell Chloé M\./)).toBeVisible();

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: "Mark ready P-231" })).toBeVisible();
  const status = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("spice-rock-demo-v1")!).state.preorders.find((o: { ref: string }) => o.ref === "P-231").status,
  );
  expect(status).toBe("preparing");
});

test("ready orders can be marked collected and have a ready message", async ({ page, isMobile }) => {
  await showStep(page, isMobile, "Ready", 1);
  const link = page.getByRole("link", { name: "WhatsApp Ana P." });
  expect(decodeURIComponent((await link.getAttribute("href"))!)).toContain("P-229 is ready");
  await page.getByRole("button", { name: "Mark collected P-229" }).click();
  await showStep(page, isMobile, "Collected", 2);
  await expect(page.getByRole("listitem").filter({ hasText: "P-229" })).toBeVisible();
  await expect(page.getByRole("button", { name: /P-229/ })).toHaveCount(0);
});

test("a guest's pre-order lands in New", async ({ page, isMobile }) => {
  await page.context().route("https://wa.me/**", (r) => r.fulfill({ body: "x" }));
  const guest = await page.context().newPage();
  await guest.goto("/preorder");
  await waitForStore(guest);
  await guest.getByRole("button", { name: "Add one Train day box" }).click();
  await guest.getByLabel("Your name").fill("Maya Ortiz");
  await guest.getByLabel("WhatsApp number").fill("612345678");
  await guest.getByRole("button", { name: "Send on WhatsApp" }).click();
  await expect(guest).toHaveURL(/\/preorder\/sent/);
  await guest.close();
  await showStep(page, isMobile, "New", 2);
  await expect(page.getByRole("listitem").filter({ hasText: "Maya Ortiz" })).toContainText("P-232");
});
