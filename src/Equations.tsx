import { memo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { lens } from "./physics";

// Typeset only when parameters change. Playback updates the numeric readouts separately.
export const Equations = memo(function Equations({
  id,
  a,
  b,
  g,
}: {
  id: number;
  a: number;
  b: number;
  g: number;
}) {
  const { i } = lens(a, b);
  const math = String.raw;
  const formulas = [
    [
      math`x=v_0 t\cos\alpha=${a}t\cos ${b}^{\circ}`,
      math`y=v_0t\sin\alpha-gt^2/2`,
      math`y=${a}t\sin ${b}^{\circ}-${g}t^2/2`,
      math`v_x=v_0\cos\alpha,\quad v_y=v_0\sin\alpha-gt`,
      math`T=2v_0\sin\alpha/g`,
      math`H=gT^2/8,\quad R=v_x T`,
    ],
    [
      math`\ddot\theta=-(g/L)\sin\theta`,
      math`T_0=2\pi\sqrt{L/g}=2\pi\sqrt{${a}/${g}}`,
      math`K=mL^2\omega^2/2`,
      math`U=mgL(1-\cos\theta)`,
    ],
    [
      math`1/f=1/d+1/d'`,
      math`1/d'=1/${a}-1/${b}`,
      ...(i === null
        ? [math`1/d'=0`]
        : [
            math`d'=\frac{${a}\times${b}}{${b}-${a}}\,\mathrm{cm}`,
            math`M=-d'/d=-\frac{${a}}{${b}-${a}}`,
          ]),
    ],
  ][id];
  return (
    <div className="equations">
      {formulas.map((f) => (
        <div
          className="formula"
          key={f}
          dangerouslySetInnerHTML={{ __html: katex.renderToString(f) }}
        />
      ))}
    </div>
  );
});
