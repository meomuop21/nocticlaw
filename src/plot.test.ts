import { expect, test } from "vitest";
import { plotSamples } from "./plot";
import { shot, period } from "./physics";

test("projectile plots match the apex, flight duration and signed velocity components", () => {
  const { data, extent } = plotSamples(0, 10, 30, 10);
  expect(extent).toBeCloseTo(shot(10, 30, 10).T);
  expect(data[0].y).toBe(0);
  expect(data.at(-1)!.y).toBe(0);
  expect(data[data.length >> 1].y).toBeCloseTo(1.25);
  expect(data.at(-1)!.vᵧ).toBeCloseTo(-5);
  expect(data[0].vₓ).toEqual(data.at(-1)!.vₓ);
});
test("pendulum plots span one nonlinear period and exchange energy at the quarter cycle", () => {
  const { data, extent } = plotSamples(1, 2, 60, 10);
  expect(extent).toEqual(period(2, 10, 60));
  expect(data[0].U).toBeCloseTo(10);
  expect(data[(data.length - 1) / 4].K).toBeCloseTo(10);
  expect(data[data.length >> 1].θ).toBeCloseTo(-60);
  for (const p of data) expect(p.U! + p.K!).toBeCloseTo(10, 3);
});
test("lens graphs keep a gap at the focal point and plot the signed image", () => {
  const { data } = plotSamples(2, 10, 6, 9.81);
  expect(data.find((p) => p.at === 10)).toMatchObject({ M: null, "d′": null });
  expect(data.find((p) => p.at === 6)).toMatchObject({ M: 2.5, "d′": -15 });
  expect(data.find((p) => p.at === 15)).toMatchObject({ M: -2, "d′": 30 });
});
