import { routes } from "./routes";
import {
  Component,
  lazy,
  Suspense,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { Camera, type OrbitRef } from "./Camera";
import { Equations } from "./Equations";
import { period, diagram, shot, swing, lens, rad } from "./physics";
import { useVisible } from "./Atom";
const device = navigator as Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};
const economy =
  (device.deviceMemory ?? 8) <= 2 || device.connection?.saveData === true;
function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}
const Scene = lazy(() => import("./Scene"));
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
// Keep tiny but measurable heights, times and energies distinct from zero.
function n(x: number) {
  if (Math.abs(x) < 1e-8) return "0.00";
  return Math.abs(x) < 0.1
    ? x.toFixed(Math.min(8, 1 - Math.floor(Math.log10(Math.abs(x)))))
    : x.toFixed(2);
}
export default function Lab({
  id,
  title,
  en,
}: {
  id: number;
  title: string;
  en: boolean;
}) {
  const l = (v: string, e: string) => (en ? e : v);
  const [[a, b, g], change] = useState(
    [
      [20, 45, 9.81],
      [2, 35, 9.81],
      [10, 30, 9.81],
    ][id],
  );
  const initial = { t: 0, q: b * rad, w: 0 };
  const [{ t, q, w }, update] = useState(initial);
  const orbit: OrbitRef = useRef(null);
  const [running, run] = useState(false),
    [unsupported, setUnsupported] = useState(() => !economy && !hasWebGL());
  const [flat, setFlat] = useState(unsupported || economy);
  function fallbackMode() {
    setUnsupported(true);
    setFlat(true);
  }
  const { visible, ref } = useVisible();
  const measurements = useVisible();
  const watching = visible || measurements.visible;
  function reveal() {
    requestAnimationFrame(() =>
      ref.current?.scrollIntoView({ block: "nearest" }),
    );
  }
  const { T, H, R, x, y, vx, vy } = shot(a, b, g, t),
    { i, m } = lens(a, b);
  const end = id === 0 && t >= T;
  const { shapes, floor, gridStep, lensRadius } = diagram(id, a, b, g, t, q);
  const K = (a * w) ** 2 / 2,
    U = g * a * (1 - Math.cos(q));
  useEffect(() => {
    if (!running || end || !watching) return;
    let last = performance.now(),
      frame = 0;
    function step(now: number) {
      const dt = Math.max(0, (now - last) / 1000);
      if (dt >= 1 / (economy ? 20 : 32)) {
        last = now;
        update((prev) =>
          id === 0
            ? { ...prev, t: Math.min(T, prev.t + dt) }
            : { t: prev.t + dt, ...swing(prev.q, prev.w, a, g, dt) },
        );
      }
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [running, end, watching, a, g, id, T]);
  function edit(j: number, value: number) {
    const next = [a, b, g];
    next[j] = value;
    change(next);
    run(false);
    update({ ...initial, q: next[1] * rad });
  }
  const labels = [
    [
      l("Tốc độ đầu", "Initial speed") + " v₀",
      l("Góc ném", "Launch angle") + " α",
    ],
    [
      l("Chiều dài dây", "Length") + " L",
      l("Góc ban đầu", "Initial angle") + " θ₀",
    ],
    [
      l("Tiêu cự", "Focal length") + " f",
      l("Khoảng cách vật", "Object distance") + " d",
    ],
  ][id];
  const params = [
    [
      [2, 50, 1],
      [5, 85, 1],
    ],
    [
      [0.3, 3, 0.1],
      [5, 80, 1],
    ],
    [
      [5, 25, 1],
      [2, 60, 1],
    ],
  ][id];
  if (id !== 2) {
    labels.push(l("Gia tốc trọng trường", "Gravity") + " g");
    params.push([1, 20, 0.01]);
  }
  const results = [
    [
      "x (m)",
      "y (m)",
      "vₓ (m/s)",
      "vᵧ (m/s)",
      l("Độ cao cực đại", "Apex") + " H (m)",
      l("Thời gian bay", "Flight time") + " T (s)",
      l("Tầm xa", "Range") + " R (m)",
    ],
    [
      "θ (°)",
      "ω (rad/s)",
      l("Chu kỳ góc nhỏ", "Small-angle period") + " T₀ (s)",
      l("Chu kỳ", "Period") + " T (s)",
      l("Động năng", "Kinetic") + " K (J)",
      l("Thế năng", "Potential") + " U (J)",
    ],
    [
      l("Khoảng cách ảnh", "Image distance") + " d′ (cm)",
      l("Độ phóng đại", "Magnification") + " M",
    ],
  ][id];
  const values = [
    [x, y, vx, vy, H, T, R],
    [q / rad, w, 2 * Math.PI * Math.sqrt(a / g), period(a, g, b), K, U],
    [i, m],
  ][id];
  const explanation = [
    l(
      "Bỏ qua lực cản không khí, coi g không đổi. Góc α đo từ phương ngang. Điểm ném và điểm rơi cùng độ cao. Sau t giây, x là độ dịch chuyển ngang, y là độ cao. Mũi tên vàng chỉ vận tốc, có thành phần ngang vₓ không đổi và thành phần đứng vᵧ giảm do trọng lực.",
      "Assume no drag, constant gravity and equal launch and landing heights. Measure α above the horizontal. After t seconds, x is horizontal distance and y is height. The gold velocity arrow has constant horizontal component vₓ and decreasing vertical component vᵧ.",
    ),
    l(
      "Thả vật có khối lượng m = 1 kg từ trạng thái nghỉ. Dây nhẹ, không giãn. Chọn mốc thế năng ở vị trí thấp nhất. θ đo từ phương thẳng đứng, ω là vận tốc góc. Không có ma sát, động năng và thế năng chuyển hóa qua lại. T₀ chỉ xấp xỉ chu kỳ khi góc nhỏ. T là chu kỳ có tính đến biên độ. Mô phỏng giải phương trình chuyển động phi tuyến theo từng bước thời gian.",
      "Release a bob of mass m = 1 kg from rest on a massless, inextensible string. Potential energy is zero at the lowest point. θ measures displacement from vertical and ω is angular velocity. Without friction, kinetic and potential energy trade off. T₀ approximates the period only for small angles. T accounts for amplitude. Motion uses nonlinear numerical integration.",
    ),
    l(
      "Mô hình thấu kính mỏng hội tụ với tia gần trục. Vật ở bên trái, màu xanh ngọc. Ảnh màu trắng. Hai chấm là tiêu điểm. Tiêu cự f và khoảng cách vật d tính bằng cm. Tia tới màu vàng song song với trục chính nên tia ló qua tiêu điểm bên phải. Tia xanh qua quang tâm đi thẳng. Nét đứt là đường kéo dài. d′ dương cho ảnh thật bên phải, âm cho ảnh ảo bên trái. M âm nghĩa là ảnh ngược chiều.",
      "Thin converging lens, paraxial approximation. The teal arrow on the left is the object and the white arrow is the image. Dots mark the foci. Focal length f and object distance d are in cm. The parallel gold ray bends through the far focus. The blue central ray continues straight. Dashes extend rays backward. Positive d′ means a real image on the right, negative a virtual image on the left. Negative M means inverted.",
    ),
  ][id];
  const fallback = (
    <svg viewBox="-5 -3 10 6" className="w-full h-full">
      {id === 0 && <path d="M-5 2H5" stroke="#456480" strokeWidth=".03" />}
      {shapes.map(({ p, c, r, dashed }, j) =>
        r ? (
          <circle key={j} cx={p[0][0]} cy={-p[0][1]} r={r} fill={c} />
        ) : (
          <polyline
            key={j}
            points={p.map(([x, y]) => [x, -y].join(",")).join(" ")}
            stroke={c}
            strokeWidth=".04"
            fill="none"
            strokeDasharray={dashed ? ".12 .08" : undefined}
          />
        ),
      )}
    </svg>
  );
  return (
    <section className="experiment">
      <a className="accent" href={routes[1]}>
        ← Noctic Lab
      </a>
      <h1>{title}</h1>
      <div className={"lab lab-" + id}>
        <div className="min-w-0">
          <div className="stage" ref={ref} role="img" aria-label={explanation}>
            {flat ? (
              fallback
            ) : (
              <Boundary fail={fallbackMode}>
                <Suspense fallback={fallback}>
                  <Scene
                    visible={visible}
                    lensRadius={lensRadius}
                    orbit={orbit}
                    shapes={shapes}
                    floor={floor}
                    id={id}
                    fail={fallbackMode}
                  />
                </Suspense>
              </Boundary>
            )}
            {id === 0 && (
              <span className="scale">
                {flat
                  ? "R = " + n(R) + " m"
                  : l("1 ô", "1 cell") + " ≈ " + n(gridStep) + " m"}
              </span>
            )}
          </div>
          <div className="actions">
            {id !== 2 && (
              <>
                <button
                  className="btn"
                  onClick={() => {
                    reveal();
                    if (end) update(initial);
                    run(end || !running);
                  }}
                >
                  {running && !end ? (
                    <>
                      <Pause />
                      {l("Tạm dừng", "Pause")}
                    </>
                  ) : (
                    <>
                      <Play />
                      {l("Chạy", "Play")}
                    </>
                  )}
                </button>
                <button
                  className="btn ghost reset"
                  title={l("Đặt lại", "Reset")}
                  aria-label={l("Đặt lại", "Reset")}
                  onClick={() => {
                    run(false);
                    update(initial);
                  }}
                >
                  <RotateCcw />
                </button>
                <output aria-live="off" aria-label={l("Thời gian", "Time")}>
                  {n(t)} s
                </output>
              </>
            )}
            {unsupported ? (
              <span className="webgl-note">
                2D · {l("WebGL không khả dụng", "WebGL unavailable")}
              </span>
            ) : (
              <button
                className="btn ghost mode"
                onClick={() => {
                  if (flat && economy && !hasWebGL()) fallbackMode();
                  else setFlat(!flat);
                  reveal();
                }}
              >
                {flat ? "3D" : "2D"}
              </button>
            )}
          </div>
          {id === 0 && (
            <label className="scrub">
              {l("Tua theo quỹ đạo", "Flight timeline")}
              <strong>{Math.round((100 * t) / T)}%</strong>
              <input
                type="range"
                min="0"
                max="1000"
                value={Math.round((t * 1000) / T)}
                aria-label={l("Tua theo quỹ đạo", "Flight timeline")}
                aria-valuetext={n(t) + " s"}
                onChange={(e) => {
                  run(false);
                  update({ ...initial, t: T * (+e.target.value / 1000) });
                }}
              />
            </label>
          )}
          {!flat && <Camera orbit={orbit} en={en} />}
        </div>
        <aside aria-label={l("Thông số", "Parameters")}>
          {labels.map((s, j) => (
            <label key={j}>
              {s}
              <strong>
                {[a, b, g][j]}{" "}
                {id === 2 ? "cm" : [id ? "m" : "m/s", "°", "m/s²"][j]}
              </strong>
              <input
                aria-label={s}
                aria-valuetext={
                  [a, b, g][j] +
                  " " +
                  (id === 2 ? "cm" : [id ? "m" : "m/s", "°", "m/s²"][j])
                }
                type="range"
                min={params[j][0]}
                max={params[j][1]}
                step={params[j][2]}
                value={[a, b, g][j]}
                onChange={(e) => edit(j, +e.target.value)}
              />
            </label>
          ))}
          {id === 0 && (
            <div className="presets">
              {[9.81, 1.62, 3.71].map((v, j) => (
                <button
                  key={v}
                  className="btn ghost"
                  aria-pressed={g === v}
                  onClick={() => edit(2, v)}
                >
                  {
                    (en
                      ? ["Earth", "Moon", "Mars"]
                      : ["Trái Đất", "Mặt Trăng", "Sao Hỏa"])[j]
                  }
                </button>
              ))}
            </div>
          )}
          {id === 2 && (
            <b className="accent">
              {i === null
                ? l(
                    "Tia ló song song · Ảnh ở vô cực",
                    "Parallel rays · Image at infinity",
                  )
                : i > 0
                  ? l("Ảnh thật, ngược chiều", "Real, inverted")
                  : l("Ảnh ảo, cùng chiều", "Virtual, upright")}
            </b>
          )}
        </aside>
      </div>
      <h2 className="subhead">{l("Kết quả", "Measurements")}</h2>
      <div className="results" ref={measurements.ref}>
        {results.map((s, j) => (
          <div key={j}>
            {s}
            <strong>{values[j] === null ? "—" : n(values[j])}</strong>
          </div>
        ))}
      </div>
      {id === 1 && (
        <>
          <div className="energy" aria-hidden="true">
            <div style={{ width: (100 * K) / (K + U) + "%" }} />
          </div>
          <div className="key">
            <span className="accent">
              K · {Math.round((100 * K) / (K + U))}%
            </span>
            U · {100 - Math.round((100 * K) / (K + U))}%
          </div>
        </>
      )}
      <h2 className="subhead">{l("Giải thích", "How it works")}</h2>
      <p>{explanation}</p>
      <p className="note">
        {
          [
            l(
              "Đồ thị tự đổi tỉ lệ để hiện trọn quỹ đạo. So sánh tầm xa bằng giá trị R.",
              "The plot rescales to fit the flight. Compare distances using R.",
            ),
            l(
              "Hình vẽ minh họa. Tỉ lệ hiển thị thay đổi theo chiều dài dây.",
              "The drawing is schematic. Its scale changes with the length.",
            ),
            l(
              "Hình tự điều chỉnh tỉ lệ. Gần tiêu điểm, vật hoặc ảnh có thể rất nhỏ.",
              "The diagram rescales automatically. Near the focus the object or image can appear very small.",
            ),
          ][id]
        }
      </p>
      <Equations id={id} a={a} b={b} g={g} />
      <p className="challenge">
        <b className="accent">{l("Thử thách", "Challenge")} · </b>
        {
          (en
            ? [
                "Compare ranges at 30° and 60° with equal speed.",
                "At 5°, increase L from 0.5 m to 2 m. What happens to the period?",
                "Set f to 10 cm. Move the object from 20 cm to 5 cm. How does the image change?",
              ]
            : [
                "So sánh tầm xa ở 30° và 60° với cùng tốc độ đầu.",
                "Tăng L từ 0,5 m lên 2 m ở góc 5°. Chu kỳ thay đổi thế nào?",
                "Đặt f = 10 cm. Di chuyển vật từ 20 cm đến 5 cm. Ảnh thay đổi thế nào?",
              ])[id]
        }
      </p>
    </section>
  );
}
