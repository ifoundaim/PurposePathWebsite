import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { expect, test, type FrameLocator, type Page, type Route } from "@playwright/test";

const demoPath = "/demos/vessel-first-light.html?v=20261223c";
const action = (demo: FrameLocator, name: string) =>
  demo.locator(".actions").getByRole("button", { name, exact: true });

// Never contact the live pilot, even when testing a configured release.
const fixtureURL = "https://vessel-test.invalid/portrait";
async function mockPilot(page: Page, handle?: (route: Route) => Promise<void>, closed = false) {
  const posts: unknown[] = [];
  const image = await sharp({ create: { width: 1024, height: 1024, channels: 3, background: "#c59453" } })
    .png().toBuffer();
  await page.route("https://*.on.aws/**", route => route.abort());
  await page.route(url => url.pathname === demoPath.split("?")[0], async route => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace(/connect-src [^"]+/, "connect-src https://vessel-test.invalid")
      .replace(/const pilotURL='[^']*', pilotDeadline=\d+/,
        "const pilotURL='" + fixtureURL + "', pilotDeadline=" + (closed ? 0 : Date.now() + 600000));
    await route.fulfill({ response, body });
  });
  await page.route("https://vessel-test.invalid/progress", route => route.fulfill({ json: { step: 2 } }));
  await page.route(fixtureURL, async route => {
    const req = route.request();
    if (req.method() !== "POST") return route.abort();
    posts.push(req.postDataJSON());
    if (handle) return handle(route);
    await route.fulfill({ json: {
      portrait: "data:image/png;base64," + image.toString("base64"), claim: "00000000-1234-4aab-b000-00000000000" + posts.length,
      story: "A musical note for the songs you share.", act: "Play one chord.", hello: "I hear your song.",
    } });
  });
  return posts;
}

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

async function interview(demo: FrameLocator, closed = false) {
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
  if (!closed) await expect(demo.getByRole("form")).toHaveCount(0);
  await expect(demo.locator(".true-art")).toBeHidden();
}

async function meet(demo: FrameLocator) {
  await interview(demo);
  await action(demo, "Reveal my Sol").click();
  await expect(demo.locator(".true-art")).toHaveAttribute("src", /^data:image\/png;base64,/);
  await expect(demo.locator(".plate")).toHaveAccessibleName(/Your illustrated Sol/);
  await expect(demo.getByRole("form")).toHaveCount(0);
}

test("one reveal sends the reviewed answers once, then allows naming, saving and returning", async ({ page }, testInfo) => {
  const posts = await mockPilot(page);
  await page.goto("/");
  await expect(page.locator("nav").getByRole("link", { name: "VESSEL" })).toHaveAttribute("href", "/vessel/");
  await page.getByRole("link", { name: "Try First Light" }).click();
  await expect(page).toHaveURL(/\/vessel\/$/);
  await page.getByRole("link", { name: "Unbox your VESSEL" }).click();
  const demo = page.frameLocator("iframe[data-first-light]");
  await interview(demo);
  await expect(demo.locator(".actions .go")).toHaveCount(1);
  await expect(demo.getByText(/Amazon Bedrock/)).toBeVisible();
  await expect(demo.getByText(/ChatGPT|sketch|copy my request|share answers/i)).toHaveCount(0);
  await expect(demo.locator('input[type="file"]')).toHaveCount(0);
  await demo.getByPlaceholder("A favorite animal, color or symbol…").fill("A little otter");
  await demo.getByRole("button", { name: /My light/ }).click();
  await demo.locator("textarea").fill("A green garden");
  await action(demo, "Share the memory").click();
  expect(posts).toEqual([]);
  await action(demo, "Reveal my Sol").click();
  await expect(demo.getByPlaceholder("Give your Sol a name")).toBeVisible();
  expect(posts).toEqual([{
    consent: "vessel-save-v2", request: expect.stringMatching(/^[0-9a-f-]{36}$/),
    answers: { self: "Playing guitar", keep: "Our music sessions", help: "Encourage me to sing",
      bound: "Wait until I ask for help.", home: "A green garden", note: "A little otter" },
  }]);
  await action(demo, "What shaped my Sol?").click();
  await expect(demo.locator(".caption")).toContainText("musical note");
  await action(demo, "Hide the story").click();
  await expect(demo.locator(".caption")).toContainText("I hear your song.");
  await demo.getByRole("button", { name: "View full portrait" }).click();
  await expect(demo.getByRole("dialog")).toBeVisible();
  await expect(demo.getByRole("link", { name: "Save picture" })).toHaveAttribute("download", "VESSEL-First-Light.png");
  await demo.getByRole("button", { name: "Close", exact: true }).click();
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
  expect(Object.keys(saved).sort()).toEqual(["act","format","hello","name","portrait","story"]);
  expect(saved.name).toBe("Dawn");
  await demo.getByRole("button", { name: "Start over" }).click();
  await action(demo, "Clear and start over").click();
  await demo.getByRole("button", { name: "Return to a Sol" }).click();
  await demo.locator('input[type="file"]').setInputFiles(savedPath);
  await expect(demo.locator(".screen-label")).toHaveText("Dawn");
  expect((await demo.locator(".true-art").getAttribute("src")) === saved.portrait).toBe(true);
  expect(posts).toHaveLength(1);
});

