import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
const remote = "https://meomuop21.github.io/nocticlaw/";
const root = process.argv[2] || remote;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (const path of ["", "about/", "impact/", "lab/"]) {
    const response = await p.goto(root + path);
    assert.equal(response.status(), 200);
    await p.locator("h1").waitFor({ timeout: 10000 });
    await expect(p.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      remote + path,
    );
    await expect(p.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      remote + "social.png",
    );
    const localLinks = await p
      .locator("a")
      .evaluateAll((links) =>
        links.filter((a) => a.protocol.startsWith("http")).map((a) => a.href),
      );
    assert(localLinks.every((href) => href.startsWith(root)));
    console.log(path, await p.title());
  }
  await p.locator(".lang").tap();
  await expect(p.locator("html")).toHaveAttribute("lang", "en");
  for (const path of ["projectile", "pendulum", "optics"]) {
    await p.locator('.card[href="/nocticlaw/' + path + '/"]').tap();
    await expect(p).toHaveURL(root + path + "/");
    await p.reload();
    await expect(p.locator("html")).toHaveAttribute("lang", "en");
    if ((await p.locator(".mode").innerText()) === "3D")
      await p.locator(".mode").tap();
    await expect(p.locator("canvas")).toBeVisible({ timeout: 15000 });
    await expect(p.locator(".everyday")).toContainText("Why");
    await p.locator(".next").tap();
    await p.locator(".moments button").nth(1).tap();
    await p.locator(".next").tap();
    await p.locator(".mathline button").first().tap();
    await expect(p.locator(".illuminated").first()).toBeVisible();
    await p.locator(".free-toggle").tap();
    const slider = p.locator("aside input").first();
    await slider.press("ArrowRight");
    if (path === "optics") {
      await p.locator("aside input").last().fill("8");
      await expect(p.locator("aside")).toContainText("Virtual");
    } else {
      await p.getByText("Play", { exact: true }).tap();
      await expect(p.locator("output")).not.toHaveText("0.00 s");
      await p.getByText("Pause", { exact: true }).tap();
    }
    console.log(path, await p.title(), "3D OK");
    await p.locator("main a").first().tap();
    await expect(p).toHaveURL(root + "lab/");
  }
  await p.locator(".brand").tap();
  await expect(p).toHaveURL(root);
  await p.locator(".lang").tap();
  await expect(p.locator("html")).toHaveAttribute("lang", "vi");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
