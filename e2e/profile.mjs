import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const mode of ["default", "3D"]) {
    const page = await browser.newPage({
      viewport: { width: 360, height: 780 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    });
    const c = await page.context().newCDPSession(page);
    await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await c.send("Performance.enable");
    await page.addInitScript(() =>
      Object.defineProperty(navigator, "deviceMemory", { value: 2 }),
    );
    await page.goto("http://localhost:4173/pendulum");
    await page.locator(".next").tap();
    await page.locator(".predict .choices button").first().tap();
    await page.locator(".next").tap();
    await page.locator(".next").tap();
    if (mode === "3D" && (await page.getByText("3D", { exact: true }).count()))
      await page.getByText("3D", { exact: true }).tap();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1500);
    const stats = async () =>
      Object.fromEntries(
        (await c.send("Performance.getMetrics")).metrics.map(
          ({ name, value }) => [name, value],
        ),
      );
    await page.getByText("Chạy", { exact: true }).tap();
    await page.waitForTimeout(500);
    const start = await stats();
    const trial = await page.evaluate(async () => {
      const out = document.querySelector("output");
      const t = performance.now(),
        v = parseFloat(out.textContent.replace(",", "."));
      let updates = 0;
      const o = new MutationObserver(() => updates++);
      o.observe(out, { subtree: true, characterData: true, childList: true });
      await new Promise((done) => setTimeout(done, 3000));
      o.disconnect();
      return {
        seconds: (performance.now() - t) / 1000,
        simSeconds: parseFloat(out.textContent.replace(",", ".")) - v,
        updates,
        renderer: document.querySelector("canvas") ? "WebGL" : "SVG",
        sceneLoaded: performance
          .getEntriesByType("resource")
          .some((x) => x.name.includes("/Scene-")),
      };
    });
    const finish = await stats();
    console.log(
      mode,
      trial,
      "main thread busy %",
      Math.round(
        ((finish.TaskDuration - start.TaskDuration) /
          (finish.Timestamp - start.Timestamp)) *
          100,
      ),
    );
    await page.close();
  }
} finally {
  await browser.close();
}
