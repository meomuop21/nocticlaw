import { useState, useLayoutEffect, useRef, type ReactNode } from "react";
import {
  colors as c,
  n,
  local,
  type Frame,
  type SymbolKey as Key,
  type Translate,
} from "./model";
import { rad, shot, type Point } from "./physics";
import { Flat } from "./Flat";
type Label = { p: Point; text: string; key: Key; dx: number; dy: number };
type Box = { x: number; y: number; w: number; h: number };
function intersects(a: Box, b: Box) {
  return (
    a.x < b.x + b.w + 4 &&
    a.x + a.w + 4 > b.x &&
    a.y < b.y + b.h + 4 &&
    a.y + a.h + 4 > b.y
  );
}
// Try the preferred side first. Keep the text inside the viewport and off other labels.
function place(
  tag: Label,
  W: number,
  H: number,
  occupied: Box[],
  font: number,
) {
  const w = Math.ceil(tag.text.length * font * 0.62) + 14,
    h = font + 11;
  const [x, y] = tag.p;
  let best: Box | undefined,
    score = Infinity;
  for (const yoff of [0, -1, 1, -2, 2, -3, 3, -4, 4])
    for (const xoff of [0, -1, 1, -2, 2]) {
      const rect = {
        w,
        h,
        x: Math.max(
          5,
          Math.min(
            W - 5 - w,
            x + tag.dx * w * 0.61 - w / 2 + xoff * (w + 4) * 0.64,
          ),
        ),
        y: Math.max(
          5,
          Math.min(H - 5 - h, y - h / 2 + tag.dy * 32 + yoff * (h + 5)),
        ),
      };
      if (occupied.some((o) => intersects(rect, o))) continue;
      const cost =
        Math.abs(rect.x + w / 2 - x - tag.dx * w * 0.61) +
        Math.abs(rect.y + h / 2 - y - tag.dy * 32);
      if (cost < score) {
        best = rect;
        score = cost;
      }
    }
  if (best) occupied.push(best);
  return best;
}

function cue(m: Frame, layer: number, l: Translate): string {
  const { id, b, a, pend, ball, t, angle } = m;
  if (!m.reveal)
    return [
      l("Điểm ném · nhìn hướng mũi tên", "Release · watch the arrow"),
      l("Xích đu trước khi thả", "Swing before release"),
      l("Vật và kính lúp", "Object and lens"),
    ][id];
  if (id === 0) {
    if (!m.duration) return l("Chạm đất ngay", "Already on the ground");
    if (b === 90) return l("Ném thẳng đứng · x = 0", "Vertical launch · x = 0");
    if (layer === 3)
      return l("Chỉ trọng lực kéo xuống", "Only weight pulls down");
    if (layer === 2)
      return l("x tăng đều theo thời gian", "x grows at a steady rate");
    if (t === 0)
      return layer === 1
        ? l("vₓ không đổi · vᵧ giảm", "Constant vₓ · falling vᵧ")
        : l("Góc ném so với mặt sân", "Angle above the court");
    if (t >= ball.T) return l("Chạm đất", "Ground contact");
    if (Math.abs(t - ball.apex) < 1e-8)
      return l("Tại đỉnh · vᵧ = 0", "At the top · vᵧ = 0");
    return ball.vy > 0
      ? l("Đang lên · chậm dần", "Rising · slowing down")
      : l("Đang rơi · nhanh dần", "Falling · speeding up");
  }
  if (id === 1) {
    if (layer === 1) return l("Fₜ kéo về đáy", "Fₜ pulls toward the bottom");
    if (layer === 3) return l("g hướng thẳng xuống", "g points straight down");
    if (Math.abs(pend.v) < 1e-8)
      return l("Điểm cao nhất · v = 0", "Highest point · v = 0");
    if (Math.abs(angle) < b * 0.07)
      return l("Qua đáy · nhanh nhất", "Fastest at the bottom");
    return angle * pend.v < 0
      ? l("Đi xuống · U → K", "Descending · U → K")
      : l("Đi lên · K → U", "Climbing · K → U");
  }
  if (m.construct && t < 3)
    return t < 1.5
      ? l("1 · Tia song song qua F′", "1 · Parallel ray via F′")
      : l("2 · Tia qua tâm đi thẳng", "2 · Straight central ray");
  if (b === a) return l("Tia ló song song", "Parallel outgoing rays");
  if (layer === 2)
    return Math.abs(m.opt.m!) > 1
      ? l("Ảnh lớn hơn vật", "Enlarged image")
      : Math.abs(m.opt.m!) === 1
        ? l("Ảnh bằng vật", "Same size")
        : l("Ảnh nhỏ hơn vật", "Smaller image");
  if (layer === 1)
    return b < a
      ? l("Vật trong tiêu cự", "Inside the focal length")
      : l("Vật ngoài tiêu cự", "Beyond the focus");
  return b < a
    ? l("Nét đứt là đường kéo dài", "Dashes extend rays back")
    : l("Hai tia gặp nhau ở ảnh", "Rays meet at the image");
}

