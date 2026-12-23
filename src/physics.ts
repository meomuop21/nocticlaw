export const rad = Math.PI / 180;
// Coordinates in metres, measured from the ground below release. Time never extends past contact.
export function shot(v: number, a: number, g: number, t = 0, y0 = 0) {
  const vx = a === 90 ? 0 : v * Math.cos(a * rad),
    u = v * Math.sin(a * rad);
  const apex = u / g,
    T = (u + Math.sqrt(u * u + 2 * g * y0)) / g;
  t = Math.max(0, Math.min(t, T));
  return {
    vx,
    u,
    apex,
    vy: u - g * t,
    x: vx * t,
    y: t === T ? 0 : Math.max(0, y0 + t * (u - (g * t) / 2)),
    T,
    H: y0 + (u * u) / (2 * g),
    R: vx * T,
  };
}
// One calibration for both axes. A comparison uses the larger of both extents.
export function metresPerUnit(v: number, a: number, g: number, y0 = 0) {
  const { R, H } = shot(v, a, g, 0, y0);
  return Math.max(R / 7, H / 3.6) || 1;
}
// Complete elliptic integral of the first kind by arithmetic-geometric mean.
export function period(L: number, g: number, angle: number) {
  let a = 1,
    b = Math.cos((angle * rad) / 2);
  for (let j = 0; j < 8; j++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return (2 * Math.PI * Math.sqrt(L / g)) / a;
}
export function swing(q: number, w: number, L: number, g: number, dt: number) {
  // Velocity Verlet. Limit each small-angle phase step to 1/128 radian.
  const n = Math.ceil(dt * 128 * Math.sqrt(g / L)),
    h = dt / (n || 1);
  for (let i = 0; i < n; i++) {
    w -= (h * g * Math.sin(q)) / (2 * L);
    q += w * h;
    w -= (h * g * Math.sin(q)) / (2 * L);
  }
  return { q, w };
}
export function lens(f: number, d: number) {
  const i = d === f ? null : (f * d) / (d - f);
  return { i, m: i === null ? null : -i / d };
}
export type Point = [number, number];
export type Shape = { p: Point[]; c: string; r?: number; dashed?: boolean };
export function diagram(
  id: number,
  a: number,
  b: number,
  g: number,
  t: number,
  q: number,
  y0 = 0,
  fixedScale = 0,
) {
  const shapes: Shape[] = [],
    cyan = "#40f6e3",
    blue = "#62aaff",
    gold = "#ffba59",
    white = "#dcf6ff";
  function line(c: string, p: Point[], dashed = false) {
    shapes.push({ c, p, dashed });
  }
  function ball(c: string, p: Point, r: number) {
    shapes.push({ c, p: [p], r });
  }
  function arrow(c: string, x: number, y: number, u: number, v: number) {
    const h = Math.min(0.22, Math.hypot(u, v) * 0.28),
      z = Math.atan2(v, u);
    x += u;
    y += v;
    line(c, [
      [x - u, y - v],
      [x, y],
    ]);
    line(c, [
      [x - h * Math.cos(z - 0.45), y - h * Math.sin(z - 0.45)],
      [x, y],
      [x - h * Math.cos(z + 0.45), y - h * Math.sin(z + 0.45)],
    ]);
  }
  const path = (fn: (j: number) => Point) =>
    Array.from({ length: 81 }, (_, j) => fn(j / 80));
  let floor = -2,
    gridStep = 0,
    lensRadius = 0;
  if (id === 0) {
    const { T, x, y, vx, vy } = shot(a, b, g, t, y0),
      k = 1 / (fixedScale || metresPerUnit(a, b, g, y0));
    gridStep = 0.5 / k;
    line(
      cyan,
      path((j) => {
        const s = shot(a, b, g, j * T, y0);
        return [s.x * k - 3.5, s.y * k - 2];
      }),
    );
    const X = x * k - 3.5,
      Y = y * k - 2;
    arrow(gold, X, Y, vx / (a || 1), vy / (a || 1));
    ball(white, [X, Y], 0.13);
    ball(cyan, [shapes[0].p[80][0], -2], 0.07);
  } else if (id === 1) {
    const l = 1.6 + a * 0.8;
    const pos = (z: number): Point => [l * Math.sin(z), 2 - l * Math.cos(z)];
    line(
      blue,
      path((j) => pos((2 * j - 1) * b * rad)),
      true,
    );
    line(white, [
      [-0.6, 2],
      [0.6, 2],
    ]);
    line(white, [[0, 2], pos(q)]);
    ball(cyan, pos(q), 0.25);
    ball(gold, [0, 2], 0.08);
    floor = -2.5;
  } else {
    const { i, m } = lens(a, b);
    const { f, x, h } = lensLayout(a, b),
      d = -x,
      k = d / b;
    lensRadius = Math.min(0.16, 0.32 * f, 0.32 * d);
    line(white, [
      [-4.6, 0],
      [4.6, 0],
    ]);
    line(
      cyan,
      path((j) => [
        lensRadius * Math.sin(j * 2 * Math.PI),
        2.2 * Math.cos(j * 2 * Math.PI),
      ]),
    );
    for (const x of [-f, f]) ball(white, [x, 0], Math.min(0.095, 0.27 * f));
    arrow(cyan, -d, 0, 0, h);
    // Continue the diverging rays as far as the vertical frame allows.
    const end = i && i > 0 ? i * k : Math.min(4, (2.2 / h) * d);
    line(gold, [
      [-d, h],
      [0, h],
      [end, h * (1 - end / f)],
    ]);
    line(blue, [
      [-d, h],
      [end, (-end * h) / d],
    ]);
    if (i !== null && m !== null) {
      arrow(white, i * k, 0, 0, m * h);
      if (i < 0) {
        line(
          gold,
          [
            [0, h],
            [i * k, m * h],
          ],
          true,
        );
        line(
          blue,
          [
            [-d, h],
            [i * k, m * h],
          ],
          true,
        );
      }
    }
    floor = -2.5;
  }
  return { shapes, floor, gridStep, lensRadius };
}

// Point mass of one kilogram. Positive theta is to the right of vertical.
export function pendulumForces(L: number, g: number, q: number, w: number) {
  const s = Math.sin(q),
    c = Math.cos(q);
  const v = L * w,
    tension = g * c + (v * v) / L;
  return {
    v,
    tension,
    tangent: -g * s,
    K: (v * v) / 2,
    U: g * L * (1 - c),
    velocity: [v * c, v * s] as Point,
    acceleration: [-tension * s, tension * c - g] as Point,
  };
}
export function motion(id: number, a: number, b: number, g: number, t: number) {
  if (id !== 1) return { t, q: b * rad, w: 0 };
  // Seek from release. Snap exact quarter cycles so tiny drift cannot reverse an arrow.
  const T = period(a, g, b),
    quarter = (4 * t) / T;
  if (Math.abs(quarter - Math.round(quarter)) < 1e-8) {
    const j = Math.round(quarter) % 4;
    return {
      t,
      q: [b * rad, 0, -b * rad, 0][j],
      w: [0, -1, 0, 1][j] * Math.sqrt((2 * g * (1 - Math.cos(b * rad))) / a),
    };
  }
  return { t, ...swing(b * rad, 0, a, g, t % T) };
}
export function lensLayout(a: number, b: number) {
  const { i, m } = lens(a, b);
  const k = 4 / Math.max(a * 1.5, b, Math.abs(i ?? 0)),
    f = a * k,
    x = -b * k,
    h = 1.6 / Math.max(1, Math.abs(m ?? 1));
  return {
    f,
    x,
    h,
    imageX: i === null ? null : i * k,
    imageH: m === null ? null : m * h,
  };
}
