import { test, expect } from "@playwright/test";
test.use({ channel: "chrome" });
for (const width of [390, 820, 1280])
  test("calculator " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("http://localhost:5173");
    await page
      .getByText("Analyze Your Workload", { exact: false })
      .first()
      .click();
    await page.getByLabel("Describe your workload").fill("test");
    await page.getByText("Extract with Gemini").click();
    await expect(page.getByRole("status")).toContainText("manual");
    await page.getByText("Continue to usage").click();
    await page.getByLabel(/Automatically switch/).uncheck();
    await page.getByRole("spinbutton", { name: /Routed requests/ }).fill("50");
    await page.reload();
    await expect(
      page.getByRole("spinbutton", { name: /Routed requests/ }),
    ).toHaveValue("50");
    await page.getByText("Review workloads").click();
    await page.getByText("Calculate savings").click();
    await expect(page.locator(".recharts-surface").first()).toBeVisible();
    await expect(page.locator(".offer")).toHaveCount(3);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const id = "eb4a2a1c-da70-411a-98fd-090be947d651";
    await page.route("**/api/reports**", (route) =>
      route.request().url().endsWith("/share")
        ? route.fulfill({
            contentType: "text/html",
            body:
              '<meta http-equiv="refresh" content="0;url=/?report=' + id + '">',
          })
        : route.fulfill({
            json: {
              id,
              current_cost: 100,
              optimized: 40,
              accepted: true,
              company: "Private Corp",
              email: "qa@example.org",
              lines: [
                {
                  model: "gpt-6.3-astra",
                  target: "Claude Sonnet 4.6",
                  requests: 10000,
                  input: 800,
                  output: 200,
                  percent: 50,
                  savings: 60,
                },
              ],
            },
          }),
    );
    await page.getByText("Save and create link").click();
    await page.getByLabel("Email me this report").fill("qa@example.org");
    await page.getByRole("button", { name: "Email report" }).click();
    await expect(page.getByText("Email accepted for delivery.")).toBeVisible();
    await page.locator('a[href$="/share"]').click();
    await expect(page.getByText(/720.00/)).toBeVisible();
    await expect(page.getByText(/Route 50%/)).toBeVisible();
    await expect(page.locator("body")).not.toContainText(
      /Private Corp|qa@example.org/,
    );
  });
test("Gemini review, editing and dark mode", async ({ page }) => {
  await page.route("**/api/extract", (route) =>
    route.fulfill({
      json: {
        workloads: ["Claude Sonnet 4.6", "Mistral Large 4"].map((model) => ({
          model,
          input: 800,
          output: 200,
          requests: 40000,
          cache: 30,
          batch: 10,
          task: "Chat",
          quality: "Good enough is fine",
          inferred: ["input"],
        })),
      },
    }),
  );
  await page.goto("http://localhost:5173/#calculator");
  await expect(page.locator(".site")).toHaveClass(/dark/);
  await page.getByLabel("Toggle dark mode").click();
  await page.reload();
  await expect(page.locator(".site")).not.toHaveClass(/dark/);
  await page.getByLabel("Toggle dark mode").click();
  await page.getByLabel("Describe your workload").fill("Two support workloads");
  await page.getByText("Extract with Gemini").click();
  await expect(page.getByText(/Inferred or defaulted/)).toBeVisible();
  await page.getByRole("button", { name: "Workload 2" }).click();
  await page.getByText("Continue to usage").click();
  await page.getByLabel(/Input tokens/).fill("900");
  await page.getByText("Review workloads").click();
  await expect(page.getByText(/900 input/)).toBeVisible();
  await expect(page.locator(".metrics")).toHaveCount(0);
  await page.getByText("Calculate savings").click();
  await expect(page.locator(".recommendation")).toHaveCount(2);
  await page.getByRole("button", { name: "Annual" }).click();
  await expect(page.getByRole("button", { name: "Annual" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.reload();
  await expect(page.locator(".site")).toHaveClass(/dark/);
});
test("manual add, remove and validation", async ({ page }) => {
  await page.goto("http://localhost:5173/#calculator");
  await page.getByText("Add workload").click();
  await page.getByLabel("Remove workload").click();
  await page.getByRole("button", { name: "Anthropic", exact: true }).click();
  await page.getByRole("button", { name: /Claude Haiku 4.5/ }).click();
  await page.getByText("Continue to usage").click();
  await page.getByLabel("Monthly requests").fill("0");
  await page.getByText("Review workloads").click();
  await expect(page.getByText("Calculate savings")).toBeDisabled();
  await expect(page.getByRole("alert")).toBeVisible();
});
test("illustrative dashboard and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://localhost:5173");
  await page.getByRole("button", { name: "Annual" }).click();
  await expect(page.locator(".tiles")).toContainText("$67,392");
  await expect(page.locator(".hero")).toHaveCSS("animation-name", "none");
  expect(
    await page
      .locator(".hero")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
  await page.getByRole("button", { name: "Monthly" }).click();
  await expect(page.locator(".tiles")).toContainText("$5,616");
  await page.getByText("See How It Works").click();
  for (const img of await page.locator(".photo img").all())
    await expect
      .poll(() => img.evaluate((i) => (i as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
});
for (const width of [390, 1280])
  test("expand and dismiss steps " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("http://localhost:5173/#how");
    const cards = page.locator("#how .photo");
    const dialog = page.getByRole("dialog");
    for (const i of [0, 1, 2]) {
      const card = cards.nth(i);
      const trigger = card.getByRole("button");
      const title = (await trigger.innerText()).trim();
      if (i === 1) {
        await trigger.focus();
        await page.keyboard.press("Enter");
      } else await card.click({ position: { x: 50, y: 60 } });
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAccessibleName(title);
      await expect(dialog.locator("aside")).toBeVisible();
      await dialog.evaluate(async (el) => {
        await Promise.all(el.getAnimations().map((a) => a.finished));
      });
      const rect = await dialog.boundingBox();
      if (!rect) throw Error("missing dialog");
      expect(Math.abs(rect.x + rect.width / 2 - width / 2)).toBeLessThan(12);
      expect(Math.abs(rect.y + rect.height / 2 - 400)).toBeLessThan(12);
      if (i === 0) await dialog.getByLabel("Close details").click();
      if (i === 1) await page.keyboard.press("Escape");
      if (i === 2) await page.mouse.click(4, 4);
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await cards.first().getByRole("button").click();
    expect(
      await dialog.evaluate((el) => el.getAnimations({ subtree: true }).length),
    ).toBe(0);
    await dialog.getByRole("link").click();
    await expect(page.getByLabel("Describe your workload")).toBeVisible();
    await expect(dialog).toHaveCount(0);
  });
