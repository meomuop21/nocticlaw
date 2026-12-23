import { expect, test, type Page, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const headings = {
  "/": ["Học vật lý", "Explore physics"],
  "/lab": ["Thư viện thí nghiệm", "Experiment library"],
  "/about": ["Khoa học không rào cản", "Science without barriers"],
  "/impact": ["Đưa thí nghiệm đến gần hơn", "Bringing experiments closer"],
  "/projectile": ["Chuyển động ném xiên", "Projectile motion"],
  "/pendulum": ["Con lắc đơn", "Simple pendulum"],
  "/optics": ["Quang hình học", "Geometric optics"],
  "/not-found": ["Không tìm thấy trang", "Page not found"],
};
function errorsFor(p: Page) {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  return errors;
}
async function checks(p: Page) {
  await p.evaluate(() => document.fonts.ready);
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBe(0);
  expect(
    await p
      .locator("button,.formula,.results>div,aside,.card")
      .evaluateAll((els) =>
        els
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.textContent),
      ),
  ).toEqual([]);
  await expect(p.locator("body")).not.toContainText(
    /NaN|undefined|TODO|Lorem ipsum/,
  );
}
for (const width of [360, 390]) {
  test.describe(width + "px", () => {
    test.use({
      viewport: { width, height: width === 360 ? 780 : 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    });
    test("bilingual layout, links and axe", async ({ page: p }, info) => {
      const errors = errorsFor(p);
      const violations: string[] = [];
      const paths = new Set<string>();
      for (const [path, names] of Object.entries(headings)) {
        await p.goto(path);
        await expect(p.locator("h1")).toContainText(names[0]);
        if (path.match(/projectile|pendulum|optics/))
          await expect(p.locator(".stage .annotations")).toBeVisible();
        for (const [j, lang] of ["vi", "en"].entries()) {
          await expect(p.locator("html")).toHaveAttribute("lang", lang);
          await expect(p.locator("h1")).toContainText(names[j]);
          await expect(p.locator("h1")).toHaveCount(1);
          await p.locator("footer summary").tap();
          await expect(p.locator("footer details")).toContainText(
            j ? "without trackers" : "không có mã theo dõi",
          );
          await checks(p);
          await p.evaluate(() => scrollTo(0, 0));
          await p.screenshot({
            path: info.outputPath(
              (path.slice(1) || "home") + "-" + lang + ".png",
            ),
            fullPage: true,
            scale: "css",
          });
          for (const href of await p
            .locator("a")
            .evaluateAll((links) =>
              links.map((a) => a.getAttribute("href")!),
            )) {
            if (href.startsWith("#"))
              await expect(p.locator(href)).toHaveCount(1);
            else if (href.startsWith("mailto:"))
              expect(href).toEqual("mailto:duan.nguyen@nocticlaw.com");
            else paths.add(href);
          }
          if ((width === 360 && j === 0) || (width === 390 && j === 1)) {
            const report = await new AxeBuilder({ page: p }).analyze();
            for (const v of report.violations)
              violations.push(
                [
                  path,
                  lang,
                  v.id,
                  v.nodes[0].target,
                  v.nodes[0].failureSummary,
                ].join(" "),
              );
          }
          await p.locator("footer summary").tap();
          await p.locator(".lang").tap();
        }
      }
      expect([...paths].sort()).toEqual(
        Object.keys(headings)
          .filter((x) => x !== "/not-found")
          .sort(),
      );
      expect(errors).toEqual([]);
      expect(violations).toEqual([]);
    });
    test("touch gestures on every simulation", async ({ page: p }) => {
      const errors = errorsFor(p);
      const client = await p.context().newCDPSession(p);
      async function gesture(el: Locator, from: number[], to: number[]) {
        await el.scrollIntoViewIfNeeded();
        const box = (await el.boundingBox())!;
        for (let j = 0; j <= 6; j++) {
          await client.send("Input.dispatchTouchEvent", {
            type: j === 0 ? "touchStart" : "touchMove",
            touchPoints: from.map((a, i) => ({
              x: box.x + box.width * (a + ((to[i] - a) * j) / 6),
              y: box.y + box.height / 2,
              id: i,
            })),
          });
        }
        await client.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await p.waitForTimeout(160);
      }
      for (const path of ["/projectile", "/pendulum", "/optics"]) {
        await p.goto(path);
        await p.locator(".free-toggle").tap();
        await p.locator(".mode").tap();
        const canvas = p.locator("canvas");
        await expect(canvas).toBeVisible();
        await p.waitForTimeout(400);
        const before = await canvas.screenshot();
        await gesture(canvas, [0.42], [0.55]);
        const rotated = await canvas.screenshot();
        expect(rotated.equals(before)).toBe(false);
        await gesture(canvas, [0.35, 0.65], [0.2, 0.8]);
        expect((await canvas.screenshot()).equals(rotated)).toBe(false);
        for (const slider of await p.locator("input").all()) {
          const previous = await slider.inputValue();
          await gesture(slider, [0.3], [0.7]);
          expect(await slider.inputValue()).not.toEqual(previous);
        }
        await p.locator(".mode").tap();
        await expect(p.locator(".stage svg")).toBeVisible();
        await expect(canvas).toHaveCount(0);
        await p.locator(".mode").tap();
        await expect(canvas).toBeVisible();
        await checks(p);
      }
      expect(errors).toEqual([]);
    });
  });
}
test("desktop navigation, skip link, atom and every CTA", async ({
  page: p,
}) => {
  const errors = errorsFor(p);
  await p.goto("/");
  await expect(p.locator(".skip")).toBeAttached();
  await p.keyboard.press("Tab");
  await expect(p.locator(".skip")).toBeFocused();
  await p.keyboard.press("Enter");
  await expect(p.locator("main")).toBeFocused();
  await p.locator(".atom button").last().click();
  await expect(p.locator(".atom button").last()).toHaveText("Chạy");
  const svg = p.locator(".atom>svg");
  const paused = await svg.innerHTML();
  await p.waitForTimeout(220);
  expect(await svg.innerHTML()).toBe(paused);
  await p.locator(".atom button").first().press("Space");
  expect(await svg.innerHTML()).not.toBe(paused);
  await p.locator(".atom button").last().click();
  await expect(p.locator(".atom button").last()).toHaveText("Tạm dừng");
  await p.locator(".hero .ghost").click();
  await expect(p.locator("#library")).toBeInViewport();
  const destinations = [
    [".more", "/lab"],
    [".brand", "/"],
    ["header .btn", "/lab"],
    ['nav a[href="/about"]', "/about"],
    ['nav a[href="/impact"]', "/impact"],
    [".story .btn", "/lab"],
    ['nav a[href="/"]', "/"],
    ['nav a[href="/lab"]', "/lab"],
  ];
  for (const [selector, path] of destinations) {
    await p.locator(selector).click();
    await expect(p).toHaveURL(path);
  }
  for (const name of ["projectile", "pendulum", "optics"]) {
    await p.goto("/");
    await p.locator('.card[href="/' + name + '"]').click();
    await expect(p).toHaveURL("/" + name);
    await p.locator("main a").first().click();
    await expect(p).toHaveURL("/lab");
  }
  await p.goto("/missing");
  await p.locator("main a").click();
  await expect(p).toHaveURL("/");
  expect(errors).toEqual([]);
});
test("mobile menu focus, dismissal and destinations", async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 780 });
  await p.goto("/");
  const menu = p.locator(".menu");
  await menu.press("Enter");
  await expect(p.locator("nav a").first()).toBeFocused();
  await p.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(p.locator("nav")).toBeHidden();
  await menu.click();
  await menu.click();
  await expect(p.locator("nav")).toBeHidden();
  for (const path of ["/lab", "/about", "/impact", "/"]) {
    await menu.click();
    await p.locator('nav a[href="' + path + '"]').click();
    await expect(p).toHaveURL(path);
  }
});
