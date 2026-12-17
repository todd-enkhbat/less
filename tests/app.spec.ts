import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const link = (p: Page, name: string) =>
  p.getByRole("link", { name, exact: true }).first();
const btn = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
async function personal(page: Page) {
  await link(page, "Open profile").click();
  await btn(page, "Use my own data").click();
  await expect(
    page.getByRole("heading", { name: "No report yet" }),
  ).toBeVisible();
}
test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Screen time" }),
  ).toBeVisible();
});
test("chart, week, receipt, download and saved rating", async ({ page }) => {
  await btn(page, "Week").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("7 of 7 days recorded")).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".bars button").nth(1)).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await btn(page, "Day").click();
  await btn(page, "View attention receipt").click();
  await btn(page, "4").click();
  await page.getByLabel("What did you gain?").fill("Caught up with my sister");
  const dl = page.waitForEvent("download");
  await btn(page, "Download").click();
  expect((await dl).suggestedFilename()).toMatch(/HOURS-.*txt/);
  await btn(page, "Save receipt").click();
  await page.reload();
  await btn(page, "View attention receipt").click();
  await expect(btn(page, "4")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("What did you gain?")).toHaveValue(
    "Caught up with my sister",
  );
});
test("personal entry, validation, Mirror note and demo isolation", async ({
  page,
}) => {
  await personal(page);
  await link(page, "Add screen time").click();
  await page.getByLabel("Platform 1", { exact: true }).fill("YouTube");
  await page.getByLabel("Minutes 1").fill("45");
  await btn(page, "Add platform").click();
  await page.getByLabel("Platform 2", { exact: true }).fill("TikTok");
  await page.getByLabel("Minutes 2").fill("1430");
  await btn(page, "Save report").click();
  await expect(page.getByRole("alert")).toContainText("24 hours");
  await page.getByLabel("Minutes 2").fill("18");
  await btn(page, "Save report").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".amount")).toHaveText("1h 3m");
  await page.getByLabel("What took you to YouTube?").fill("Looking for music");
  await expect(page.locator("textarea")).toHaveValue("Looking for music");
  await btn(page, "Save reflection").click();
  await expect(page.getByRole("status")).toHaveText(
    "Reflection saved to your receipt",
  );
  await btn(page, "View attention receipt").click();
  await expect(
    page.getByText("Looking for music", { exact: true }).last(),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await link(page, "Open profile").click();
  await btn(page, "Switch to demo").click();
  await expect(page.locator(".amount")).toHaveText("3h 16m");
  await link(page, "Open profile").click();
  await btn(page, "Use my own data").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".amount")).toHaveText("1h 3m");
});
test("saved idea, automatic grouping, search and offline journal", async ({
  page,
}) => {
  await link(page, "Library").click();
  await link(page, "Save an idea").click();
  await page.getByLabel("Title", { exact: true }).fill("Lemon pasta");
  await expect(page.getByText(/Similar to/)).toBeVisible();
  await page.getByLabel("Title", { exact: true }).fill("Bake olive bread");
  await page.getByLabel("Notes").fill("Start with flour and yeast.");
  await btn(page, "Save to library").click();
  await page.getByLabel("Search library").fill("olive bread");
  await page.getByRole("heading", { name: "Bake olive bread" }).click();
  await link(page, "Try it offline").click();
  await btn(page, "Start activity").click();
  await page.reload();
  await page.getByLabel(/Activity note/).fill("Tried it with rosemary.");
  await btn(page, "Log activity").click();
  await expect(page.getByText("Tried it with rosemary.")).toBeVisible();
  await btn(page, "15 min").click();
  await btn(page, "Create").click();
  await expect(page.getByText("A page of botanical sketches")).toBeVisible();
});
test("reads a real synthetic report image with the local model", async ({
  page,
}) => {
  const url = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 760;
    c.height = 460;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 760, 460);
    ctx.fillStyle = "#111";
    ctx.font = "34px Arial";
    [
      "Screen Time",
      "Instagram   1h 12m",
      "YouTube   35m",
      "TikTok   20m",
    ].forEach((s, i) => ctx.fillText(s, 50, 70 + i * 95));
    return c.toDataURL();
  });
  await personal(page);
  await link(page, "Add screen time").click();
  await page.getByLabel("Choose image").setInputFiles({
    name: "demo.png",
    mimeType: "image/png",
    buffer: Buffer.from(url.split(",")[1], "base64"),
  });
  await btn(page, "Read on device").click();
  await expect(page.getByLabel("Platform 1", { exact: true })).toHaveValue(
    "Instagram",
    { timeout: 25000 },
  );
  await expect(page.getByLabel("Minutes 1")).toHaveValue("72");
  await expect(page.getByLabel("Minutes 2")).toHaveValue("35");
  await expect(page.getByLabel("Minutes 3")).toHaveValue("20");
  await btn(page, "Save report").click();
  await expect(page.locator(".amount")).toHaveText("2h 7m");
  await link(page, "Library").click();
  await link(page, "Save an idea").click();
  await page.getByLabel("Choose image").setInputFiles({
    name: "sample.png",
    mimeType: "image/png",
    buffer: Buffer.from(url.split(",")[1], "base64"),
  });
  const keep = page.getByLabel("Keep a copy of this image in this browser");
  await expect(keep).not.toBeChecked();
  await page.getByLabel("Title", { exact: true }).fill("Text only");
  await btn(page, "Save to library").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const savedSpace = await page.evaluate(() =>
    localStorage.getItem("less:v1:personal"),
  );
  expect(savedSpace).toContain("Text only");
  expect(savedSpace).not.toContain("data:image");
});
test("screen widths and automated accessibility checks", async ({ page }) => {
  for (const view of ["home", "mirror", "library", "offline", "profile"]) {
    await page.goto("./#" + view);
    await expect(page).toHaveTitle(new RegExp(view, "i"));
    await page.evaluate(() => document.fonts.ready);
    const violations = (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze()
    ).violations;
    expect
      .soft(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        view,
      )
      .toEqual([]);
    expect
      .soft(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      )
      .toBeTruthy();
  }
});

