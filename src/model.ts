import {
  diagram,
  shot,
  lens,
  lensLayout,
  period,
  pendulumForces,
  rad,
  type Point,
} from "./physics";

export const colors = {
  "v₀": "#ffba59",
  α: "#ffda83",
  vₓ: "#49eece",
  vᵧ: "#ffba59",
  g: "#ff8796",
  t: "#b7cbff",
  x: "#49eece",
  y: "#ffba59",
  H: "#ffda83",
  R: "#49eece",
  T: "#ceb0ff",
  θ: "#ffda83",
  L: "#49eece",
  v: "#ffcb64",
  P: "#ff8796",
  S: "#50e6ff",
  Fₜ: "#d5a3ff",
  K: "#ffba59",
  E: "#cbb0ff",
  m: "#ffd998",
  axis: "#ccdeed",
  U: "#56ceff",
  "T₀": "#d5a3ff",
  a: "#9eb8ff",
  f: "#ffce70",
  d: "#49eece",
  "d′": "#ff9ac7",
  M: "#ff9ac7",
};
export type SymbolKey = keyof typeof colors;
export type Translate = (vi: string, en: string) => string;
export function n(x: number) {
  if (Math.abs(x) < 1e-8) return "0.00";
  return Math.abs(x) < 0.1
    ? x.toFixed(Math.min(8, 1 - Math.floor(Math.log10(Math.abs(x)))))
    : x.toFixed(2);
}
export function model(
  id: number,
  a: number,
  b: number,
  g: number,
  t: number,
  q: number,
  w: number,
) {
  const { shapes, lensRadius, gridStep } = diagram(id, a, b, g, t, q);
  const ball = shot(a, b, g, t),
    pend = pendulumForces(a, g, q, w),
    opt = lens(a, b);
  const length = 1.6 + a * 0.8;
  const center: Point =
    id === 0
      ? shapes[3].p[0]
      : id === 1
        ? [length * Math.sin(q), 2 - length * Math.cos(q)]
        : [0, 0];
  const duration = [ball.T, period(a, g, b), 3][id];
  const fraction =
    id === 1 && t > duration ? (t / duration) % 1 : Math.min(1, t / duration);
  return {
    id,
    a,
    b,
    g,
    t,
    q,
    w,
    angle: q / rad,
    shapes,
    center,
    lensRadius,
    gridStep,
    ball,
    pend,
    opt,
    glass: lensLayout(a, b),
    duration,
    fraction,
    length,
  };
}
export type Frame = ReturnType<typeof model>;
export const layers = (id: number, l: Translate) =>
  [
    [
      l("Quỹ đạo", "Path"),
      l("Vận tốc", "Velocity"),
      l("Độ dời", "Distance"),
      l("Lực", "Force"),
    ],
    [
      l("Dây", "Rope"),
      l("Lực", "Forces"),
      l("Năng lượng", "Energy"),
      l("Gia tốc", "Accel."),
    ],
    [l("Tia sáng", "Rays"), l("Khoảng cách", "Distances"), l("Ảnh", "Image")],
  ][id];
export const questions = (l: Translate) => [
  l(
    "Vì sao bóng rổ bay theo đường cong?",
    "Why does a basketball travel in a curve?",
  ),
  l(
    "Vì sao xích đu có dây dài hơn lại đung đưa chậm hơn?",
    "Why does a swing with a longer rope move more slowly?",
  ),
  l(
    "Vì sao kính lúp có thể làm vật trông lớn hơn?",
    "Why can a magnifying glass make things bigger?",
  ),
];
