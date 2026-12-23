// Run against a local Cloudflare Pages emulator, without publishing.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:8793";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400 && r.request().resourceType() !== "document")
      errors.push(r.url());
  });
  const routes = [
    "/",
    "/lab",
    "/about",
    "/impact",
    "/pendulum",
    "/optics",
    "/projectile",
  ];
  const sitemap = await (await fetch(url + "/sitemap.xml")).text();
  for (const route of routes) {
    const response = await page.goto(url + route);
    assert.equal(response.status(), 200);
    assert.equal(response.headers()["x-content-type-options"], "nosniff");
    const canonical = "https://nocticlaw.com" + route;
    assert.ok(sitemap.includes("<loc>" + canonical + "</loc>"));
    assert.equal(
      await page.locator("link[rel=canonical]").getAttribute("href"),
      canonical,
    );
    assert.equal(
      await page.locator('meta[property="og:url"]').getAttribute("content"),
      canonical,
    );
    await page.locator("h1").waitFor();
    assert.ok(!(await page.title()).includes("404"));
    if (routes.indexOf(route) >= 4) {
      await page.locator(".mode").click();
      await page.locator("canvas").waitFor();
    }
    console.log(response.status(), route, await page.title());
  }
  for (const path of ["/bad", "/nested/not-found"]) {
    const r = await page.goto(url + path);
    assert.equal(r.status(), 404);
    assert.equal(
      await page.locator("meta[name=robots]").getAttribute("content"),
      "noindex",
    );
    assert.match(await page.locator("h1").innerText(), /404/);
    await page.locator("main a").click();
    await page.waitForURL(url + "/");
    console.log(r.status(), path);
  }
  for (const [path, type] of [
    ["/logo.svg", "image/svg+xml"],
    ["/social.png", "image/png"],
    ["/robots.txt", "text/plain"],
    ["/sitemap.xml", "application/xml"],
  ]) {
    const r = await fetch(url + path);
    assert.equal(r.status, 200);
    assert.ok(r.headers.get("content-type").startsWith(type));
    console.log(path, type);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
