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
    console.log(path, await p.title(), response.headers()["cache-control"]);
  }
  await p.locator(".lang").tap();
  await expect(p.locator("html")).toHaveAttribute("lang", "en");
  for (const path of ["projectile", "pendulum", "optics"]) {
    await p.locator('.card[href="/nocticlaw/' + path + '/"]').tap();
    await expect(p).toHaveURL(root + path + "/");
    await p.reload();
    await expect(p.locator("html")).toHaveAttribute("lang", "en");
    await expect(p.locator(".indicator")).toHaveText("2D");
    await expect(p.locator("footer")).toContainText("NocticLaw V3");
    await p.locator(".mode").tap();
    await expect(p.locator("canvas")).toBeVisible({ timeout: 15000 });
    await expect(p.locator(".overview")).toBeVisible();
    await p.locator(".next").tap();
    await expect(p.locator(".next")).toBeDisabled();
    await p.locator(".predict .choices button").first().tap();
    await p.locator(".next").tap();
    await p.locator(".moments button").nth(1).tap();
    await p.locator(".next").tap();
    if (path === "projectile") {
      await expect(p.locator(".parts")).toBeVisible();
      await p.locator(".next").tap();
      await expect(p.locator(".graph-picks button")).toHaveCount(5);
    }
    const symbol = p.locator(".mathline button").first();
    if ((await symbol.getAttribute("aria-pressed")) === "false")
      await symbol.tap();
    await expect(p.locator(".illuminated").first()).toBeVisible();
    await p.locator(".plot-toggle").tap();
    const graph = p.locator(".curve");
    await expect(graph).toBeVisible();
    const at = await graph.getAttribute("aria-valuenow");
    await graph.press("ArrowRight");
    await expect(graph).not.toHaveAttribute("aria-valuenow", at);
    await p.locator(".free-toggle").tap();
    const slider = p.locator("aside input").first();
    await slider.press("ArrowRight");
    if (path === "optics") {
      await p.locator("aside input").last().fill("8");
      await expect(p.locator("aside")).toContainText("Virtual");
    } else {
      await p.getByText("Play", { exact: true }).tap();
      await expect(p.locator("output")).not.toHaveText("0.00 s");
      await p.getByRole("button", { name: "Pause", exact: true }).tap();
    }
    console.log(path, await p.title(), "3D OK");
    await p.locator("main a").first().tap();
    await expect(p).toHaveURL(root + "lab/");
  }
  await p.locator(".brand").tap();
  await expect(p).toHaveURL(root);
  await p.locator(".lang").tap();
  await expect(p.locator("html")).toHaveAttribute("lang", "vi");
  await p.setViewportSize({ width: 1366, height: 768 });
  await p.goto(root + "pendulum/");
  await expect(p.locator(".overview")).toBeVisible();
  await expect(p.locator(".step-link")).toHaveCount(9);
  await expect(p.locator("footer")).toContainText("NocticLaw V3");
  await expect(p.locator("footer code")).toHaveText(
    process.env.EXPECT_SOURCE ||
      (process.env.GITHUB_EVENT_NAME === "workflow_dispatch" &&
        process.env.GITHUB_SHA?.slice(0, 7)) ||
      /^[a-f0-9]{7,}$/,
  );
  console.log("NocticLaw V3", await p.locator("footer code").textContent());
  assert.equal(
    await p.evaluate(
      async () => (await navigator.serviceWorker.getRegistrations()).length,
    ),
    0,
  );
  const rail = await p.locator(".step-link").first().boundingBox();
  const center = await p.locator(".stage").boundingBox();
  const side = await p.locator(".lesson-side").boundingBox();
  assert(
    rail &&
      center &&
      side &&
      rail.x + rail.width <= center.x &&
      center.x + center.width <= side.x,
  );
  console.log("Desktop layout OK");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
