import { readFile } from "node:fs/promises";
import { expect, test, type FrameLocator } from "@playwright/test";

const demoPath = "/demos/vessel-first-light.html";
const action = (demo: FrameLocator, name: string) =>
  demo.locator(".actions").getByRole("button", { name, exact: true });

async function wake(demo: FrameLocator) {
  await expect(demo.locator(".cover")).toBeVisible();
  await expect(demo.locator(".true-art")).not.toHaveAttribute("src", /.+/);
  await expect(demo.getByRole("form")).toHaveCount(0);
  await demo.getByRole("button", { name: "Mute", exact: true }).click();
  await action(demo, "Lift the lid").click();
  await action(demo, "Lift the VESSEL").click();
  await expect(demo.locator(".plate.off")).toBeVisible();
  await action(demo, "Power on").click();
  await expect(demo.locator(".screen-label")).toHaveText("Starseed");
  await expect(demo.locator(".true-art")).toBeHidden();
}

async function interview(demo: FrameLocator) {
  await wake(demo);
  await demo.getByPlaceholder("Your name, if you like").fill("Visitor");
  await action(demo, "Say hello").click();
  for (const answer of ["Playing guitar", "Our music sessions", "Encourage me to sing"]) {
    await demo.locator("textarea").fill(answer);
    await action(demo, "Tell Sol").click();
  }
  await action(demo, "Wait until I ask for help").click();
  await demo.locator("textarea").fill("A quiet blue lake");
  await action(demo, "Share the memory").click();
  await action(demo, "Use just our conversation").click();
  await expect(demo.getByRole("form")).toHaveCount(0);
  await expect(demo.locator(".true-art")).toBeHidden();
}

async function meet(demo: FrameLocator) {
  await interview(demo);
  await action(demo, "Preview a local sketch").click();
  await expect(demo.locator(".true-art")).toHaveAttribute("src", /^data:image\/png;base64,/);
  await expect(demo.locator(".plate")).toHaveAccessibleName(/blue glow and a note clasp/);
  await expect(demo.getByRole("form")).toHaveCount(0);
}

test("the base Sol takes shape only after the conversation, and edits change its portrait", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.locator("nav").getByRole("link", { name: "VESSEL" })).toHaveAttribute("href", "/vessel/");
  await page.getByRole("link", { name: "Try First Light" }).click();
  await expect(page).toHaveURL(/\/vessel\/$/);
  await page.getByRole("link", { name: "Unbox your VESSEL" }).click();
  const demo = page.frameLocator("iframe[data-first-light]");
  await meet(demo);
  const first = await demo.locator(".true-art").getAttribute("src");
  await action(demo, "What shaped my Sol?").click();
  await expect(demo.locator(".caption")).toContainText("musical note");
  await demo.getByRole("button", { name: "Edit my answers" }).click();
  await demo.getByRole("button", { name: /My light/ }).click();
  await demo.locator("textarea").fill("A green garden");
  await action(demo, "Share the memory").click();
  await action(demo, "Preview a local sketch").click();
  await expect(demo.locator(".plate")).toHaveAccessibleName(/green glow/);
  expect((await demo.locator(".true-art").getAttribute("src")) !== first).toBe(true);
  await demo.getByPlaceholder("Give your Sol a name").fill("Dawn");
  await action(demo, "Say their name").click();
  await expect(demo.getByRole("form", { name: "VESSEL waitlist" })).toBeVisible();
  await demo.getByRole("button", { name: "Try sample notes" }).click();
  await expect(demo.locator(".gate")).toContainText("Review the studio quote");
  await action(demo, "Read the draft").click();
  await expect(demo.getByLabel("Handoff draft")).not.toHaveValue(/studio quote/);
  await action(demo, "Close the workday").click();
  await action(demo, "Save this Sol").click();
  const download = page.waitForEvent("download");
  await action(demo, "Download Sol file").click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("VESSEL.sol.json");
  // Playwright's temporary path has no extension. Reopen the downloaded file as a visitor would.
  const savedPath = testInfo.outputPath(file.suggestedFilename());
  await file.saveAs(savedPath);
  const saved = JSON.parse(await readFile(savedPath, "utf8"));
  expect(Object.keys(saved).sort()).toEqual(["format", "name", "portrait"]);
  expect(saved.name).toBe("Dawn");
  await demo.getByRole("button", { name: "Start over" }).click();
  await action(demo, "Clear and start over").click();
  await demo.getByRole("button", { name: "Return to a Sol" }).click();
  await demo.locator('input[type="file"]').setInputFiles(savedPath);
  await expect(demo.locator(".screen-label")).toHaveText("Dawn");
  expect((await demo.locator(".true-art").getAttribute("src")) === saved.portrait).toBe(true);
});

