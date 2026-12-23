import {
  useState,
  useLayoutEffect,
  useMemo,
  useRef,
  type PointerEvent,
} from "react";
import { ChartSpline, ChevronDown } from "lucide-react";
import { colors, n, type Translate, type Frame } from "./model";
import { plotSamples, type Curve } from "./plot";

type Plot = { name: string; unit: string; keys: Curve[] };
const options = (l: Translate): Plot[][] => [
  [
    { name: l("Độ cao", "Height"), unit: "m", keys: ["y"] },
    { name: l("Vận tốc", "Velocity"), unit: "m/s", keys: ["vₓ", "vᵧ"] },
  ],
  [
    { name: l("Năng lượng", "Energy"), unit: "J", keys: ["K", "U"] },
    { name: l("Góc lệch", "Angle"), unit: "°", keys: ["θ"] },
  ],
  [
    { name: l("Độ phóng đại", "Magnification"), unit: "×", keys: ["M"] },
    { name: l("Khoảng ảnh", "Image distance"), unit: "cm", keys: ["d′"] },
  ],
];
function tick(x: number) {
  if (Math.abs(x) < 1e-9) return "0";
  return Number(x.toPrecision(3)).toString();
}
export function Graph({
  m,
  l,
  onSeek,
  onDistance,
}: {
  m: Frame;
  l: Translate;
  onSeek: (t: number) => void;
  onDistance?: (d: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [preference, setOpen] = useState<boolean | null>(null);
  const [wide, setWide] = useState(
    () => matchMedia("(min-width: 768px)").matches,
  );
  useLayoutEffect(() => {
    const query = matchMedia("(min-width: 768px)");
    function update() {
      setWide(query.matches);
    }
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const open = preference ?? wide;
  const { id, a, b, g, ball, pend, opt } = m;
  const charts = options(l)[id],
    chart = charts[index];
  const live: Record<Curve, number | null> = {
    y: ball.y,
    vₓ: ball.vx,
    vᵧ: ball.vy,
    K: pend.K,
    U: pend.U,
    θ: m.angle,
    M: opt.m,
    "d′": opt.i,
  };
  const [size, setSize] = useState([420, 132]);
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    if (!open || !ref.current) return;
    const obs = new ResizeObserver(([{ contentRect: r }]) => {
      if (r.width > 100 && r.height > 70) setSize([r.width, r.height]);
    });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [open]);
  const [width, height] = size;
  const left = width < 420 ? 66 : 72,
    right = width - 20,
    top = 14,
    bottom = height - 28;
  const angle = id === 2 ? 0 : b;
  const sample = useMemo(() => plotSamples(id, a, angle, g), [id, a, angle, g]);
  const { extent, from } = sample;
  const axis = id === 2 ? "d (cm)" : "t (s)";
  const current = id === 2 ? b : m.fraction * extent;
  const { min, max, paths } = useMemo(() => {
    const values = sample.data
      .filter((p) => id !== 2 || Number.isInteger(p.at))
      .flatMap((p) => chart.keys.map((k) => p[k] ?? 0));
    const low = Math.min(0, ...values),
      max = Math.max(0, ...values);
    // At shallow launch angles vₓ can exceed |vᵧ| by an order of magnitude.
    // Reserve at least a quarter of the plot for negative values in that case.
    const min = low < 0 ? Math.min(low, -max / 3) : low;
    const paths = chart.keys.map((k) => {
      let pen = false;
      return sample.data
        .map((p) => {
          const v = p[k];
          if (v === null || v === undefined) {
            pen = false;
            return "";
          }
          const cmd = pen ? "L" : "M";
          pen = true;
          const x = left + ((p.at - from) * (right - left)) / (extent - from),
            y = top + ((max - v) * (bottom - top)) / (max - min);
          return cmd + x.toFixed(2) + " " + y.toFixed(2);
        })
        .join("");
    });
    return { min, max, paths };
  }, [sample, index, left, right, bottom, from, extent, id]);
  const x = (v: number) =>
    left + ((v - from) / (extent - from)) * (right - left);
  const y = (v: number) => top + ((max - v) / (max - min)) * (bottom - top);
  const editable = id !== 2 || !!onDistance;
  const step = id === 2 ? 1 : extent / 32;
  function change(pos: number) {
    pos = Math.max(from, Math.min(extent, pos));
    if (id === 2) onDistance?.(Math.round(pos));
    else onSeek(pos);
  }
  function drag(e: PointerEvent<SVGSVGElement>) {
    if (!editable || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    change(
      from +
        ((e.clientX - e.currentTarget.getBoundingClientRect().left - left) /
          (right - left)) *
          (extent - from),
    );
  }
  const summary = chart.keys
    .map(
      (k) =>
        k +
        " " +
        (live[k] === null
          ? l("vô cực", "infinity")
          : n(live[k]!) + " " + chart.unit),
    )
    .join(", ");
  const title = l("Đồ thị", "Graph");
  const atLabel = id === 2 ? "d = " + b + " cm" : "t = " + n(current) + " s";
  const xTicks =
    id === 2
      ? [2, 15, 30, 45, 60]
      : [0, extent / 4, extent / 2, (extent * 3) / 4, extent];
  return (
    <section className="plot">
      <div className="plot-bar">
        <button
          className="plot-toggle"
          aria-expanded={open}
          aria-controls="live-chart"
          onClick={() => setOpen(!open)}
        >
          <ChartSpline />
          {title}
          <ChevronDown />
        </button>
        <div className="graph-picks">
          {charts.map(({ name }, j) => (
            <button
              key={j}
              aria-pressed={j === index}
              onClick={() => {
                setIndex(j);
                setOpen(true);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div id="live-chart" hidden={!open}>
        {open && (
          <>
            <div className="legend">
              {chart.keys.map((k) => (
                <span key={k} style={{ color: colors[k] }}>
                  <i />
                  {k} {live[k] === null ? "—" : n(live[k]!) + " " + chart.unit}
                </span>
              ))}
              <span>{atLabel}</span>
            </div>
            <svg
              className={"curve" + (editable ? " interactive" : "")}
              ref={ref}
              viewBox={`0 0 ${width} ${height}`}
              role={editable ? "slider" : "img"}
              tabIndex={editable ? 0 : undefined}
              aria-label={
                chart.name +
                " · " +
                axis +
                (editable ? "" : " · " + atLabel + " · " + summary)
              }
              aria-valuetext={editable ? atLabel + " · " + summary : undefined}
              aria-valuemin={editable ? from : undefined}
              aria-valuemax={editable ? extent : undefined}
              aria-valuenow={editable ? current : undefined}
              onPointerDown={(e) => {
                if (editable && e.button === 0) {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  drag(e);
                }
              }}
              onPointerMove={drag}
              onKeyDown={(e) => {
                if (!editable) return;
                const v: Record<string, number> = {
                  ArrowLeft: current - step,
                  ArrowRight: current + step,
                  ArrowUp: current + step,
                  ArrowDown: current - step,
                  Home: from,
                  End: extent,
                };
                if (Object.hasOwn(v, e.key)) {
                  e.preventDefault();
                  change(v[e.key]);
                }
              }}
            >
              <defs>
                <clipPath id="plotarea">
                  <rect
                    x={left}
                    y={top}
                    width={right - left}
                    height={bottom - top}
                  />
                </clipPath>
              </defs>
              {[max, min < 0 && max > 0 ? 0 : (max + min) / 2, min].map(
                (v, i) => (
                  <g key={i}>
                    <path
                      d={`M${left} ${y(v)}H${right}`}
                      stroke={v === 0 ? "#486489" : "#253952"}
                    />
                    <text x={left - 9} y={y(v) + 4} textAnchor="end">
                      {tick(v)}
                    </text>
                  </g>
                ),
              )}
              {xTicks.map((v, i) => (
                <g key={i}>
                  <path
                    d={`M${x(v)} ${top}V${bottom}`}
                    stroke="#263c56"
                    strokeDasharray="3 4"
                  />
                  <text
                    x={x(v) + (i === 4 ? 12 : 0)}
                    y={bottom + 19}
                    textAnchor={i === 4 ? "end" : "middle"}
                  >
                    {i === 2 ? axis : tick(v)}
                  </text>
                </g>
              ))}
              {id === 2 && (
                <g>
                  <path
                    d={`M${x(a)} ${top}V${bottom}`}
                    stroke={colors.f}
                    strokeDasharray="4 4"
                  />
                  <text x={x(a) + 5} y={top + 9} fill={colors.f}>
                    f
                  </text>
                </g>
              )}
              <g clipPath="url(#plotarea)">
                {paths.map((d, j) => (
                  <path
                    key={j}
                    d={d}
                    fill="none"
                    stroke={colors[chart.keys[j]]}
                    strokeWidth="2.3"
                    strokeLinejoin="round"
                  />
                ))}
              </g>
              <path
                className="cursor-line"
                d={`M${x(current)} ${top}V${bottom}`}
                stroke="#d0e7fa"
                strokeWidth="1.5"
              />
              {chart.keys.map(
                (k) =>
                  live[k] !== null && (
                    <circle
                      key={k}
                      data-curve={k}
                      cx={x(current)}
                      cy={y(live[k]!)}
                      r="5"
                      fill={colors[k]}
                      stroke="#071627"
                      strokeWidth="2"
                    />
                  ),
              )}
            </svg>
            <div className="graph-tip">
              {id === 2
                ? l("Đường đứt chỉ tiêu cự. ", "Dashes mark the focus. ") +
                  (editable
                    ? l("Kéo để dịch vật.", "Drag to move the object.")
                    : l("Đổi d ở bước Quan sát.", "Change d in Observe."))
                : (id === 1
                    ? l("Thời gian trong một chu kỳ. ", "Time within a cycle. ")
                    : "") +
                  l("Kéo trên đồ thị để tua.", "Drag the graph to seek.")}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
