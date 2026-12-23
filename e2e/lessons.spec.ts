import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const lessons = ["projectile", "pendulum", "optics"];
async function checkLabels(p: Page) {
  const issues = await p.evaluate(() => {
    const viewport = document.querySelector(".stage")!.getBoundingClientRect();
    const rects = Array.from(
      document.querySelectorAll(
        ".annotations g[data-symbol] rect, .annotations .cue rect:first-child",
      ),
    ).map((e) => e.getBoundingClientRect());
    const errors = [];
    if (rects.length < 3) errors.push("labels missing");
    for (const [j, b] of rects.entries()) {
      if (
        b.left < viewport.left ||
        b.right > viewport.right ||
        b.top < viewport.top ||
        b.bottom > viewport.bottom
      )
        errors.push("outside");
      if (
        rects
          .slice(j + 1)
          .some(
            (r) =>
              r.x < b.right &&
              r.right > b.x &&
              r.y < b.bottom &&
              r.bottom > b.y,
          )
      )
        errors.push("overlap");
    }
    if (document.documentElement.scrollWidth > innerWidth)
      errors.push("overflow");
    return errors;
  });
  expect(issues).toEqual([]);
}
for (const width of [360, 390]) {
  test.describe(width + "px lessons", () => {
    test.use({
      viewport: { width, height: width === 360 ? 780 : 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 1,
    });
    for (const [id, lab] of lessons.entries())
      test(
        lab + " guided stages, annotations, equations and feedback",
        async ({ page: p }, info) => {
          const errors: string[] = [];
          p.on("pageerror", (e) => errors.push(e.message));
          p.on("console", (e) => {
            if (e.type() === "error") errors.push(e.text());
          });
          if (width === 360)
            await p.addInitScript(() => {
              HTMLCanvasElement.prototype.getContext = () => null;
            });
          await p.goto("/" + lab);
          const tap = (s: string) => p.locator(s).tap();
          await expect(p.locator(".indicator")).toHaveText("2D");
          await tap(".mode");
          if (width === 390) {
            await tap(".lang");
            await expect(p.locator("canvas")).toBeVisible();
          } else await expect(p.locator(".webgl-note")).toBeVisible();
          const shot = async (step: string) => {
            await p.evaluate(() => document.fonts.ready);
            await checkLabels(p);
            await p.screenshot({ path: info.outputPath(step + ".png") });
          };
          await expect(p.locator(".everyday:visible")).toContainText(
            width === 360 ? "Vì sao" : "Why",
          );
          await expect(p.locator(".living,aside")).toHaveCount(0);
          await shot("intro");
          await tap(".next");
          await tap(".prev");
          await expect(p.locator(".everyday:visible")).toBeVisible();
          await tap(".next");
          await tap(".slow");
          await expect(p.locator(".slow")).toHaveAttribute(
            "aria-pressed",
            "true",
          );
          await tap(".step");
          const step = await p.locator("output").innerText();
          await tap(".replay");
          await expect(p.locator(".play")).toHaveText(
            width === 360 ? "Tạm dừng" : "Pause",
          );
          await tap(".play");
          await tap(".reset");
          await expect(p.locator("output")).not.toHaveText(step);
          await tap(".fullscreen");
          await expect(p.locator(".expanded")).toBeVisible();
          await tap(".fullscreen");
          await expect(p.locator(".expanded")).toHaveCount(0);
          await p.locator(".moments button").nth(1).tap();
          await expect(p.locator(".teacher")).toContainText(
            (width === 360
              ? ["đỉnh", "đáy", "song song"]
              : ["top", "bottom", "parallel"])[id],
          );
          await shot("observe");
          await p.locator(".moments button").nth(2).tap();
          await expect(p.locator(".teacher")).toContainText(
            (width === 360
              ? ["độ cao", "cao nhất", "gặp nhau"]
              : ["launch height", "highest", "meet"])[id],
          );
          await tap(".next");
          const layers = p.locator(".layers button");
          await expect(layers).toHaveCount(id === 2 ? 3 : 4);
          for (const [j, button] of (await layers.all()).entries()) {
            await button.tap();
            await shot("layer" + j);
            for (const symbol of await p.locator(".mathline button").all()) {
              const key = await symbol.getAttribute("data-key");
              await symbol.tap();
              await expect(
                p.locator('.illuminated[data-symbol="' + key + '"]').first(),
              ).toBeVisible();
              await expect(p.locator(".meaning")).not.toBeEmpty();
              await checkLabels(p);
              await symbol.tap();
            }
            for (let i = 0; i < 4; i++) await tap(".step");
            await checkLabels(p);
            await tap(".reset");
          }
          if (width === 360) {
            const a = await new AxeBuilder({ page: p })
              .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
              .analyze();
            expect(a.violations.map((v) => v.id)).toEqual([]);
          }
          await tap(".next");
          await p.locator(".choices button").nth([1, 0, 1][id]).tap();
          await tap(".test-it");
          await expect(p.locator(".compare")).toContainText(
            ["38.78", "2.84", "-2.00"][id],
          );
          await expect(p.locator("aside input")).toHaveValue(
            ["20", "2", "15"][id],
          );
          await p.locator("aside input").press("ArrowRight");
          await shot("predict");
          await tap(".test-it");
          await expect(p.locator("aside input")).toHaveValue(
            ["20", "2", "15"][id],
          );
          await tap(".reset");
          for (const symbol of await p.locator(".mathline button").all()) {
            const key = await symbol.getAttribute("data-key");
            if ((await symbol.getAttribute("aria-pressed")) === "false")
              await symbol.tap();
            await expect(
              p.locator('.illuminated[data-symbol="' + key + '"]').first(),
            ).toBeVisible();
          }
          await tap(".next");
          await p
            .locator(".choices button")
            .nth((id + 1) % 3)
            .tap();
          await expect(p.locator(".challenge-box [role=status]")).toContainText(
            width === 360 ? "suy nghĩ" : "Think",
          );
          await p.locator(".choices button").nth(id).tap();
          await expect(p.locator(".challenge-box [role=status]")).toContainText(
            width === 360 ? "Đúng" : "right!",
          );
          await shot("review");
          await tap(".next");
          await expect(p).toHaveURL("/lab");
          expect(errors).toEqual([]);
        },
      );
  });
}
