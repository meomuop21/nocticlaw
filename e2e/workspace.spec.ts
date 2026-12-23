import { test, expect, type Page, type TestInfo } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.describe.configure({ mode: "parallel" });

const screens = [
  [360, 800],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1920, 1080],
  [800, 360],
  [844, 390],
];
async function inspect(p: Page, info: TestInfo, name: string) {
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(100);
  const failures = await p.evaluate(() => {
    const failures: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth)
      failures.push("Page overflow");
    for (const e of document.querySelectorAll<HTMLElement>(
      ".lesson-grid,.viewer,.view-tools,.layers,.actions,.lesson-side,.formula-panel,.mathline,.living,.substitution,.results,.formula,.plot,.legend,.param-heading,button",
    )) {
      if (e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 2)
        failures.push(
          e.className + " overflow " + e.scrollWidth + " > " + e.clientWidth,
        );
    }
    const svg = document.querySelector(".annotations")!.getBoundingClientRect();
    const tags = [
      ...document.querySelectorAll(
        ".annotations [data-symbol] rect,.cue rect:first-child",
      ),
    ].map((t) => t.getBoundingClientRect());
    if (tags.length < 3) failures.push("missing annotations");
    for (const [i, r] of tags.entries()) {
      if (
        r.left < svg.left - 1 ||
        r.right > svg.right + 1 ||
        r.top < svg.top - 1 ||
        r.bottom > svg.bottom + 1
      )
        failures.push("out of frame");
      if (
        tags
          .slice(i + 1)
          .some(
            (b) =>
              b.right > r.left &&
              b.left < r.right &&
              b.bottom > r.top &&
              b.top < r.bottom,
          )
      )
        failures.push("label collision");
    }
    for (const text of document.querySelectorAll(
      ".curve text,.annotations [data-symbol] text",
    )) {
      const r = text.getBoundingClientRect();
      const view = text.closest("svg")!.getBoundingClientRect();
      if (
        r.left < view.left - 1 ||
        r.right > view.right + 1 ||
        r.top < view.top - 1 ||
        r.bottom > view.bottom + 1
      )
        failures.push("text clipping " + text.textContent);
    }
    return failures;
  });
  await p.screenshot({ path: info.outputPath(name + ".png") });
  expect(failures).toEqual([]);
}

