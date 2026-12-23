import { test, expect, type Page } from "@playwright/test";
async function predict(p: Page, lesson = "projectile") {
  await p.goto("/" + lesson);
  await expect(p.locator(".step-link")).toHaveCount(9);
  await expect(p.locator(".step-link").nth(2)).toBeDisabled();
  await p.locator(".next").click();
  await expect(p.locator(".next")).toBeDisabled();
  await p.locator(".predict .choices button").first().click();
  await p.locator(".next").click();
}
test("Automatic pause, independent projections, live substitution and the area lost to gravity", async ({
  page: p,
}) => {
  await predict(p);
  await p.locator(".play").click();
  await expect(p.locator(".teacher")).toContainText("Ở đỉnh");
  await expect(p.locator(".play")).toHaveText("Chạy");
  await expect(p.locator(".scrub input")).toHaveValue("500");
  await p.locator(".next").click();
  const horizontal = p.locator('[data-ghost="x"]'),
    vertical = p.locator('[data-ghost="y"]');
  const x = await horizontal.getAttribute("cx");
  const y = await vertical.getAttribute("cy");
  await p.locator(".scrub input").fill("750");
  expect(await horizontal.getAttribute("cx")).not.toEqual(x);
  expect(await vertical.getAttribute("cy")).not.toEqual(y);
  await expect(p.locator(".teacher")).toContainText("rơi");
  await p.locator(".next").click();
  for (let j = 0; j < 5; j++) await p.locator(".part-next").click();
  await expect(p.locator(".substitution")).toContainText("3,34 m");
  await expect(p.locator(".curve [data-area]")).toHaveCount(1);
  await expect(p.locator(".curve circle")).toHaveAttribute("data-curve", "vᵧ");
  const initial = await p.locator(".curve [data-area] path").getAttribute("d");
  await p.locator(".scrub input").fill("1000");
  await expect(p.locator(".substitution")).toContainText("0,00 m");
  await expect(p.locator(".curve [data-area] path")).not.toHaveAttribute(
    "d",
    initial!,
  );
  await p.locator(".lang").click();
  await expect(p.locator(".book b")).toContainText("6/9");
  await expect(p.locator(".substitution")).toContainText("0.00 m");
  await p.locator(".present").click();
  await expect(p.locator(".expanded.presenting")).toBeVisible();
  await expect(p.locator(".rail")).toBeHidden();
  await p.locator(".fullscreen").click();
  await expect(p.locator(".rail")).toBeVisible();
});
test("Five graph cursors, fixed scale, horizontal and vertical launches, no-flight limit", async ({
  page: p,
}) => {
  await p.goto("/projectile");
  await p.locator(".free-toggle").click();
  const sliders = p.locator("aside input"),
    timeline = p.locator(".scrub input");
  await p.locator(".lock-scale").click();
  await sliders.first().fill("10");
  await expect(p.locator(".shot-scale")).toContainText("Cố định");
  await p.locator(".presets button").nth(1).click();
  await expect(p.locator(".shot-scale")).toContainText("Mặt Trăng");
  await expect(p.locator(".shot-scale")).toContainText("Đã đổi tỉ lệ");
  await sliders.nth(2).fill("10");
  await sliders.nth(1).fill("0");
  await expect(p.locator(".play")).toBeDisabled();
  await expect(p.locator(".zero")).toContainText("T = 0");
  await sliders.nth(3).fill("5");
  await expect(p.locator(".play")).toBeEnabled();
  await expect(p.locator(".teacher")).toContainText("Ném ngang");
  await expect(p.locator(".results strong")).toHaveText([
    "0,00",
    "5,00",
    "10,00",
    "0,00",
    "5,00",
    "1,00",
    "10,00",
  ]);
  for (const [j, value] of [
    "3,75 m",
    "5,00 m",
    "10,00 m/s",
    "-5,00 m/s",
    "-10,00 m/s²",
  ].entries()) {
    await p.locator(".graph-picks button").nth(j).click();
    await timeline.fill("500");
    await expect(p.locator(".legend")).toContainText(value);
    await expect(p.locator(".curve")).toHaveAttribute("aria-valuenow", "0.5");
    const cursor = await p.locator(".curve circle").getAttribute("cx");
    await timeline.fill("750");
    await expect(p.locator(".curve circle")).not.toHaveAttribute("cx", cursor!);
  }
  await p.locator(".layers button").first().click();
  await expect(p.locator(".mathline").first()).toContainText("√");
  await sliders.nth(1).fill("90");
  await timeline.fill("750");
  await expect(p.locator(".results strong").last()).toHaveText("0,00");
  await p.locator(".mode").click();
  await expect(p.locator("canvas")).toBeVisible();
  await expect(timeline).toHaveValue("750");
  expect(await p.locator(".annotations").innerHTML()).not.toMatch(
    /Infinity|NaN/,
  );
});
for (const [idx, lesson] of ["projectile", "pendulum", "optics"].entries())
  test(
    lesson + " all prediction trials and navigation restrictions",
    async ({ page: p }) => {
      await predict(p, lesson);
      const steps = p.locator(".step-link");
      await expect(steps.nth(7)).toBeDisabled();
      await steps.nth(6).click();
      const trials = p.locator(".trials button");
      await expect(trials).toHaveCount([4, 2, 2][idx]);
      for (const [j, choice] of [
        [1, 0, 1, 1],
        [0, 0],
        [1, 0],
      ][idx].entries()) {
        await trials.nth(j).click();
        await expect(p.locator(".test-it")).toBeDisabled();
        await p.locator(".choices button").nth(choice).click();
        await p.locator(".test-it").click();
        await expect(p.locator(".compare")).toBeVisible();
        await expect(p.locator(".teacher")).toContainText("Đúng rồi");
        if (idx === 0 && j === 2)
          await expect(p.locator(".shot-scale")).toContainText("Mặt Trăng");
        if (idx === 2 && j === 1)
          await expect(p.locator(".compare")).toContainText("—");
      }
      await steps.nth(7).click();
      await expect(steps.nth(8)).toBeDisabled();
      await p.locator(".choices button").first().click();
      await p.locator(".answer input").fill("-99");
      await p.locator(".answer select").selectOption(["m", "s", "cm"][idx]);
      await p.locator(".test-it").click();
      await p.locator(".next").click();
      await expect(p.locator(".finish h3")).toHaveText("Cùng xem lại");
      await expect(p.locator(".finish .meta")).toContainText("0/2");
    },
  );