export function Annotations({
  m,
  layer,
  focus,
  flat,
  matrix,
  l,
  intro,
  split = false,
  comparison,
}: {
  m: Frame;
  layer: number;
  focus: Key | null;
  flat: boolean;
  matrix: number[] | null;
  l: Translate;
  intro: boolean;
  split?: boolean;
  comparison?: number[] | null;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [[W, H], resize] = useState([340, 240]);
  useLayoutEffect(() => {
    const o = new ResizeObserver(([e]) => {
      // Hidden route transitions and fullscreen changes can temporarily report a zero box.
      const { width, height } = e.contentRect;
      if (width > 40 && height > 40) resize([width, height]);
    });
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);
  const scale = Math.min(W / 11.3, H / 7.04);
  function screen([x, y]: Point): Point {
    if (flat || !matrix) return [W / 2 + x * scale, H / 2 - y * scale];
    const z = matrix[3] * x + matrix[7] * y + matrix[15];
    return [
      ((1 + (matrix[0] * x + matrix[4] * y + matrix[12]) / z) * W) / 2,
      ((1 - (matrix[1] * x + matrix[5] * y + matrix[13]) / z) * H) / 2,
    ];
  }
  const marks: ReactNode[] = [],
    tags: Label[] = [],
    reserved: Box[] = [];
  const font = W < 460 ? 12 : 14;
  const { id, a, b, g, ball, pend, center: o, glass, shapes } = m;
  const [x, y] = o;
  const message = cue(m, layer, l);
  const energy = id === 1 && layer === 2;
  const strip = Math.min(W - 18, Math.ceil(message.length * font * 0.61) + 24);
  reserved.push({ x: 8, y: 6, w: strip, h: energy ? 34 : 26 });
  function protect(p: Point, r: number) {
    const [x, y] = screen(p);
    reserved.push({ x: x - r, y: y - r, w: r * 2, h: r * 2 });
  }
  function tag(k: Key, p: Point, text: string, dx = 0, dy = -1) {
    const at = screen(p);
    if (at[0] < -12 || at[0] > W + 12 || at[1] < -12 || at[1] > H + 12) return;
    tags.push({ p: at, text, key: k, dx, dy });
  }
  function stroke(
    ps: Point[],
    color: string,
    width = 1.7,
    dash = "",
    k?: Key,
    opacity = 1,
  ) {
    marks.push(
      <polyline
        key={marks.length}
        points={ps.map((p) => screen(p).join(",")).join(" ")}
        stroke={color}
        fill="none"
        opacity={opacity}
        strokeWidth={k === focus ? width + 2 : width}
        strokeDasharray={dash}
        strokeLinecap="round"
        strokeLinejoin="round"
      />,
    );
  }
  function dot(p: Point, color: string, r = 3) {
    const [x, y] = screen(p);
    marks.push(<circle key={marks.length} cx={x} cy={y} r={r} fill={color} />);
  }
  function arrow(
    k: Key,
    dx: number,
    dy: number,
    value: string,
    sx = 0,
    sy = -1,
  ) {
    const end: Point = [x + dx, y + dy];
    const [u, v] = screen(end),
      [X, Y] = screen(o),
      z = Math.atan2(v - Y, u - X);
    if (Math.hypot(u - X, v - Y) > 2) {
      stroke([o, end], c[k], 2.7, "", id === 0 && focus === "P" ? "P" : k);
      protect(end, 6);
      protect([x + dx * 0.5, y + dy * 0.5], 4);
      const r = Math.min(10, Math.hypot(u - X, v - Y) * 0.55);
      marks.push(
        <path
          key={marks.length}
          d={`M${u} ${v}l${-r * Math.cos(z - 0.46)} ${-r * Math.sin(z - 0.46)}L${u - r * Math.cos(z + 0.46)} ${v - r * Math.sin(z + 0.46)}Z`}
          fill={c[k]}
        />,
      );
    }
    tag(k, end, value, sx, sy);
  }
  function measure(
    k: Key,
    start: Point,
    end: Point,
    text: string,
    dx = 0,
    dy = 1,
  ) {
    stroke([start, end], c[k], 1.6, "", k);
    for (const p of [start, end]) dot(p, c[k], 3);
    tag(k, [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2], text, dx, dy);
  }
  function arc(
    k: Key,
    at: Point,
    r: number,
    from: number,
    angle: number,
    text: string,
  ) {
    const points: Point[] = Array.from({ length: 25 }, (_, j) => [
      at[0] + r * Math.cos(from + (angle * j) / 24),
      at[1] + r * Math.sin(from + (angle * j) / 24),
    ]);
    stroke(points, c[k], 2, "", k);
    tag(k, points[12], text, angle < 0 ? -1 : 1, -0.25);
  }
  if (id !== 2) protect(o, Math.max(10, scale * 0.32));
  if (focus === "m") tag("m", o, id === 0 ? "m 0.6 kg" : "m 1 kg", -1, -0.35);
  if (focus === "E") tag("E", o, "E " + n(pend.K + pend.U) + " J", 0, -1.9);
  if (id === 0) {
    // Use one velocity scale through the whole flight, including a drop from height.
    const speedScale = Math.sqrt(a * a + 2 * g * m.y0);
    const path = shapes[0].p,
      start = path[0],
      end = path[80],
      apex: Point = [
        -3.5 + (ball.vx * ball.apex) / (2 * m.gridStep),
        -2 + ball.H / (2 * m.gridStep),
      ],
      origin: Point = [-3.5, -2];
    if (m.reveal) {
      // Same coordinate conversion as the 3D object. One unit on either axis is 2 grid steps.
      for (const [p, label, color] of [
        [[4.65, -2], "x (m)", c.x],
        [[-3.5, 2.03], "y (m)", c.y],
      ] as [Point, string, string][]) {
        stroke([origin, p], color, 1.2, "", undefined, 0.85);
        const [ax, ay] = screen(p),
          [ox, oy] = screen(origin);
        const phi = Math.atan2(ay - oy, ax - ox);
        marks.push(
          <path
            key={marks.length}
            d={`M${ax} ${ay}l${-8 * Math.cos(phi - 0.45)} ${-8 * Math.sin(phi - 0.45)}L${ax - 8 * Math.cos(phi + 0.45)} ${ay - 8 * Math.sin(phi + 0.45)}Z`}
            fill={color}
          />,
        );
        const pos = { x: ax - 18, y: ay + 6, w: 38, h: 15 };
        if (
          pos.x > 0 &&
          pos.x + 38 < W &&
          pos.y + 15 < H &&
          !reserved.some((o) => intersects(pos, o))
        ) {
          reserved.push(pos);
          marks.push(
            <text
              key={marks.length}
              x={ax}
              y={ay + 18}
              textAnchor="middle"
              fontSize={12}
              fill={color}
              stroke="#061023"
              strokeWidth="3"
              paintOrder="stroke"
            >
              {label}
            </text>,
          );
        }
      }
      for (let j = 1; j <= 7; j++) {
        stroke(
          [
            [j - 3.5, -2.06],
            [j - 3.5, -1.94],
          ],
          c.x,
          1.6,
        );
        if (j <= 3)
          stroke(
            [
              [-3.56, j - 2],
              [-3.44, j - 2],
            ],
            c.y,
            1.6,
          );
      }
      if (comparison && m.fixedScale) {
        const [v, z, g0, h0] = comparison,
          total = shot(v, z, g0, 0, h0).T;
        stroke(
          path.map((_, j) => {
            const pt = shot(v, z, g0, (total * j) / 80, h0);
            return [-3.5 + pt.x / m.fixedScale, -2 + pt.y / m.fixedScale];
          }),
          "#d2e5f8",
          2,
          "3 6",
          undefined,
          0.54,
        );
      }
      if (split) {
        stroke([[x, -2], o, [-3.5, y]], "#b9dfef", 1.3, "4 4");
        for (let j = 0; j < 81; j += 10) {
          dot(path[j], c.R, 2.5);
          dot([path[j][0], -2], c.x, 2.2);
          dot([-3.5, path[j][1]], c.y, 2.2);
        }
        dot([x, -2], c.x, 6);
        dot([-3.5, y], c.y, 6);
        tag("x", [x, -2], "x " + n(ball.x) + " m", x > 2 ? -1 : 1, 0.86);
        tag("y", [-3.5, y], "y " + n(ball.y) + " m", 1, -0.7);
      }

      stroke(path, c.R, 1.8, "5 6", "H", 0.8);
      stroke(
        [...path.slice(0, Math.floor(m.fraction * 80) + 1), o],
        c.R,
        2.4,
        "",
        "t",
      );
    }
    if (!m.reveal) {
      tag("v₀", start, l("Bóng", "Ball"), -1, -1);
      const tip: Point = [
        start[0] + 2 * Math.cos(b * rad),
        start[1] + 2 * Math.sin(b * rad),
      ];
      stroke([start, tip], c.v, 3);
      for (const dir of [-1, 1])
        stroke(
          [
            tip,
            [
              tip[0] - 0.32 * Math.cos(b * rad + 0.55 * dir),
              tip[1] - 0.32 * Math.sin(b * rad + 0.55 * dir),
            ],
          ],
          c.v,
          3,
        );
      tag("θ", tip, l("Hướng ném", "Launch direction"), 1, -0.5);
    } else {
      if (layer === 0 || focus === "θ" || focus === "H") {
        if (layer === 0 || focus === "H") {
          dot(apex, c.H, 4);
          tag(
            "H",
            apex,
            (intro ? l("Đỉnh", "Top") : "H") + " · " + n(ball.H) + " m",
          );
        }
        stroke([start, [start[0] + 1.5, start[1]]], "#aecbe1", 1, "3 3");
        stroke(
          [
            start,
            [
              start[0] + 1.7 * Math.cos(b * rad),
              start[1] + 1.7 * Math.sin(b * rad),
            ],
          ],
          c["θ"],
          1.7,
          "",
          "θ",
        );
        arc("θ", start, 0.92, 0, b * rad, "θ " + b + "°");
        if (layer === 0) {
          tag(
            m.t === 0 ? "v₀" : "v",
            o,
            (m.t === 0 ? "v₀ " : "v ") +
              n(Math.hypot(ball.vx, ball.vy)) +
              " m/s",
            x > 1 ? -1 : 1,
            -1,
          );
          if (!intro || focus === "T")
            measure(
              "T",
              [start[0], -2.42],
              [end[0], -2.42],
              "T " + n(ball.T) + " s",
              0,
              0.67,
            );
        }
      }
      if (layer === 1 && ball.vy !== 0 && ball.vx !== 0) {
        const dx = (ball.vx / speedScale) * 1.38,
          dy = (ball.vy / speedScale) * 1.38;
        stroke(
          [
            [x + dx, y],
            [x + dx, y + dy],
            [x, y + dy],
          ],
          "#c3dbea",
          1.4,
          "3 3",
        );
        stroke([o, [x + dx, y + dy]], c.v, 2.5, "", m.t === 0 ? "v₀" : "v");
      }
      if (layer === 1 || focus === "vₓ") {
        arrow(
          "vₓ",
          (ball.vx / speedScale) * 1.38,
          0,
          "vₓ " + n(ball.vx) + " m/s",
          x > 1 ? -1 : 1,
          ball.vy > 0 ? 1 : -1,
        );
        if (layer === 1)
          arrow(
            "vᵧ",
            0,
            (ball.vy / speedScale) * 1.38,
            "vᵧ " + n(ball.vy) + " m/s",
            x > 1 ? -1 : 1,
            0,
          );
      }
      if (focus === "vᵧ₀")
        tag("vᵧ₀", start, "vᵧ₀ " + n(ball.u) + " m/s", 1, -2);
      if (focus === "y₀" || (m.y0 > 0 && layer === 0))
        measure("y₀", origin, start, "y₀ " + n(m.y0) + " m", 1, -0.3);
      if (layer === 2 || focus === "R" || focus === "x" || focus === "y") {
        stroke([origin, end], "#a1d5f4", 1, "4 4", "R");
        measure("x", origin, [x, -2], "x " + n(ball.x) + " m", 0, 0.82);
        measure("y", [x, -2], o, "y " + n(ball.y) + " m", x > 1 ? -1 : 1, 0);
        tag("R", end, "R " + n(ball.R) + " m", -1, -1);
        stroke([apex, [apex[0], -2]], c.H, 1, "4 4", "H");
        tag("H", apex, "H " + n(ball.H) + " m");
      }
      if (layer === 3 || focus === "g" || focus === "aᵧ") {
        arrow(
          focus === "aᵧ" ? "aᵧ" : "g",
          0,
          -1.1,
          (focus === "aᵧ" ? "aᵧ −" : "g ") + g + " m/s²",
          x > 1 ? -1 : 1,
          0,
        );
        if (layer === 3) tag("P", o, "P " + n(0.6 * g) + " N", 0, -1);
      }
      if (focus === "T" && layer !== 0)
        measure(
          "T",
          [start[0], -2.42],
          [end[0], -2.42],
          "T " + n(ball.T) + " s",
          0,
          0.67,
        );
      if (focus === "vᵧ" && layer !== 1)
        arrow(
          "vᵧ",
          0,
          (ball.vy / speedScale) * 1.38,
          "vᵧ " + n(ball.vy) + " m/s",
          1,
          0,
        );
      if (focus === "t") tag("t", o, "t " + n(m.t) + " s", -1, -1);
      if (focus === "v₀" && (m.t > 0 || layer !== 0))
        tag("v₀", start, "v₀ " + a + " m/s", 0, 1);
    }
  } else if (id === 1) {
    const pivot: Point = [0, 2],
      s = Math.sin(m.q),
      cos = Math.cos(m.q);
    if (m.reveal) stroke(shapes[0].p, "#c7e7ff", 1.4, "4 5", "T₀", 0.78);
    stroke([pivot, [0, 2 - m.length]], "#add4f1", 1, "4 4");
    if (layer === 0 || focus === "L") {
      measure("L", pivot, o, "L " + n(a) + " m", x >= 0 ? -1 : 1, 0.16);
    }
    if (layer === 0 || focus === "θ") {
      arc("θ", pivot, 0.85, -Math.PI / 2, m.q, "θ " + m.angle.toFixed(1) + "°");
    }
    if (m.reveal && (layer === 0 || layer === 2 || focus === "v")) {
      const peak = Math.sqrt(2 * g * a * (1 - Math.cos(b * rad)));
      arrow(
        "v",
        (1.55 * pend.velocity[0]) / peak,
        (1.55 * pend.velocity[1]) / peak,
        "v " + n(Math.abs(pend.v)) + " m/s",
        0,
        1,
      );
    }
    if (layer === 1) {
      const unit = 1.18 / g;
      arrow("P", 0, -unit * g, "P " + g + " N", x >= 0 ? 1 : -1, 0.35);
      arrow(
        "S",
        -unit * s * pend.tension,
        unit * cos * pend.tension,
        "S " + n(pend.tension) + " N",
        0,
        -0.85,
      );
      arrow(
        "Fₜ",
        unit * cos * pend.tangent,
        unit * s * pend.tangent,
        "Fₜ " + n(pend.tangent) + " N",
        x >= 0 ? -1 : 1,
        -0.4,
      );
    }
    if (layer === 2) {
      tag("K", o, "K " + n(pend.K) + " J", x > 0 ? -1 : 1, -0.85);
      measure(
        "U",
        o,
        [x, 2 - m.length],
        "U " + n(pend.U) + " J",
        x > 0 ? 1 : -1,
        0,
      );
    }
    if (layer === 3) {
      const [ax, ay] = pend.acceleration;
      arrow(
        "a",
        (ax / g) * 1.23,
        (ay / g) * 1.23,
        "a " + n(Math.hypot(ax, ay)) + " m/s²",
        0,
        -1,
      );
    }
    if (layer === 3 || focus === "g")
      arrow("g", 0, -1.12, "g " + g + " m/s²", 1, 0.45);
    if (focus === "T₀" || focus === "T")
      tag(
        focus,
        pivot,
        "T₀ " + n(2 * Math.PI * Math.sqrt(a / g)) + " s",
        0,
        -0.75,
      );
  } else {
    const { x: X, h, f, imageX: I, imageH: J } = glass;
    protect([X, h / 2], 10);
    if (I !== null && J !== null) protect([I, J / 2], 10);
    stroke(
      [
        [-5, 0],
        [5, 0],
      ],
      "#ccdeed",
      1.2,
      "5 3",
    );
    if (layer === 0 && !intro)
      tag("axis", [4.65, 0], l("Trục chính", "Axis"), -0.8, -0.65);
    for (const side of [-1, 1]) {
      dot([f * side, 0], c.f, focus === "f" ? 6 : 3.6);
      if ((layer === 0 && !intro) || (focus === "f" && layer !== 1))
        tag("f", [f * side, 0], side === 1 ? "F′" : "F", 0, 0.7);
    }
    for (const ray of shapes.filter(
      (e) => e.c === "#ffba59" || e.c === "#62aaff",
    )) {
      if (!m.reveal) continue;
      if (ray.dashed) {
        if (!m.construct || m.t >= 3)
          stroke(ray.p, ray.c, 1.5, "5 5", undefined, 0.9);
        continue;
      }
      const start = ray.p[0],
        end = ray.p.at(-1)!,
        mid: Point = ray.p.length === 2 ? [0, 0] : ray.p[1];
      const progress = Math.min(
        1,
        Math.max(0, (m.t - (ray.c === "#ffba59" ? 0 : 1.5)) / 1.5),
      );
      const [u, v] = progress <= 0.5 ? [start, mid] : [mid, end];
      const r = progress <= 0.5 ? 2 * progress : 2 * progress - 1;
      const tip: Point = [u[0] + (v[0] - u[0]) * r, u[1] + (v[1] - u[1]) * r];
      const pts =
        m.construct && progress < 1
          ? progress <= 0.5
            ? [start, tip]
            : [start, mid, tip]
          : ray.p;
      stroke(pts, ray.c, 2, "", undefined, layer === 1 ? 0.46 : 0.96);
      if (progress > 0 && progress < 1) dot(tip, "white", 4);
    }
    if (layer === 1) {
      measure("d", [X, -0.5], [0, -0.5], "d " + m.b + " cm", -1, 0.6);
      measure("f", [0, 0.58], [f, 0.58], "f " + a + " cm", 0.7, -0.85);
      if (I !== null)
        measure(
          "d′",
          [0, -1.88],
          [I, -1.88],
          "d′ " + n(m.opt.i!) + " cm",
          0,
          0.74,
        );
      else tag("d′", [3, 0], l("Vô cực", "Infinity"));
    } else {
      tag("d", [X, h], l("Vật", "Object"), 0.7, -0.9);
      if (m.showImage && I !== null && J !== null) {
        tag(
          "d′",
          [I, J],
          m.opt.i! > 0
            ? l("Ảnh thật", "Real image")
            : l("Ảnh ảo", "Virtual image"),
          0,
          J > 0 ? -1 : 1,
        );
        if (layer === 2 || intro)
          tag("M", [I, J / 2], "M " + n(m.opt.m!) + "×", I > 0 ? -1 : 1, 0.4);
      } else if (m.showImage) tag("d′", [3, 0], l("Vô cực", "Infinity"));
    }
  }
  return (
    <svg
      ref={ref}
      className="annotations"
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
    >
      {flat && (
        <g transform={`translate(${W / 2} ${H / 2}) scale(${scale} ${-scale})`}>
          <Flat m={m} />
        </g>
      )}
      {marks}
      <g className="cue">
        <rect
          x={8}
          y={6}
          width={strip}
          height={energy ? 34 : 26}
          rx={7}
          fill="#031124"
          opacity=".94"
        />
        <text x={17} y={24} fontSize={font} fontWeight="600" fill="#e9f4ff">
          {message}
        </text>
        {energy && (
          <>
            <rect
              x={14}
              y={30}
              width={strip - 12}
              height={5}
              rx={2}
              fill={c.U}
            />
            <rect
              x={14}
              y={30}
              width={((strip - 12) * pend.K) / (pend.K + pend.U)}
              height={5}
              rx={2}
              fill={c.K}
            />
          </>
        )}
      </g>
      {tags
        .sort((a, b) => Number(b.key === focus) - Number(a.key === focus))
        .map((tag, j) => {
          const box = place(tag, W, H, reserved, font);
          if (!box) return null;
          const { x, y, w, h } = box,
            active = focus === tag.key,
            color = c[tag.key];
          return (
            <g
              key={j}
              data-symbol={tag.key}
              className={active ? "illuminated" : ""}
            >
              <path
                d={`M${tag.p.join(" ")}L${x + w / 2} ${y + h / 2}`}
                stroke={color}
                strokeWidth={active ? 2 : 1}
                opacity=".82"
              />
              {active && (
                <circle
                  cx={tag.p[0]}
                  cy={tag.p[1]}
                  r={12}
                  stroke={color}
                  strokeWidth={2}
                  fill="none"
                />
              )}
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx="6"
                fill={active ? color : "#07152b"}
                stroke={color}
                strokeOpacity={active ? 1 : 0.54}
              />
              <text
                x={x + w / 2}
                y={y + h / 2 + 0.5}
                fill={active ? "#07152b" : color}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={font}
                fontFamily="monospace"
                fontWeight="600"
              >
                {local(tag.text)}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
