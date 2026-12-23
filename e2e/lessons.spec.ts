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
      viewport: { width, height: width === 360 ? 800 : 844 },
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
          await expect(p.locator(".overview")).toBeVisible();
          await expect(p.locator(".living,aside,.play,.curve")).toHaveCount(0);
          await p.screenshot({ path: info.outputPath("intro.png") });
          await tap(".next");
          await tap(".prev");
          await tap(".next");
          await expect(p.locator(".next")).toBeDisabled();
          await p.locator(".predict .choices button").first().tap();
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
          await expect(p.locator(".teacher")).not.toBeEmpty();
          await tap(".next");
          if (id === 0) await expect(p.locator(".parts")).toBeVisible();
          else {
            const layers = p.locator(".layers button");
            await expect(layers).toHaveCount(id === 2 ? 3 : 4);
            for (const [j, button] of (await layers.all()).entries()) {
              await button.tap();
              await shot("layer" + j);
            }
          }
          await tap(".next");
          for (let j = 0; j < [9, 5, 3][id]; j++) {
            await expect(p.locator(".book b")).toContainText(
              String(j + 1) + "/",
            );
            await shot("symbol" + j);
            for (const symbol of await p.locator(".mathline button").all()) {
              const key = await symbol.getAttribute("data-key");
              if ((await symbol.getAttribute("aria-pressed")) === "false")
                await symbol.tap();
              await expect(
                p.locator('.illuminated[data-symbol="' + key + '"]').first(),
                String(key),
              ).toBeVisible();
              await expect(p.locator(".meaning")).not.toBeEmpty();
              await checkLabels(p);
            }
            await tap(".next");
          }
          for (let j = 0; j < [6, 3, 3][id]; j++) {
            await expect(p.locator(".example")).toBeVisible();
            await shot("example" + j);
            await tap(".next");
          }
          await expect(p.locator(".next")).toBeDisabled();
          await expect(p.locator(".test-it")).toBeDisabled();
          await p.locator(".choices button").nth([1, 0, 1][id]).tap();
          await tap(".test-it");
          await expect(p.locator(".compare")).toContainText(
            ["38.78", "2.84", "-2.00"][id].replace(
              ".",
              width === 360 ? "," : ".",
            ),
          );
          await expect(p.locator("aside input")).toHaveValue(
            ["20", "2", "15"][id],
          );
          await p.locator("aside input").press("ArrowRight");
          await shot("practice");
          await tap(".test-it");
          await expect(p.locator("aside input")).toHaveValue(
            ["20", "2", "15"][id],
          );
          await tap(".next");
          await expect(p.locator(".next")).toBeDisabled();
          await p.locator(".choices button").first().tap();
          await tap(".assessment summary");
          await p.locator(".answer input").fill("1");
          await p.locator(".answer select").selectOption("m/s");
          await tap(".test-it");
          await expect(p.locator(".next")).toBeDisabled();
          await p.locator(".answer select").selectOption(["m", "s", "cm"][id]);
          await tap(".test-it");
          await expect(p.locator("form p")).toContainText(
            width === 360 ? "Chưa" : "Try",
          );
          await p.locator(".choices button").nth([1, 1, 2][id]).tap();
          await p.locator(".answer input").fill(["24,0", "3.00", "20"][id]);
          await tap(".test-it");
          if (width === 360) {
            const a = await new AxeBuilder({ page: p })
              .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
              .analyze();
            expect(a.violations.map((v) => [v.id, v.nodes[0].target])).toEqual(
              [],
            );
          }
          await tap(".next");
          await expect(p.locator(".finish .meta")).toContainText("0/2");
          await expect(p.locator(".finish .meta")).toContainText("2/2");
          await tap(".finish a");
          await expect(p).toHaveURL("/" + lessons[(id + 1) % 3]);
          expect(errors).toEqual([]);
        },
      );
  });
}