test("mobile signup is voluntary, email-only and handles a failed request", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const posts: unknown[] = [];
  await page.route("https://formspree.io/**", async route => {
    if (route.request().method() !== "POST") return route.abort();
    expect(route.request().url()).toBe("https://formspree.io/f/xgolrloo");
    posts.push(route.request().postDataJSON());
    await route.fulfill({ status: posts.length === 1 ? 503 : 200, json: { ok: posts.length > 1 } });
  });
  await page.goto("/");
  await page.locator(".menu-button").click();
  await page.locator(".mobile-menu").getByRole("link", { name: "VESSEL" }).click();
  await page.getByRole("link", { name: "Unbox your VESSEL" }).click();
  const frame = page.locator("iframe[data-first-light]");
  const demo = frame.contentFrame();
  await meet(demo);
  await demo.getByPlaceholder("Give your Sol a name").fill("Dawn");
  await action(demo, "Say their name").click();
  await expect.poll(() => demo.locator("body").evaluate(
    node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= window.innerHeight + 1,
  )).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const input = demo.getByLabel("Waitlist email");
  await input.fill("visitor@example.test");
  expect(posts).toEqual([]);
  await action(demo, "Join the VESSEL waitlist").click();
  await expect(demo.locator(".feedback")).toContainText("couldn’t confirm");
  await action(demo, "Join the VESSEL waitlist").click();
  await expect(demo.locator(".feedback")).toContainText("on the VESSEL waitlist");
  expect(posts).toHaveLength(2);
  for (const body of posts) {
    expect(body).toEqual({
      email: "visitor@example.test",
      _subject: "天使 — VESSEL waitlist",
      list: "VESSEL",
      source: "First Light",
      consent: "VESSEL email updates",
    });
  }
  await expect(page.getByRole("link", { name: "Open in a new tab" })).toHaveAttribute("href", demoPath);
  await page.goto(demoPath);
  await expect(page.locator(".actions").getByRole("button", { name: "Lift the lid" })).toBeVisible();
});

test("artists receive only reviewed answers and a separate style guide", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", req => { if (req.method() === "POST") posts.push(req.url()); });
  await page.goto("/vessel/#first-light");
  const demo = page.frameLocator("iframe[data-first-light]");
  await interview(demo);
  await demo.getByRole("button", {name:"Illustrate in ChatGPT", exact:true}).click();
  await demo.getByText("Read the request", {exact:true}).click();
  const text = await demo.getByLabel("Full illustration request").inputValue();
  expect(text).toContain("Our music sessions");
  expect(text).not.toContain("Visitor");
  expect(text).toContain("First decide identity from the interview alone");
  await expect(demo.getByRole("link", {name:/Save the art reference/})).toHaveAttribute("download","VESSEL-art-reference.webp");
  await expect(demo.getByRole("link", {name:/Open ChatGPT/})).toHaveAttribute("href","https://chatgpt.com/");
  await expect(demo.getByRole("form")).toHaveCount(0);
  await demo.locator('input[type="file"]').setInputFiles("public/media/vessel/sol.webp");
  await expect(demo.getByPlaceholder("Give your Sol a name")).toBeVisible();
  await demo.getByRole("button", { name: "View full portrait" }).click();
  await expect(demo.getByRole("dialog")).toBeVisible();
  await expect(demo.getByRole("link", { name: "Save picture" })).toHaveAttribute("download", "VESSEL-First-Light.webp");
  await demo.getByRole("button",{name:"Close",exact:true}).click();
  await expect(demo.getByRole("dialog")).toHaveCount(0);
  await expect(demo.getByRole("form")).toHaveCount(0);
  await demo.getByPlaceholder("Give your Sol a name").fill("Coda");
  await action(demo, "Say their name").click();
  await expect(demo.getByRole("form", { name:"VESSEL waitlist" })).toBeVisible();
  expect(posts).toEqual([]);
});
