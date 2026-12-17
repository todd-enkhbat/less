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
  expect((await dl).suggestedFilename()).toMatch(/LESS-.*txt/);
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
  await page
    .getByLabel("Choose image")
    .setInputFiles({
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
