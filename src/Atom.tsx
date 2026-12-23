import { useRef, useState, useEffect } from "react";
import { Rotate3D, Play, Pause } from "lucide-react";
export function useVisible() {
  const ref = useRef<HTMLDivElement>(null),
    [visible, set] = useState(false);
  useEffect(() => {
    let inside = false;
    const update = () => set(inside && !document.hidden);
    const o = new IntersectionObserver(([e]) => {
      inside = e.isIntersecting;
      update();
    });
    o.observe(ref.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      o.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return { ref, visible };
}
export default function Atom({ en }: { en: boolean }) {
  const { ref, visible } = useVisible(),
    [angle, set] = useState(0),
    [moving, setMoving] = useState(
      () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  const dragX = useRef(0);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function stop() {
      if (media.matches) setMoving(false);
    }
    media.addEventListener("change", stop);
    return () => media.removeEventListener("change", stop);
  }, []);
  return (
    <div className="atom" ref={ref}>
      <svg
        viewBox="-300 -245 600 490"
        role="img"
        aria-label={
          en ? "Illustrative atom model" : "Mô hình nguyên tử minh họa"
        }
        onPointerDown={(e) => {
          dragX.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            const delta = e.clientX - dragX.current;
            dragX.current = e.clientX;
            set((x) => x + delta * 0.8);
          }
        }}
      >
        <defs>
          {["#12c9dd", "#3474d8", "#b6eeff", "#2ffff2"].map((c, i) => (
            <radialGradient key={c} id={"a" + i} cx=".32" cy=".22" r=".8">
              <stop stopColor="white" />
              <stop offset=".24" stopColor={c} />
              <stop offset=".78" stopColor={i === 3 ? "#03ccee" : "#052450"} />
              <stop offset="1" stopColor={c} />
            </radialGradient>
          ))}
          <linearGradient id="ring">
            <stop stopColor="#acffff" />
            <stop offset=".45" stopColor="#219fd5" stopOpacity=".35" />
            <stop offset="1" stopColor="#4cfff7" />
          </linearGradient>
        </defs>
        {Array.from({ length: 190 }, (_, i) => (
          <circle
            key={i}
            cx={295 * Math.sin(i * 345)}
            cy={236 * Math.sin(i * 37)}
            r={i % 7 === 0 ? 1.5 : 0.7}
            fill="#70eeff"
            opacity={((i % 9) + 1) / 13}
          />
        ))}
        {[159, 220].map((r) => (
          <circle
            key={r}
            r={r}
            fill="none"
            stroke="#67caff"
            strokeDasharray="2 7"
            opacity=".28"
          />
        ))}
        <g transform={"rotate(" + angle + ")"}>
          <Orbits active={visible && moving} angle={angle} />
          <g className="shine">
            {Array.from({ length: 48 }, (_, i) => {
              // Orthographic projection of a spherical Fibonacci lattice rotated about Y.
              const y = 54 * (1 - (2 * (i + 0.5)) / 48),
                r = Math.sqrt(54 ** 2 - y ** 2),
                az = i * 2.4 + (angle * Math.PI) / 180;
              return { i, x: r * Math.cos(az), y, z: r * Math.sin(az) };
            })
              .sort((a, b) => a.z - b.z)
              .map(({ i, x, y, z }) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={18 + z * 0.065}
                  fill={"url(#a" + (i % 3) + ")"}
                />
              ))}
          </g>
        </g>
        {[
          [-266, -130, "e⁻"],
          [182, 143, "p⁺"],
          [-218, 167, "n⁰"],
        ].map(([x, y, label]) => (
          <text
            key={label}
            x={x}
            y={y}
            fill="#7dcce5"
            fontSize="17"
            fontFamily="monospace"
          >
            {label}
          </text>
        ))}
      </svg>
      <span>
        <button onClick={() => set((x) => x + 30)}>
          <Rotate3D size={17} />
          {en ? "Rotate atom" : "Xoay nguyên tử"}
        </button>
        <button onClick={() => setMoving(!moving)}>
          {moving ? (
            <>
              <Pause size={15} />
              {en ? "Pause" : "Tạm dừng"}
            </>
          ) : (
            <>
              <Play size={15} />
              {en ? "Animate" : "Chạy"}
            </>
          )}
        </button>
      </span>
    </div>
  );
}

function Orbits({ active, angle }: { active: boolean; angle: number }) {
  const [time, tick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => tick((t) => t + 0.012), 66);
    return () => clearInterval(timer);
  }, [active]);
  return (
    <>
      {[-18, 42, 102].map((z, i) => {
        const t = time + i * 2.19 - 0.34,
          y = 86 + 16 * Math.sin(angle * 0.02 + i),
          depth = (Math.sqrt(237 ** 2 - y ** 2) * Math.sin(t)) / 237;
        return (
          <g key={i} transform={"rotate(" + z + ")"}>
            <ellipse
              rx="237"
              ry={y + 9}
              stroke="#409aca"
              opacity=".45"
              strokeWidth=".7"
              fill="none"
            />
            <ellipse
              rx="237"
              ry={y}
              stroke="url(#ring)"
              strokeWidth="1.8"
              fill="none"
              className="shine"
            />
            <circle
              cx={237 * Math.cos(t)}
              cy={y * Math.sin(t)}
              r={9 - depth * 3}
              fill="url(#a3)"
              className="shine"
            />
            <circle
              cx={-237 * Math.cos(t)}
              cy={-y * Math.sin(t)}
              r={6 + depth * 3}
              fill="url(#a2)"
              className="shine"
            />
          </g>
        );
      })}
    </>
  );
}
