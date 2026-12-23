import { lens, motion, pendulumForces, period, rad, shot } from "./physics";

export type Curve =
  "x" | "aᵧ" | "y" | "vₓ" | "vᵧ" | "K" | "U" | "θ" | "M" | "d′";
type Sample = { at: number } & Partial<Record<Curve, number | null>>;

// Static curves share the scene's physics. Only the cursor changes during playback.
export function plotSamples(
  id: number,
  a: number,
  b: number,
  g: number,
  y0 = 0,
) {
  const extent =
    id === 0 ? shot(a, b, g, 0, y0).T : id === 1 ? period(a, g, b) : 60;
  const from = id === 2 ? 2 : 0;
  const steps = id === 2 ? (extent - from) * 4 : 128;
  const data = Array.from({ length: steps + 1 }, (_, j): Sample => {
    const at = from + ((extent - from) * j) / steps;
    if (id === 0) {
      const { x, y, vx, vy } = shot(a, b, g, at, y0);
      return { at, x, y, aᵧ: -g, vₓ: vx, vᵧ: vy };
    }
    if (id === 1) {
      const { q, w } = motion(id, a, b, g, at);
      const { K, U } = pendulumForces(a, g, q, w);
      return { at, K, U, θ: q / rad };
    }
    const { m, i } = lens(a, at);
    return { at, M: m, "d′": i };
  });
  return { data, extent, from };
}
