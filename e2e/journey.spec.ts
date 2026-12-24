import { test, expect } from "@playwright/test";
test.use({ channel: "chrome" });
for (const width of [390, 1280])
  test("calculator " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("http://localhost:5173");
    await page.getByText("Start calculating", { exact: false }).click();
    await page.getByLabel("Describe your workload").fill("test");
    await page.getByText("Extract with Gemini").click();
    await expect(page.getByRole("status")).toContainText("manual");
    await page.getByLabel(/Automatically switch/).uncheck();
    await page.getByLabel(/Routed requests/).fill("50");
    await page.reload();await expect(page.getByLabel(/Routed requests/)).toHaveValue("50");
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
            json: { id, current_cost: 100, optimized: 40, accepted: true },
          }),
    );
    await page.getByText("Save and create link").click();
    await page.getByLabel("Email me this report").fill("qa@example.org");
    await page.getByRole("button", { name: "Email report" }).click();
    await expect(page.getByText("Email accepted for delivery.")).toBeVisible();
    await page.locator('a[href$="/share"]').click();
    await expect(page.getByText(/720.00/)).toBeVisible();
  });
