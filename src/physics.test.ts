import { expect, test } from "vitest";
import { shot, swing, lens, rad, diagram, period } from "./physics";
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