test("mobile signup is voluntary, links the selected Sol and handles a failed request", async ({ page }) => {
  const portraits = await mockPilot(page);
  await page.setViewportSize({ width: 375, height: 812 });
  const posts: unknown[] = [];
  await page.route("https://vessel-test.invalid/join", async route => {
    if (route.request().method() !== "POST") return route.abort();
    expect(route.request().url()).toBe("https://vessel-test.invalid/join");
    posts.push(route.request().postDataJSON());
    await route.fulfill({ status: posts.length === 1 ? 503 : 200, json: { joined: posts.length > 1, profile: "queued" } });
  });
  await page.goto("/");
  await page.locator(".menu-button").click();
  await page.locator(".mobile-menu").getByRole("link", { name: "VESSEL" }).click();
  await page.getByRole("link", { name: "Unbox your VESSEL" }).click();
  const frame = page.locator("iframe[data-first-light]");
  const demo = frame.contentFrame();
  await meet(demo);
  expect(portraits).toHaveLength(1);
  await demo.getByPlaceholder("Give your Sol a name").fill("Dawn");
  await action(demo, "Say their name").click();
  await expect.poll(() => demo.locator("body").evaluate(
    node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= window.innerHeight + 1,
  )).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const input = demo.getByLabel("Waitlist email");
  await input.fill("visitor@example.test");
  await expect(demo.getByRole("checkbox")).not.toBeChecked();
  await expect(demo.locator(".profile-option")).toContainText("You can reopen the file here anytime.");
  await demo.getByRole("checkbox").check();
  expect(posts).toEqual([]);
  await action(demo, "Join the VESSEL waitlist").click();
  await expect(demo.locator(".feedback")).toContainText("couldn’t confirm");
  await action(demo, "Join the VESSEL waitlist").click();
  await expect(demo.locator(".feedback")).toContainText("on the VESSEL waitlist");
  await expect(demo.locator(".feedback")).toContainText("Your profile email is queued. Check your inbox");
  await expect(action(demo, "Download Sol profile")).toBeVisible();
  expect(posts).toHaveLength(2);
  for (const body of posts) {
    expect(body).toEqual({
      email: "visitor@example.test",
      consent: "vessel-waitlist-v2", signupId: expect.any(String),
      sendProfile: true, claim:"00000000-1234-4aab-b000-000000000001", name:"Dawn",
    });
  }
  await expect(page.getByRole("link", { name: "Open in a new tab" })).toHaveAttribute("href", demoPath);
  await page.goto(demoPath);
  await expect(page.locator(".actions").getByRole("button", { name: "Lift the lid" })).toBeVisible();
});

for (const status of [422, 503, 200]) {
  test("quality, service and decoding failures preserve the review without retries (" + status + ")", async ({ page }) => {
    const posts = await mockPilot(page, route => route.fulfill({ status, json: {
      portrait: "data:image/png;base64,AAAA", hello: "Hello", story: "Story", act: "Act",
    } }));
    await page.goto("/vessel/#first-light");
    const demo = page.frameLocator("iframe[data-first-light]");
    await interview(demo);
    await action(demo, "Reveal my Sol").click();
    await expect(demo.getByText(/Your answers are still here/)).toBeVisible();
    await expect(action(demo, "Reveal my Sol")).toBeVisible();
    await expect(demo.getByRole("button", { name: /Playing guitar/ })).toBeVisible();
    await expect(demo.locator(".true-art")).toBeHidden();
    await expect(demo.getByRole("form")).toHaveCount(0);
    expect(posts).toHaveLength(1);
  });
}

for (const closed of [true, false]) {
  test("an expired or full pilot ends at the optional waitlist (expired=" + closed + ")", async ({ page }) => {
    const posts = await mockPilot(page, route => route.fulfill({ status: 429, json: {} }), closed);
    await page.goto("/vessel/#first-light");
    const demo = page.frameLocator("iframe[data-first-light]");
    await interview(demo, closed);
    if (!closed) await action(demo, "Reveal my Sol").click();
    await expect(demo.getByText("Portraits are paused.")).toBeVisible();
    await expect(demo.getByRole("form", { name: "VESSEL waitlist" })).toBeVisible();
    await expect(action(demo, "Reveal my Sol")).toHaveCount(0);
    await expect(demo.locator(".true-art")).toBeHidden();
    expect(posts).toHaveLength(closed ? 0 : 1);
  });
}

test("back during generation discards a late result", async ({ page }) => {
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  const posts = await mockPilot(page, async route => {
    await waiting;
    await route.fulfill({ status: 429, json: {} });
  });
  await page.goto("/vessel/#first-light");
  const demo = page.frameLocator("iframe[data-first-light]");
  await interview(demo);
  await action(demo, "Reveal my Sol").click();
  await expect(demo.getByRole("progressbar")).toBeVisible();
  await expect(demo.getByRole("progressbar")).toHaveAttribute("aria-valuenow","2");
  await expect.poll(() => posts.length).toBe(1);
  await expect(action(demo, "Reveal my Sol")).toHaveCount(0);
  await demo.getByRole("button", { name: "Back to review" }).click();
  release();
  await expect(action(demo, "Reveal my Sol")).toBeVisible();
  await expect(demo.locator(".true-art")).toBeHidden();
  expect(posts).toHaveLength(1);
});
test("reroll uses a fresh request and can switch back before naming", async ({page})=>{
  const requests = await mockPilot(page);
  await page.goto("/vessel/#first-light");
  const demo=page.frameLocator("iframe[data-first-light]");
  await meet(demo);
  await action(demo,"🎲 Reroll my Sol").click();
  await action(demo,"Switch to my other Sol").click();
  expect(requests).toHaveLength(2);
  const [first,next]=requests as {answers:unknown,request:string}[];
  expect(first.answers).toEqual(next.answers);
  expect(first.request).not.toEqual(next.request);
  await demo.getByPlaceholder("Give your Sol a name").fill("Echo");
  await action(demo,"Say their name").click();
  await expect(demo.getByRole("checkbox")).not.toBeChecked();
});
