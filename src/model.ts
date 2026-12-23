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
  "vᵧ₀": "#ffba59",
  "y₀": "#43e2c5",
  aᵧ: "#ff8796",
  vₓ: "#70bdff",
  vᵧ: "#ffba59",
  g: "#ff8796",
  t: "#b7cbff",
  x: "#70bdff",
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
  a: "#ff8796",
  f: "#ffce70",
  d: "#49eece",
  "d′": "#ff9ac7",
  M: "#ff9ac7",
};
export type SymbolKey = keyof typeof colors;
export type Translate = (vi: string, en: string) => string;
export function local(value: string | number) {
  return typeof document !== "undefined" &&
    document.documentElement.lang === "vi"
    ? String(value).replace(/(\d)\.(?=\d)/g, "$1,")
    : String(value);
}
export function n(x: number) {
  return local(format(x));
}
function format(x: number) {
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
  y0 = 0,
  fixedScale = 0,
  reveal = true,
  construct = false,
) {
  const { shapes, lensRadius, gridStep } = diagram(
    id,
    a,
    b,
    g,
    t,
    q,
    y0,
    fixedScale,
  );
  const ball = shot(a, b, g, t, y0),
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
    duration === 0
      ? 0
      : id === 1 && t > duration
        ? (t / duration) % 1
        : Math.min(1, t / duration);
  return {
    id,
    y0,
    fixedScale,
    reveal,
    construct,
    showImage: reveal && (!construct || t >= 3),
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
    "Quả bóng đi đâu sau khi rời tay?",
    "Where will the ball go after release?",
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
