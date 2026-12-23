import { expect, test } from "vitest";
import {
  shot,
  swing,
  lens,
  rad,
  diagram,
  period,
  pendulumForces,
  motion,
  lensLayout,
} from "./physics";
test("45 degrees, 10 m/s, g=10", () => {
  const s = shot(10, 45, 10);
  expect(s.R).toBeCloseTo(10);
  expect(s.T).toBeCloseTo(Math.SQRT2);
  expect(s.H).toBeCloseTo(2.5);
  expect(shot(10, 45, 10, s.T / 2).vy).toBeCloseTo(0);
});
test.each([1.62, 3.71, 9.81])("landing g=%f", (g) => {
  const s = shot(32, 30, g),
    end = shot(32, 30, g, s.T);
  expect(end.y).toBe(0);
  expect(end.x).toBeCloseTo(shot(32, 60, g).R);
  expect(end.vy).toBeCloseTo(-16);
  expect(s.vx).toBeCloseTo(16 * Math.sqrt(3));
});
test("small angle return", () => {
  const s = swing(0.01, 0, 2, 9.81, 2 * Math.PI * Math.sqrt(2 / 9.81));
  expect(s.q).toBeCloseTo(0.01, 6);
  expect(s.w).toBeCloseTo(0, 5);
});
test("nonlinear energy after 60s", () => {
  const { q, w } = swing(80 * rad, 0, 1, 9.81, 60);
  expect((w * w) / 2 + 9.81 * (1 - Math.cos(q))).toBeCloseTo(
    9.81 * (1 - Math.cos(80 * rad)),
    3,
  );
});
test("real, virtual, focus", () => {
  expect(lens(10, 20)).toEqual({ i: 20, m: -1 });
  expect(lens(10, 5)).toEqual({ i: -10, m: 2 });
  expect(lens(10, 10)).toEqual({ i: null, m: null });
  for (let d = 2; d <= 60; d++)
    for (const s of diagram(2, 10, d, 0, 0, 0).shapes)
      expect(s.p.flat().every(Number.isFinite)).toBe(true);
});

test("nonlinear period agrees with integrated quarter cycle", () => {
  const T = period(2, 9.81, 80);
  expect(T).toBeGreaterThan(period(2, 9.81, 5));
  expect(swing(80 * rad, 0, 2, 9.81, T / 4).q).toBeCloseTo(0, 4);
});

test("projectile bounds, mid-flight coordinates and constant energy", () => {
  for (const speed of [2, 20, 50])
    for (const angle of [5, 45, 85])
      for (const gravity of [1, 1.62, 3.71, 9.81, 20]) {
        const { T, H, R } = shot(speed, angle, gravity);
        expect(R).toBeCloseTo(
          (speed ** 2 * Math.sin(2 * angle * rad)) / gravity,
          9,
        );
        for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
          const { x, y, vx, vy } = shot(speed, angle, gravity, T * fraction);
          expect(x).toBeCloseTo(R * fraction, 9);
          expect(y).toBeCloseTo(4 * H * fraction * (1 - fraction), 9);
          expect(vx ** 2 + vy ** 2 + 2 * gravity * y).toBeCloseTo(
            speed ** 2,
            8,
          );
        }
        expect(shot(speed, angle, gravity, T + 3).y).toBe(0);
      }
});
test("pendulum period and energy across the control limits", () => {
  for (const L of [0.3, 3])
    for (const g of [1, 20])
      for (const angle of [5, 80]) {
        const T = period(L, g, angle);
        let q = angle * rad,
          w = 0;
        const energy = g * L * (1 - Math.cos(q));
        for (let step = 1; step <= 40; step++) {
          ({ q, w } = swing(q, w, L, g, T / 40));
          const total = g * L * (1 - Math.cos(q)) + (L * w) ** 2 / 2;
          expect(Math.abs(total / energy - 1)).toBeLessThan(0.0001);
          if (step === 10) expect(Math.abs(q)).toBeLessThan(0.00005);
        }
        expect(q).toBeCloseTo(angle * rad, 5);
      }
});
test("every selectable pair of lens distances satisfies the thin lens equation and sign rules", () => {
  for (let f = 5; f <= 25; f++)
    for (let d = 2; d <= 60; d++) {
      const { i, m } = lens(f, d);
      if (i === null || m === null) {
        expect(d).toEqual(f);
        continue;
      }
      expect(1 / i + 1 / d).toBeCloseTo(1 / f, 12);
      expect(m * d).toBeCloseTo(-i, 12);
      expect(Math.sign(i)).toBe(Math.sign(d - f));
    }
});
test("refracted rays meet at the arrow tip, or are parallel at focus", () => {
  for (const d of [2, 9, 10, 11, 20, 60]) {
    const { shapes } = diagram(2, 10, d, 0, 0, 0);
    const rays = shapes.filter(
      (s) => !s.dashed && (s.c === "#ffba59" || s.c === "#62aaff"),
    );
    const [yellow, blue] = rays.map((s) => {
      const [[x, y], [u, v]] = s.p.slice(-2);
      const slope = (v - y) / (u - x);
      return { slope, intercept: y - x * slope };
    });
    expect(blue.intercept).toBeCloseTo(0, 10);
    if (d === 10) {
      expect(blue.slope).toBeCloseTo(yellow.slope, 10);
      continue;
    }
    const image = shapes.find(
      (s) => s.c === "#dcf6ff" && !s.r && s.p[1][1] !== 0,
    )!;
    const [x, y] = image.p[1];
    for (const ray of [yellow, blue])
      expect(ray.intercept + ray.slope * x).toBeCloseTo(y, 10);
  }
});