test("weekly comparison opens both receipts and keeps the week in view", async ({
  page,
}) => {
  await link(page, "Weekly insights").click();
  const range = page.locator(".weekNav span");
  const initial = await range.innerText();
  const days = page.locator(".columns button");
  await expect(days).toHaveCount(7);
  await days.nth(2).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".dayDetail")).toContainText("3h / 3h");
  await btn(page, "Unintentional").click();
  await expect(page.locator(".weekAmount")).toContainText("30m");
  await expect(days.nth(2)).toHaveAccessibleDescription(/, 0m$/);
  await btn(page, "Control").click();
  await expect(page.locator(".weekAmount")).toContainText("3.6/5");
  const receipt = page.getByRole("dialog");
  await page
    .getByRole("button", { name: /View attention receipt for .*Learn/ })
    .click();
  await expect(receipt).toContainText("As intended");
  await receipt.getByText("Day details").click();
  await expect(receipt.locator(".paper")).toContainText(
    "Priority supportedLearning",
  );
  await expect(receipt.locator(".meaning")).toContainText("learning");
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: /View attention receipt for .*Entertainment/ })
    .click();
  await expect(receipt).toContainText("2h 30m over plan");
  await expect(receipt.getByLabel("Unintentional minutes")).toHaveValue("105");
  await btn(page, "Control 2").click();
  await btn(page, "Save receipt").click();
  await expect(range).toHaveText(initial);
  await expect(days.nth(5)).toHaveAccessibleDescription(/, 2\/5$/);
  await btn(page, "Previous week").click();
  await expect(range).not.toHaveText(initial);
  await expect(btn(page, "Control")).toHaveAttribute("aria-pressed", "true");
  await btn(page, "Next week").click();
  await expect(range).toHaveText(initial);
  await btn(page, "Use this idea").click();
  await link(page, "Home").click();
  await page.reload();
  await expect(page.locator(".savedAction")).toContainText("rest");
  await btn(page, "Edit").click();
  await page
    .getByLabel("What would you like to do?")
    .fill("Call a friend on Sunday");
  await btn(page, "Save step").click();
  await expect(page.locator(".savedAction")).toContainText(
    "Call a friend on Sunday",
  );
  await btn(page, "Remove").click();
  await expect(page.locator(".savedAction")).toHaveCount(0);
});

