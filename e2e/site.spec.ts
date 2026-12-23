import { test, expect } from "@playwright/test";
for (const width of [1440, 375])
  test("journey " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") {
        console.log(m.text());
        errors.push(m.text());
      }
    });
    await page.setViewportSize({ width, height: 900 });
    async function check(name: string) {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: "/tmp/" + name + width + ".png" });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
    await page.goto("/");
    await check("home");
    await page.locator(".lang").click();
    await page.locator(".hero .btn").first().click();
    await expect(page.locator("h1")).toHaveText("Experiment library");
    for (let j = 0; j < 3; j++) {
      await page.locator(".card").nth(j).click();
      await page.locator(".mode").click();
      await expect(page.locator("canvas")).toBeVisible();
      await page.waitForTimeout(400);
      await check("lab" + j);
      await page.locator(".free-toggle").click();
      const box = (await page.locator("canvas").boundingBox())!;
      const before = await page.locator("canvas").screenshot();
      await page.mouse.move(
        box.x + box.width * 0.32,
        box.y + box.height * 0.45,
      );
      await page.mouse.down();
      await page.mouse.move(
        box.x + box.width * 0.45,
        box.y + box.height * 0.55,
        { steps: 4 },
      );
      await page.mouse.up();
      await page.mouse.wheel(0, 80);
      expect((await page.locator("canvas").screenshot()).equals(before)).toBe(
        false,
      );
      const sliders = page.locator("aside input");
      await sliders.first().press("ArrowRight");
      if (j === 0) {
        await page.getByText("Moon").click();
        await expect(sliders.nth(2)).toHaveValue("1.62");
      }
      if (j !== 2) {
        await page.getByText("Play", { exact: true }).click();
        await expect(page.locator("output")).not.toHaveText("0.00 s");
        await page.getByRole("button", { name: "Pause", exact: true }).click();
        await page.getByLabel("Reset", { exact: true }).click();
        await expect(page.locator("output")).toHaveText("0.00 s");
      } else {
        await sliders.last().fill("11");
        await expect(page.locator("aside")).toContainText("infinity");
        await sliders.last().fill("8");
        await expect(page.locator("aside")).toContainText("Virtual");
      }
      await page.getByText("2D", { exact: true }).click({ timeout: 5000 });
      await expect(page.locator(".stage svg")).toBeVisible();
      await page.locator("main a").first().click();
    }
    for (const path of ["/about", "/impact", "/missing"]) {
      await page.goto(path);
      await check(path.slice(1));
    }
    expect(errors).toEqual([]);
  });
test("Vietnamese with WebGL unavailable and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/projectile");
  await expect(page.locator(".stage svg")).toBeVisible();
  await page.locator(".free-toggle").click();
  await page.getByText("Chạy", { exact: true }).click();
  await expect(page.locator("output")).not.toHaveText("0,00 s");
  await page.getByText("Tạm dừng", { exact: true }).click();

  await page.getByText("Sao Hỏa").click();
  await expect(page.locator("aside input").nth(2)).toHaveValue("3.71");
});
test("touch navigation and switching renderers", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 360, height: 780 },
    hasTouch: true,
    isMobile: true,
  });
  await page.goto("http://localhost:4173/");
  await page.getByLabel("Menu").tap();
  await page.locator("nav a").nth(1).tap();
  await page.locator(".card").nth(1).tap();
  await page.locator(".mode").tap();
  await expect(page.locator("canvas")).toBeVisible();
  await page.getByText("2D", { exact: true }).tap();
  await page.getByText("3D", { exact: true }).tap();
  await page.waitForTimeout(900);
  await expect(page.locator("canvas")).toBeVisible();
  await page.locator(".free-toggle").click();
  await page.getByText("Chạy", { exact: true }).tap();
  await expect(page.locator("output")).not.toHaveText("0,00 s");
  await page.close();
});
