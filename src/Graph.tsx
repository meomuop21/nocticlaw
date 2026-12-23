import {
  useState,
  useLayoutEffect,
  useMemo,
  useRef,
  type PointerEvent,
} from "react";
import { ChartSpline, ChevronDown } from "lucide-react";
import { colors, local, n, type Translate, type Frame } from "./model";
import { plotSamples, type Curve } from "./plot";

type Plot = { name: string; tip?: string; unit: string; keys: Curve[] };
const options = (l: Translate): Plot[][] => [
  [
    {
      name: l("Độ cao", "Height"),
      unit: "m",
      keys: ["y"],
      tip: l(
        "Độ dốc là vᵧ. Đường cong nằm ngang ở đỉnh.",
        "Slope gives vᵧ. The curve levels off at the peak.",
      ),
    },
    {
      name: l("Độ dời ngang", "Horizontal displacement"),
      unit: "m",
      keys: ["x"],
      tip: l(
        "Đường thẳng có độ dốc vₓ. Mỗi giây đi ngang cùng một quãng.",
        "The line has slope vₓ. Equal times give equal horizontal steps.",
      ),
    },
    {
      name: l("Vận tốc ngang", "Horizontal velocity"),
      unit: "m/s",
      keys: ["vₓ"],
      tip: l(
        "Đường nằm ngang vì không có lực ngang. Độ dốc bằng 0.",
        "No horizontal force. The flat line has zero slope.",
      ),
    },
    {
      name: l("Vận tốc đứng", "Vertical velocity"),
      unit: "m/s",
      keys: ["vᵧ"],
      tip: l(
        "Độ dốc là −g. vᵧ giảm đều, bằng 0 ở đỉnh.",
        "Slope is −g. Vertical velocity decreases uniformly and is zero at the peak.",
      ),
    },
    {
      name: l("Gia tốc đứng", "Vertical acceleration"),
      unit: "m/s²",
      keys: ["aᵧ"],
      tip: l(
        "Gia tốc không đổi, kể cả ở đỉnh. Dấu âm chỉ chiều xuống.",
        "Acceleration is constant, even at the peak. Negative means down.",
      ),
    },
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
  return local(Number(x.toPrecision(3)));
}
export function Graph({
  m,
  l,
  onSeek,
  index,
  setIndex,
  showLoss,
  onDistance,
}: {
  m: Frame;
  l: Translate;
  onSeek: (t: number) => void;
  index: number;
  setIndex: (i: number) => void;
  showLoss: boolean;
  onDistance?: (d: number) => void;
}) {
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
  const { id, y0, a, b, g, ball, pend, opt } = m;
  const charts = options(l)[id],
    chart = charts[index];
  const live: Record<Curve, number | null> = {
    x: ball.x,
    aᵧ: -g,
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
  const sample = useMemo(
    () => plotSamples(id, a, angle, g, y0),
    [id, a, angle, g, y0],
  );
  const { extent, from } = sample;
  const span = extent - from || 1;
  const axis = id === 2 ? "d (cm)" : "t (s)";
  const current = id === 2 ? b : m.fraction * extent;
  const { min, max, paths } = useMemo(() => {
    const values = sample.data
      .filter((p) => id !== 2 || Number.isInteger(p.at))
      .flatMap((p) => chart.keys.map((k) => p[k] ?? 0));
    const low = Math.min(0, ...values),
      high = Math.max(0, ...values),
      max = high > 0 ? Math.max(high, -low / 3) : high;
    // At shallow launch angles vₓ can exceed |vᵧ| by an order of magnitude.
    // Reserve at least a quarter of the plot for negative values in that case.
    const min = low < 0 ? Math.min(low, -max / 3) : low === max ? -1 : low;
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
          const x = left + ((p.at - from) * (right - left)) / span,
            y = top + ((max - v) * (bottom - top)) / (max - min);
          return cmd + x.toFixed(2) + " " + y.toFixed(2);
        })
        .join("");
    });
    return { min, max, paths };
  }, [sample, index, left, right, bottom, from, extent, id]);
  const x = (v: number) => left + ((v - from) / span) * (right - left);
  const y = (v: number) => top + ((max - v) / (max - min)) * (bottom - top);
  const editable = extent > 0 && (id !== 2 || !!onDistance);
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
    <section className={"plot plot-" + id}>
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
              title={name}
              aria-label={name + " (" + charts[j].unit + ")"}
              aria-pressed={j === index}
              onClick={() => {
                setIndex(j);
                setOpen(true);
              }}
            >
              {id === 0 ? charts[j].keys[0] : name}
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
                  <i /> {id === 0 ? chart.name + " · " : ""}
                  {k} {live[k] === null ? "—" : n(live[k]!) + " " + chart.unit}
                </span>
              ))}
              <span>{atLabel}</span>
            </div>
            {extent === 0 ? (
              <p className="zero">
                {l(
                  "T = 0 s. Bóng đã ở mặt đất. Tăng góc hoặc độ cao để có khoảng bay.",
                  "T = 0 s. Already on the ground. Increase height or angle to get a flight interval.",
                )}
              </p>
            ) : (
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
                aria-valuetext={
                  editable ? atLabel + " · " + summary : undefined
                }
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
                  {showLoss && index === 3 && (
                    <g data-area="gravity">
                      <path
                        d={`M${left} ${y(ball.u)} H${x(current)} V${y(ball.vy)} Z`}
                        fill={colors.g}
                        fillOpacity=".25"
                        stroke={colors.g}
                        strokeDasharray="4 4"
                      />
                    </g>
                  )}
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
            )}
            <div className="graph-tip">
              {showLoss && index === 3 ? (
                l(
                  "Diện tích tam giác đỏ là độ hụt so với khi không có trọng lực",
                  "Red triangle area gives the drop compared with no gravity",
                ) +
                " · ½gt² = " +
                n((g * current ** 2) / 2) +
                " m"
              ) : id === 0 ? (
                chart.tip
              ) : (
                <>
                  {id === 2
                    ? l("Đường đứt chỉ tiêu cự. ", "Dashes mark the focus. ") +
                      (editable
                        ? l("Kéo để dịch vật.", "Drag to move the object.")
                        : l("Đổi d ở bước Quan sát.", "Change d in Observe."))
                    : (id === 1
                        ? l(
                            "Thời gian trong một chu kỳ. ",
                            "Time within a cycle. ",
                          )
                        : "") +
                      l("Kéo trên đồ thị để tua.", "Drag the graph to seek.")}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
