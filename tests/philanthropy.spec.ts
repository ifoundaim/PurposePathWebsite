import { test, expect } from "@playwright/test";

test("the homepage links to the right campaigns and loads all three images", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "Philanthropy" }).click();
  await expect(page).toHaveURL(/\/#philanthropy$/);

  const section = page.getByRole("region", { name: "Who we support" });
  await expect(section).toBeInViewport();
  const destinations = {
    Yasser: "https://www.gofundme.com/f/help-yassers-family-in-gaza-pay-for-rent-food-and-medicine",
    Musa: "/philanthropy/musa/",
    Chance: "https://www.spotfund.com/story/a98afece-4c54-40e1-9b14-924d238d5d3a",
  };
  for (const [name, href] of Object.entries(destinations)) {
    const story = section.getByRole("article", { name });
    await expect(story.getByRole("link")).toHaveAttribute("href", href);
    await expect.poll(() => story.getByRole("img").evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  }
  await expect(page.locator("footer").getByRole("link", { name: "Philanthropy" }))
    .toHaveAttribute("href", "/#philanthropy");
});

test("the mobile menu reaches Musa’s public update without a donation prompt", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator("header").getByRole("link", { name: "Philanthropy" }).click();
  await expect(page.locator("#philanthropy")).toBeInViewport();
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#musa")).toContainText("aren’t accepting donations yet");
  await page.locator("#musa").getByRole("link").click();
  await expect(page.getByRole("heading", { name: "Groceries for Musa’s family" })).toBeVisible();
  await expect(page.getByText("Donations aren’t open yet.")).toBeVisible();
  await expect(page.locator("main a")).toHaveCount(1);
  await page.getByRole("link", { name: "All campaigns" }).click();
  await expect(page.locator("#philanthropy")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
