import { test, expect, type Page } from "@playwright/test";
const labs = ["projectile", "pendulum", "optics"];
function watch(p: Page) {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}
async function fallback(p: Page) {
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof get>
    ) {
      return String(args[0]).includes("webgl")
        ? null
        : Reflect.apply(get, this, args);
    } as typeof get;
  });
}
for (const lab of labs)
  test(lab + " SVG fallback controls and readouts", async ({ page: p }) => {
    const errors = watch(p);
    await fallback(p);
    await p.goto("/" + lab);
    await p.locator(".free-toggle").click();
    await expect(p.locator(".stage svg")).toBeVisible();
    await p.locator(".mode").click();
    await expect(p.locator(".webgl-note")).toContainText("WebGL");
    const inputs = p.locator("aside input"),
      result = p.locator(".results strong");
    async function adjust(j: number, value: number) {
      const slider = inputs.nth(j);
      await slider.fill(String(value));
      await expect(slider).toHaveValue(String(value));
      await expect(slider).toHaveAttribute(
        "aria-valuetext",
        new RegExp("^" + String(value).replace(".", ",") + " "),
      );
    }
    if (lab === "projectile") {
      for (const [j, g] of [9.81, 1.62, 3.71].entries()) {
        await p.locator(".presets button").nth(j).click();
        await expect(inputs.nth(2)).toHaveValue(String(g));
        await expect(result.last()).toHaveText(
          (400 / g).toFixed(2).replace(".", ","),
        );
      }
      await adjust(0, 10);
      await adjust(1, 30);
      await adjust(2, 10);
      const scrub = p.locator(".scrub input");
      await scrub.fill("500");
      await expect(result).toHaveText([
        "4,33",
        "1,25",
        "8,66",
        "0,00",
        "1,25",
        "1,00",
        "8,66",
      ]);
      await scrub.fill("1000");
      await expect(result.nth(3)).toHaveText("-5,00");
      await p.locator(".actions button").first().click();
      await expect(p.locator("output")).not.toHaveText("1,00 s");
      await expect(p.locator("output")).toHaveText("1,00 s");
      await expect(p.locator(".actions button").first()).toHaveText("Chạy");
      await adjust(0, 2);
      await adjust(1, 5);
      await adjust(2, 20);
      expect(
        Number((await result.nth(4).innerText()).replace(",", ".")),
      ).toBeCloseTo(0.00076, 5);
      await scrub.fill("500");
      await expect(result.nth(1)).toHaveText("0,00076");
    } else if (lab === "pendulum") {
      await adjust(0, 0.3);
      await adjust(1, 80);
      await adjust(2, 20);
      await expect(result.nth(0)).toHaveText("80,00");
      await expect(result.nth(2)).toHaveText("0,77");
      await expect(result.nth(5)).toHaveText("4,96");
      await p.locator(".actions button").first().click();
      await expect(result.nth(4)).not.toHaveText("0,00");
      await adjust(1, 5);
      await expect(p.locator("output")).toHaveText("0,00 s");
      await expect(result.first()).toHaveText("5,00");
    } else {
      await adjust(0, 25);
      for (const d of [60, 50, 26, 25, 24, 2]) {
        await adjust(1, d);
        const i = (25 * d) / (d - 25);
        await expect(result).toHaveText(
          d === 25
            ? ["—", "—"]
            : [
                i.toFixed(2).replace(".", ","),
                (-i / d).toFixed(2).replace(".", ","),
              ],
        );
        await expect(p.locator("aside b")).toContainText(
          d === 25 ? "vô cực" : d > 25 ? "Ảnh thật" : "Ảnh ảo",
        );
      }
    }
    expect(await p.locator(".stage").innerHTML()).not.toMatch(/NaN|Infinity/);
    expect(
      await p.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .some((x) => x.name.includes("/Scene-")),
      ),
    ).toBe(false);
    expect(errors).toEqual([]);
  });
for (const lab of labs.slice(0, 2))
  test(
    lab + " freeze, resume, reset, edit during playback",
    async ({ page: p }) => {
      const errors = watch(p);
      await p.goto("/" + lab);
      await p.locator(".free-toggle").click();
      await p.locator(".mode").click();
      await expect(p.locator("canvas")).toBeVisible();
      const btn = p.locator(".actions button").first(),
        time = p.locator("output"),
        result = p.locator(".results strong");
      const original = await result.allTextContents();
      await btn.click();
      await expect(time).not.toHaveText("0,00 s");
      await btn.click();
      const paused = await time.innerText();
      const readout = await result.allTextContents();
      expect(readout).not.toEqual(original);
      await p.waitForTimeout(300);
      await expect(time).toHaveText(paused);
      await expect(result).toHaveText(readout);
      await btn.click();
      await expect(time).not.toHaveText(paused);
      await p.locator(".reset").click();
      await expect(result).toHaveText(original);
      await expect(time).toHaveText("0,00 s");
      await btn.click();
      await expect(time).not.toHaveText("0,00 s");
      await p.locator("aside input").first().press("ArrowRight");
      await expect(time).toHaveText("0,00 s");
      await expect(btn).toHaveText("Chạy");
      expect(errors).toEqual([]);
    },
  );
