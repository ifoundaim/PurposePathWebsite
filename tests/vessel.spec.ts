import { expect, test } from "@playwright/test";

test("First Light opens from the portfolio and can finish a dragon session", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("nav").getByRole("link", { name: "VESSEL" })).toHaveAttribute("href", "/vessel/");
  await page.getByRole("link", { name: "Try First Light" }).click();
  await expect(page).toHaveURL(/\/vessel\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("VESSEL");
  await page.getByRole("link", { name: "Play First Light" }).click();
  const demo = page.frameLocator("iframe[data-first-light]");
  const action = (name: string) =>
    demo.locator(".actions").getByRole("button", { name, exact: true });
  await demo.getByRole("button", { name: "Mute", exact: true }).click();
  await action("Lift the lid").click();
  await action("Power on").click();
  await expect(demo.locator(".true-art")).toBeVisible();
  await demo.getByPlaceholder("Give your Sol a name").fill("Dawn");
  await action("Say their name").click();
  await action("Try sample notes").click();
  await expect(demo.locator(".gate")).toContainText("Review the studio quote");
  await action("Read the draft").click();
  const draft = demo.getByLabel("Handoff draft");
  await expect(draft).toHaveValue(/mix the new track/);
  await expect(draft).not.toHaveValue(/studio quote/);
  await action("Close the workday").click();
  await action("Save this Sol").click();
  const download = page.waitForEvent("download");
  await action("Download Sol file").click();
  expect((await download).suggestedFilename()).toBe("VESSEL.sol.json");
});

test("mobile visitors can choose the custom Sol journey or open the standalone demo", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.locator(".menu-button").click();
  await page.locator(".mobile-menu").getByRole("link", { name: "VESSEL" }).click();
  await page.getByRole("link", { name: "Play First Light" }).click();
  const frame = page.locator("iframe[data-first-light]");
  const demo = frame.contentFrame();
  await demo.getByRole("button", { name: "Design my own Sol" }).click();
  await demo.locator(".actions").getByRole("button", { name: "Power on" }).click();
  await expect(demo.getByPlaceholder("Your name, if you like")).toBeVisible();
  await expect.poll(() => demo.locator("body").evaluate(
    node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= window.innerHeight + 1,
  )).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const href = await page.getByRole("link", { name: "Open in a new tab" }).getAttribute("href");
  expect(href).toBe(await frame.getAttribute("src"));
  await page.goto(href!);
  await expect(page.locator(".actions").getByRole("button", { name: "Lift the lid" })).toBeVisible();
});