test("personal setup, estimate limits, export, editing and deletion", async ({
  page,
}) => {
  await personal(page);
  await link(page, "Get started").click();
  await page.getByLabel("Hours", { exact: true }).fill("1");
  await page.getByLabel("Minutes", { exact: true }).fill("15");
  await btn(page, "Creativity").click();
  await btn(page, "Connect").click();
  await btn(page, "Control 4").click();
  await expect(page.getByLabel("Allow optional AI analysis")).not.toBeChecked();
  await btn(page, "Save and start").click();
  await link(page, "Add screen time").click();
  await expect(page.getByLabel("Intended social time in minutes")).toHaveValue(
    "75",
  );
  await page.getByLabel("Platform 1", { exact: true }).fill("YouTube");
  await page.getByLabel("Minutes 1").fill("90");
  await page.getByText("Usage context (optional)").click();
  await page.getByLabel("Original purpose").selectOption({ label: "Learn" });
  await page.getByLabel("Number of checks").fill("0");
  await btn(page, "Save report").click();
  await btn(page, "View attention receipt").click();
  const dialog = page.getByRole("dialog");
  await expect(btn(page, "Save receipt")).toBeInViewport();
  if (await btn(page, "Reflect").isVisible()) {
    await btn(page, "Reflect").click();
    await expect(page.getByLabel("Unintentional minutes")).toBeInViewport();
    await expect(btn(page, "Receipt")).toBeVisible();
  }
  const minutes = page.getByLabel("Unintentional minutes");
  await minutes.fill("91");
  await expect(dialog.getByRole("alert")).toContainText("0 to 90");
  await expect(btn(page, "Save receipt")).toBeDisabled();
  await minutes.fill("7");
  await btn(page, "Control 4").click();
  await btn(page, "Save receipt").click();
  await link(page, "Home").click();
  await expect(page.locator(".felt")).toHaveText("7m felt unintentional");
  await expect(page.locator(".delta")).toHaveText("15m over plan");
  await link(page, "Open profile").click();
  const file = page.waitForEvent("download");
  await btn(page, "Export data").click();
  const exported = JSON.parse(
    await (await file).createReadStream().then(async (stream) => {
      let text = "";
      for await (const chunk of stream) text += chunk;
      return text;
    }),
  );
  expect(exported.priorities).toEqual(["Creativity"]);
  expect(exported.reasons).toEqual(["Connect"]);
  expect(exported.usualControl).toBe(4);
  expect(Object.values(exported.reports)[0]).toMatchObject({
    unintentional: 7,
    checks: 0,
    purpose: "Learn",
    intent: 75,
  });
  await link(page, "Mirror").click();
  await link(page, "Edit screen time").click();
  await page.getByLabel("Minutes 1").fill("4");
  await expect(dialog).toContainText("Saving clears that estimate");
  await btn(page, "Update report").click();
  await link(page, "Week").click();
  await btn(page, "Unintentional").click();
  await expect(page.locator(".weekAmount")).toContainText("No data");
  await btn(page, "Open day").click();
  await link(page, "Edit screen time").click();
  await btn(page, "Delete report").click();
  await btn(page, "Confirm deletion").click();
  await expect(page.getByText("Start with a single day")).toBeVisible();
  await link(page, "Open profile").click();
  await btn(page, "Clear my data").click();
  await btn(page, "Confirm deletion").click();
  await expect(page.getByLabel("Hours", { exact: true })).toHaveValue("2");
});