for (const [width, height] of screens) {
  const phone = width < 768,
    desktop = width >= 1024,
    landscape = height < 500;
  test.describe(width + "x" + height, () => {
    test.use({
      viewport: { width, height },
      hasTouch: !desktop,
      isMobile: !desktop,
      deviceScaleFactor: 1,
      ...(width === 360
        ? {
            userAgent:
              "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
          }
        : {}),
    });
    test("workspace, graphs and renderer state", async ({ page: p }, info) => {
      const errors: string[] = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (e) => {
        if (e.type() === "error") errors.push(e.text());
      });
      const press = async (s: string) =>
        desktop ? p.locator(s).click() : p.locator(s).tap();
      for (const [id, path] of ["projectile", "pendulum", "optics"].entries()) {
        await p.goto("/" + path);
        await expect(p.locator(".indicator")).toHaveText("2D");
        await expect(p.locator("canvas")).toHaveCount(0);
        expect(
          await p.evaluate(() =>
            performance
              .getEntriesByType("resource")
              .some((e) => e.name.includes("/Scene-")),
          ),
        ).toBe(false);
        const scene = p.locator(".viewer"),
          side = p.locator(".lesson-side"),
          rail = p.locator(".rail");
        const view = (await scene.boundingBox())!,
          right = (await side.boundingBox())!,
          left = (await rail.boundingBox())!;
        if (phone) expect(right.y).toBeGreaterThan(view.y + view.height);
        else {
          expect(right.x).toBeGreaterThan(view.x + view.width);
          expect(Math.abs(right.y - view.y)).toBeLessThan(1);
          if (desktop) expect(view.x).toBeGreaterThan(left.x + left.width);
          else expect(view.y).toBeGreaterThan(left.y + left.height);
        }
        if (!desktop) await press(".rail-trigger");
        await press(".step-link[aria-current=step]");
        if (!desktop) await press(".rail-trigger");
        await press("li:nth-child(2) .step-link");
        await p.locator(".predict .choices button").first().click();
        if (!desktop) await press(".rail-trigger");
        await press("li:nth-child(" + (id === 0 ? 5 : 4) + ") .step-link");
        await expect(p.locator(".formula-panel")).toBeVisible();
        if (phone) await press(".plot-toggle");
        await expect(p.locator(".curve")).toBeVisible();
        await press(".graph-picks button:last-child");
        const graph = p.locator(".curve");
        const before = await graph.getAttribute("aria-valuenow");
        await graph.press("ArrowRight");
        await expect(graph).not.toHaveAttribute("aria-valuenow", before!);
        const graphValue = await graph.getAttribute("aria-valuenow");
        if (desktop) {
          const rect = (await graph.boundingBox())!;
          await p.mouse.move(
            rect.x + rect.width * 0.2,
            rect.y + rect.height / 2,
          );
          await p.mouse.down();
          await p.mouse.move(
            rect.x + rect.width * 0.54,
            rect.y + rect.height / 2,
            { steps: 4 },
          );
          await p.mouse.up();
        } else await graph.tap();
        await expect(graph).not.toHaveAttribute("aria-valuenow", graphValue!);
        await press(".graph-picks button:first-child");
        await press(".formula-toggle");
        await expect(p.locator(".living")).toBeHidden();
        await press(".formula-toggle");
        const key = p.locator(".mathline button").first();
        if ((await key.getAttribute("aria-pressed")) === "false")
          await key.click();
        await expect(p.locator(".illuminated").first()).toBeVisible();
        await p.evaluate(() => scrollTo(0, 0));
        if (landscape) await press(".fullscreen");
        await inspect(p, info, path + "-diagram");
        const time = await p.locator("output").innerText();
        const formula = await p.locator(".substitution").allTextContents();
        const selected = await p
          .locator(".illuminated")
          .first()
          .getAttribute("data-symbol");
        const cursor = await graph.getAttribute("aria-valuenow");
        await press(".mode");
        await expect(p.locator("canvas")).toBeVisible();
        await expect(p.locator(".annotations #ball-shade")).toHaveCount(0);
        await expect(p.locator("output")).toHaveText(time);
        await expect(p.locator(".substitution")).toHaveText(formula);
        await expect(p.locator(".illuminated").first()).toHaveAttribute(
          "data-symbol",
          selected!,
        );
        await expect(graph).toHaveAttribute("aria-valuenow", cursor!);
        await inspect(p, info, path + "-spatial");
        await press(".mode");
        if (landscape) await press(".fullscreen");
        if (id === 1) {
          if (desktop) {
            const separator = p.locator(".splitter");
            const starting = (await side.boundingBox())!.width;
            await separator.press("ArrowLeft");
            expect((await side.boundingBox())!.width).toBeGreaterThan(starting);
            const box = (await separator.boundingBox())!;
            await p.mouse.move(box.x + box.width / 2, box.y + 50);
            await p.mouse.down();
            await p.mouse.move(box.x + 64, box.y + 50, { steps: 4 });
            await p.mouse.up();
            expect((await side.boundingBox())!.width).toBeLessThan(starting);
            await separator.dblclick();
            await p.locator(".stage").press("Home");
            await expect(p.locator("output")).toHaveText("0,00 s");
            await p.locator(".stage").press("ArrowRight");
            await expect(p.locator("output")).not.toHaveText("0,00 s");
            await p.locator(".stage").press("Space");
            await expect(p.locator(".play")).toHaveText("Tạm dừng");
            await p.locator(".stage").press("Space");
          }
          await press(".fullscreen");
          await expect(p.locator(".expanded")).toBeVisible();
          await press(".step");
          await inspect(p, info, "fullscreen");
          await press(".fullscreen");
        }
        const state = await p.locator(".substitution").allTextContents();
        await press(".free-toggle");
        const changed = p.locator("aside input").first();
        await changed.press("ArrowRight");
        await expect(p.locator(".results")).toBeVisible();
        const readout = await p.locator(".results strong").allTextContents();
        await press(".mode");
        await expect(p.locator("canvas")).toBeVisible();
        await expect(p.locator(".results strong")).toHaveText(readout);
        await press(".mode");
        if (id === 2) {
          await p
            .locator("aside input")
            .last()
            .fill(await changed.inputValue());
          await expect(p.locator(".curve circle")).toHaveCount(0);
          await expect(p.locator(".legend")).toContainText("—");
        }
        await p.locator(".notes summary").click();
        await p.locator(".formula").first().waitFor();
        await p.evaluate(() => {
          scrollTo(0, 0);
          document.querySelector(".lesson-side")!.scrollTop = 0;
        });
        await inspect(p, info, path + "-controls");
        await press(".free-toggle");
        await expect(p.locator(".substitution")).toHaveText(state);
        if (width === 1366 && id === 1) {
          const axe = await new AxeBuilder({ page: p })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
            .analyze();
          expect(axe.violations.map((v) => [v.id, v.nodes[0].target])).toEqual(
            [],
          );
        }
      }
      expect(errors).toEqual([]);
    });
  });
}

test("shallow launch, short flight and rotation keep readable graphs and lesson state", async ({
  page: p,
}, info) => {
  await p.setViewportSize({ width: 360, height: 800 });
  await p.goto("/projectile");
  await p.locator(".free-toggle").click();
  await p.locator("aside input").nth(1).fill("5");
  await p.locator(".plot-toggle").click();
  await p.locator(".graph-picks button").nth(3).click();
  for (const height of [false, true]) {
    if (height) {
      await p.locator("aside input").first().fill("2");
      await p.locator("aside input").nth(2).fill("20");
      await p.locator(".graph-picks button:first-child").click();
    }
    await inspect(p, info, height ? "short" : "shallow");
    const collisions = await p.locator(".curve text").evaluateAll((labels) => {
      const boxes = labels.map((e) => e.getBoundingClientRect());
      return labels
        .filter((_, i) =>
          boxes
            .slice(i + 1)
            .some(
              (r) =>
                r.left < boxes[i].right + 2 &&
                r.right > boxes[i].left - 2 &&
                r.top < boxes[i].bottom + 1 &&
                r.bottom > boxes[i].top - 1,
            ),
        )
        .map((e) => e.textContent);
    });
    expect(collisions).toEqual([]);
  }
  await p.locator(".curve").press("ArrowRight");
  const readouts = await p.locator(".results strong").allTextContents();
  for (const [width, height] of [
    [800, 360],
    [960, 720],
    [1366, 768],
    [360, 800],
  ]) {
    await p.setViewportSize({ width, height });
    await expect(p.locator(".results strong")).toHaveText(readouts);
    await expect(p.locator(".curve")).toBeVisible();
    await inspect(p, info, "rotate-" + width);
    if (width === 960) {
      const gap = await p.evaluate(() => {
        const bottom = (s: string) =>
          document.querySelector(s)!.getBoundingClientRect().bottom;
        return (
          bottom(".lesson-grid") -
          Math.max(bottom(".lesson-side"), bottom(".plot"))
        );
      });
      expect(gap).toBeLessThan(2);
    }
  }
});