test("near focus the drawn lens stays clear of the object base", () => {
  for (const d of [24, 26]) {
    const { shapes } = diagram(2, 25, d, 0, 0, 0);
    const hull = shapes.find((s) => s.p.length > 20)!;
    const object = shapes.find((s) => s.c === hull.c && s.p.length === 2)!;
    expect(Math.max(...hull.p.map(([x]) => x))).toBeLessThan(-object.p[0][0]);
  }
});
test("a pendulum at rest at 60 degrees has the correct tangential component and tension", () => {
  const s = pendulumForces(2, 10, 60 * rad, 0);
  expect(s.tension).toBeCloseTo(5);
  expect(s.tangent).toBeCloseTo(-5 * Math.sqrt(3));
  expect(s.acceleration[0]).toBeCloseTo((-5 * Math.sqrt(3)) / 2);
  expect(s.acceleration[1]).toBeCloseTo(-7.5);
  expect(s.U).toBeCloseTo(10);
  expect(s.K).toBe(0);
});
test("tension and gravity yield the acceleration, velocity is tangent", () => {
  for (const q of [-1, 0, 0.4, 1])
    for (const w of [-3, 0, 2]) {
      const {
        tension,
        velocity: [x, y],
        acceleration: [ax, ay],
      } = pendulumForces(1.6, 9.81, q, w);
      expect(ax).toBeCloseTo(-tension * Math.sin(q));
      expect(ay).toBeCloseTo(tension * Math.cos(q) - 9.81);
      expect(x * Math.sin(q) - y * Math.cos(q)).toBeCloseTo(0);
      expect(ax * Math.sin(q) - ay * Math.cos(q)).toBeCloseTo(-1.6 * w * w);
    }
});
test("key frames reach rest and maximum speed on both sides", () => {
  const t = period(2, 9.81, 40);
  const bottom = motion(1, 2, 40, 9.81, t / 4);
  const far = motion(1, 2, 40, 9.81, t / 2);
  expect(bottom.q).toBeCloseTo(0, 4);
  expect(bottom.w).toBeLessThan(0);
  expect(far.w).toBeCloseTo(0, 4);
  expect(far.q).toBeCloseTo(-40 * rad);
});
test("optical object, foci and image all use the same horizontal scale", () => {
  for (const d of [2, 5, 9, 10, 11, 20, 60]) {
    const { f, x, h, imageX, imageH } = lensLayout(10, d);
    expect(x / f).toBeCloseTo(-d / 10);
    if (d === 10) {
      expect(imageX).toBeNull();
      continue;
    }
    expect(imageX! / f).toBeCloseTo(d / (d - 10));
    expect(imageH! / h).toBeCloseTo(-10 / (d - 10));
  }
});
test("lesson predictions agree with the measured ratios", () => {
  expect(shot(20, 54, 9.81).R / shot(10, 54, 9.81).R).toBeCloseTo(4, 12);
  expect(period(2, 9.81, 5) / period(0.5, 9.81, 5)).toBeCloseTo(2, 12);
  expect(lens(10, 6)).toEqual({ i: -15, m: 2.5 });
  expect(lens(10, 15)).toEqual({ i: 30, m: -2 });
});
test("step and seek keep both pendulum directions and energy consistent", () => {
  for (const [L, g, angle] of [
    [0.3, 20, 80],
    [3, 1, 5],
    [2, 9.81, 35],
  ]) {
    const T = period(L, g, angle);
    const E = L * g * (1 - Math.cos(angle * rad));
    for (let j = 0; j <= 32; j++) {
      const { q, w } = motion(1, L, angle, g, (T * j) / 16);
      const p = pendulumForces(L, g, q, w);
      expect(Math.abs(p.K + p.U - E) / E).toBeLessThan(0.0001);
      if (j % 8 !== 0)
        expect(Math.sign(p.velocity[0])).toBe(j % 16 < 8 ? -1 : 1);
      else expect(w).toBe(0);
    }
  }
});
test.each([0, 1, 30, 45, 89, 90])(
  "elevated flight at %i degrees uses the positive root and common world scale",
  (angle) => {
    for (const g of [1.62, 3.71, 9.81, 20])
      for (const y0 of [0, 5, 20]) {
        const s = shot(10, angle, g, 0, y0),
          end = shot(10, angle, g, s.T, y0);
        expect(s.y).toBeCloseTo(y0, 10);
        expect(s.H).toBeCloseTo(y0 + s.u ** 2 / (2 * g));
        expect(end.x).toBeCloseTo(s.R);
        expect(end.y).toBe(0);
        expect(end.vy).toBeCloseTo(-Math.sqrt(s.u ** 2 + 2 * g * y0));
        expect(shot(10, angle, g, s.apex, y0).vy).toBeCloseTo(0);
        if (angle === 0) expect(s.T).toBeCloseTo(Math.sqrt((2 * y0) / g));
        if (angle === 90) expect(s.R).toBe(0);
        const scene = diagram(0, 10, angle, g, s.apex, 0, y0);
        const points = scene.shapes[0].p;
        expect(points.flat().every(Number.isFinite)).toBe(true);
        expect(
          (points.at(-1)![0] - points[0][0]) * 2 * scene.gridStep,
        ).toBeCloseTo(s.R);
        expect((points[0][1] + 2) * 2 * scene.gridStep).toBeCloseTo(y0);
      }
  },
);
test("fixed scale for Moon and Earth keeps the same origin", () => {
  const views = [1.62, 9.81].map((g) => diagram(0, 10, 45, g, 0, 0, 0, 12));
  expect(views[0].shapes[0].p[0]).toEqual(views[1].shapes[0].p[0]);
  expect(views[0].gridStep).toBe(views[1].gridStep);
});