test("all camera buttons via keyboard and WebGL context loss", async ({
  page: p,
}) => {
  const errors = watch(p);
  await p.goto("/optics");
  await p.locator(".free-toggle").click();
  await p.locator(".mode").click();
  const canvas = p.locator("canvas");
  await expect(canvas).toBeVisible();
  await p.locator(".camera summary").press("Enter");
  await p.waitForTimeout(350);
  const original = await canvas.screenshot();
  async function difference() {
    const current = await canvas.screenshot();
    return p.evaluate(
      async ([a, b]) => {
        const pixels = async (data: string) => {
          const image = new Image();
          image.src = "data:image/png;base64," + data;
          await image.decode();
          const ctx = new OffscreenCanvas(image.width, image.height).getContext(
            "2d",
          )!;
          ctx.drawImage(image, 0, 0);
          return ctx.getImageData(0, 0, image.width, image.height).data;
        };
        const x = await pixels(a),
          y = await pixels(b);
        if (x.length !== y.length) throw new Error("Viewport changed");
        let count = 0;
        for (let i = 0; i < x.length; i += 4)
          if (Math.abs(x[i + 1] - y[i + 1]) > 12) count++;
        return count / (x.length / 4);
      },
      [original.toString("base64"), current.toString("base64")],
    );
  }
  for (const j of [0, 1, 2, 3, 4, 5]) {
    await p.locator(".camera button").nth(j).press("Space");
    await p.waitForTimeout(120);
    expect(await difference()).toBeGreaterThan(0.003);
    await p.locator(".camera button").last().press("Enter");
    await p.waitForTimeout(120);
    expect(await difference()).toBeLessThan(0.001);
  }
  await canvas.evaluate((el) =>
    (el as HTMLCanvasElement)
      .getContext("webgl2")!
      .getExtension("WEBGL_lose_context")!
      .loseContext(),
  );
  await expect(p.locator(".webgl-note")).toBeVisible();
  await p.locator("aside input").last().fill("5");
  await expect(p.locator(".results strong")).toHaveText(["-10,00", "2,00"]);
  expect(errors).toEqual([]);
});
test("on a narrow screen readouts keep updating when the canvas scrolls out of view", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 500 });
  await p.goto("/pendulum");
  await p.locator(".free-toggle").click();
  await p.locator(".notes summary").click();
  await p.locator(".actions button").first().click();
  await expect(p.locator("output")).not.toHaveText("0,00 s");
  await p
    .locator(".results")
    .evaluate((el) => el.scrollIntoView({ block: "start" }));
  await expect(p.locator(".stage")).not.toBeInViewport();
  const angle = p.locator(".results strong").first();
  const t = await angle.innerText();
  await expect(angle).not.toHaveText(t);
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(p.locator(".results")).not.toBeInViewport();
  await p.waitForTimeout(200);
  const paused = await angle.innerText();
  await p.waitForTimeout(250);
  await expect(angle).toHaveText(paused);
});

test("a 2 GB device starts without loading 3D and can opt in", async ({
  page: p,
}) => {
  await p.addInitScript(() =>
    Object.defineProperty(navigator, "deviceMemory", { value: 2 }),
  );
  await p.goto("/pendulum");
  await expect(p.locator(".stage svg")).toBeVisible();
  await p.waitForLoadState("networkidle");
  expect(
    await p.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some((x) => x.name.includes("/Scene-")),
    ),
  ).toBe(false);
  await p.locator(".mode").click();
  await expect(p.locator("canvas")).toBeVisible();
});
test("reduced motion stops automatic animation and still permits manual rotation", async ({
  page: p,
}) => {
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/");
  const svg = p.locator(".atom>svg");
  await expect(p.locator(".atom button").last()).toHaveText("Chạy");
  const start = await svg.innerHTML();
  await p.waitForTimeout(300);
  expect(await svg.innerHTML()).toBe(start);
  const box = (await svg.boundingBox())!;
  await p.mouse.move(box.x + 100, box.y + 100);
  await p.mouse.down();
  await p.mouse.move(box.x + 160, box.y + 100, { steps: 4 });
  await p.mouse.up();
  expect(await svg.innerHTML()).not.toBe(start);
});
