import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 360, height: 780 },
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  for (const lab of ["pendulum", "projectile", "optics"]) {
    await p.goto("http://localhost:4173/" + lab);
    await p.locator(".free-toggle").tap();
    if ((await p.locator(".mode").textContent()) === "3D")
      await p.locator(".mode").tap();
    await p.locator("canvas").waitFor();
    await p.waitForTimeout(350);
    const out = await p.evaluate(async (lab) => {
      const problems = [];
      const wait = () =>
        new Promise((ok) =>
          requestAnimationFrame(() => requestAnimationFrame(ok)),
        );
      let count = 0;
      const sliders = [...document.querySelectorAll("aside input")];
      const layers = [...document.querySelectorAll(".layers button")];
      const fill = (el, value) => {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value",
        ).set.call(el, String(value));
        el.dispatchEvent(new Event("input", { bubbles: true }));
      };
      for (const values of lab === "optics"
        ? [
            [10, 6],
            [10, 10],
            [25, 24],
            [25, 26],
            [5, 60],
            [25, 2],
          ]
        : lab === "pendulum"
          ? [
              [2, 35, 9.81],
              [3, 80, 20],
              [0.3, 5, 1],
            ]
          : [
              [10, 54, 9.81],
              [50, 85, 1],
              [2, 5, 20],
              [2, 0, 20, 20],
              [50, 90, 1.62, 5],
              [20, 45, 3.71, 0],
            ]) {
        for (let i = 0; i < values.length; i++) {
          fill(sliders[i], values[i]);
          await wait();
        }
        for (let j = 0; j < layers.length; j++) {
          layers[j].click();
          await wait();
          for (const time of lab === "optics"
            ? [0, 750]
            : [0, 125, 250, 500, 750, 875, 1000]) {
            fill(document.querySelector(".scrub input"), time);
            await wait();
            const stage = document
              .querySelector(".stage")
              .getBoundingClientRect();
            const labels = [
              ...document.querySelectorAll(
                ".annotations [data-symbol] rect,.cue rect:first-child",
              ),
            ].map((el) => el.getBoundingClientRect());
            const overlap = labels.some((a, i) =>
              labels
                .slice(i + 1)
                .some(
                  (b) =>
                    b.x < a.right &&
                    b.right > a.x &&
                    a.y < b.bottom &&
                    b.y < a.bottom,
                ),
            );
            const bad = labels.some(
              (a) =>
                a.x < stage.x ||
                a.right > stage.right ||
                a.y < stage.y ||
                a.bottom > stage.bottom,
            );
            if (
              overlap ||
              bad ||
              document.documentElement.scrollWidth > innerWidth ||
              labels.length < 3 ||
              document.querySelector(".stage").innerHTML.includes("NaN")
            )
              problems.push([values, j, time, labels.length, overlap, bad]);
            ++count;
          }
        }
      }
      return { count, problems };
    }, lab);
    console.log(lab, out);
    assert.equal(
      out.count,
      lab === "optics" ? 36 : lab === "projectile" ? 168 : 84,
    );
    assert.deepEqual(out.problems, []);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