test("consent gates model actions, validates output and excludes notes from weekly requests (simulated device)", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "LanguageModel", {
      configurable: true,
      value: {
        availability: async () => "available",
        create: async () => ({
          destroy() {},
          prompt: async (message: string) => {
            const seen = JSON.parse(
              sessionStorage.getItem("testCalls") || "[]",
            );
            sessionStorage.setItem(
              "testCalls",
              JSON.stringify([...seen, message]),
            );
            return JSON.stringify(
              seen.length === 0
                ? {}
                : {
                    observation: "Two recorded days.",
                    interpretation: "Simulated output.",
                    limitation: "The entries are incomplete.",
                    recommendation: "I’ll check in after a call.",
                  },
            );
          },
        }),
      },
    });
  });
  await page.reload();
  await link(page, "Weekly insights").click();
  await expect(btn(page, "Review week with device AI")).toHaveCount(0);
  await link(page, "Open profile").click();
  await page.getByLabel("Allow optional AI analysis").check();
  await page.goto("./#mirror/week");
  await expect(btn(page, "Review week with device AI")).toBeVisible();
  expect(
    await page.evaluate(() => sessionStorage.getItem("testCalls")),
  ).toBeNull();
  await btn(page, "Review week with device AI").click();
  await expect(page.getByRole("alert")).toContainText("incomplete");
  await btn(page, "Retry").click();
  await expect(page.locator(".meaning")).toHaveText("Simulated output.");
  const calls = await page.evaluate(() =>
    JSON.parse(sessionStorage.getItem("testCalls") || "[]"),
  );
  expect(calls).toHaveLength(2);
  expect(calls[0]).not.toMatch(
    /Steven|drawing lesson|Instagram|found a recipe/,
  );
  expect(calls[0]).toContain("selfReportedUnintentionalMinutes");
  await link(page, "Home").click();
  await btn(page, "View attention receipt").click();
  await btn(page, "Reflect with device AI").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator(".meaning")).toHaveText("Simulated output.");
  await dialog.getByText("Review AI interpretation").click();
  await dialog
    .getByRole("textbox", { name: "Interpretation", exact: true })
    .fill("I found a new recipe.");
  await btn(page, "Save receipt").click();
  await page.reload();
  await btn(page, "View attention receipt").click();
  await expect(dialog.locator(".meaning")).toHaveText("I found a new recipe.");
  await expect(dialog.getByText("AI reflection · edited")).toBeVisible();
  await btn(page, "Control 3").click();
  await expect(dialog.getByText("AI reflection · edited")).toHaveCount(0);
  await btn(page, "Save receipt").click();
  await link(page, "Open profile").click();
  await page.getByLabel("Allow optional AI analysis").uncheck();
  await page.goto("./#mirror/week");
  await expect(btn(page, "Review week with device AI")).toHaveCount(0);
});
test("weekly chart, receipt, onboarding, privacy and proposal accessibility", async ({
  page,
}) => {
  for (const [path, selector] of [
    ["mirror/week", ".weekCard"],
    ["home", ".receiptGrid"],
    ["profile/setup", ".setup"],
    ["profile/privacy", "dialog"],
    ["profile/membership", "dialog"],
  ]) {
    await page.goto("./#" + path);
    if (path === "home") await btn(page, "View attention receipt").click();
    await expect(page.locator(selector)).toBeVisible();
    if (path === "profile/membership")
      await expect(page.getByRole("dialog")).toContainText("no billing");
    const violations = (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze()
    ).violations;
    expect
      .soft(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        path,
      )
      .toEqual([]);
    expect
      .soft(
        await page.evaluate(() =>
          [
            document.documentElement,
            ...document.querySelectorAll("dialog,.columns"),
          ].every((el) => el.scrollWidth <= el.clientWidth + 1),
        ),
        path,
      )
      .toBeTruthy();
    if (await page.getByRole("dialog").isVisible())
      await page.keyboard.press("Escape");
  }
});

test("HOURS updates the default demo name and preserves personal names", async ({
  page,
}) => {
  await expect(link(page, "HOURS home")).toBeVisible();
  await expect(page.locator("h1")).toContainText("Steven");
  await page.evaluate(() => {
    const record = JSON.stringify({
      name: "Maya",
      items: [],
      log: [],
      reports: {},
      intent: 75,
    });
    localStorage.setItem("less:v1:demo", record);
    localStorage.setItem("less:v1:personal", record);
  });
  await page.reload();
  await expect(page.locator("h1")).toContainText("Steven");
  await personal(page);
  await expect(page.locator("h1")).toContainText("Maya");
});
