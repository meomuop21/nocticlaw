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
import { motion, rad, period, shot, lens } from "./physics";
import { model, n, layers, questions, type SymbolKey } from "./model";
import { Annotations } from "./Annotations";
import { Formula, Teacher, guide } from "./Teaching";
import { activity, Challenge } from "./Activities";
import {
  Maximize,
  Minimize,
  StepForward,
  Repeat,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  BookOpen,
  ArrowLeft,
} from "lucide-react";
import { useVisible } from "./Atom";
import { Lessons, Splitter } from "./Workspace";
import { Graph } from "./Graph";
import {
  Activity,
  ChevronDown,
  Compass,
  FunctionSquare,
  Keyboard,
  PanelsTopLeft,
  Ruler,
} from "lucide-react";
import "./lesson.css";
const Equations = lazy(() =>
  import("./Equations").then((module) => ({ default: module.Equations })),
);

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
const guided = [
  [10, 54, 9.81],
  [2, 35, 9.81],
  [10, 6, 9.81],
];
const experiments = [
  [20, 45, 9.81],
  [2, 35, 9.81],
  [10, 30, 9.81],
];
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
  const task = activity(id, l);
  const [stage, setStage] = useState(0),
    [free, setFree] = useState(false);
  const [layer, setLayer] = useState(0),
    [focus, setFocus] = useState<SymbolKey | null>(null);
  const [[a, b, g], change] = useState(guided[id]);
  const [choice, choose] = useState<number | null>(null),
    [tested, setTested] = useState(false);
  const [t, seek] = useState(0),
    [slow, setSlow] = useState(false),
    [running, run] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const [flat, setFlat] = useState(true);
  const [matrix, setMatrix] = useState<number[] | null>(null);
  const [showReference, setReference] = useState(false);
  const [full, setFull] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const [formulaOpen, setFormulaOpen] = useState(true);
  const lesson = useRef<{
    parameters: number[];
    t: number;
    layer: number;
    focus: SymbolKey | null;
    choice: number | null;
    tested: boolean;
  } | null>(null);
  const theater = useRef<HTMLDivElement>(null);
  const orbit: OrbitRef = useRef(null);
  function fallbackMode() {
    setUnsupported(true);
    setFlat(true);
  }
  const { visible, ref } = useVisible(),
    measurements = useVisible();
  const graph = useVisible();
  const watching = visible || measurements.visible || graph.visible;
  const { q, w } = motion(id, a, b, g, t);
  const frame = model(id, a, b, g, t, q, w);
  const {
    duration,
    ball: { T, H, R, x, y, vx, vy },
    opt: { i, m },
    pend: { K, U },
  } = frame;
  const end = t >= duration && id !== 1;
  const showFormula = free || stage === 2 || stage === 3;
  const trial = stage === 3 && !free;
  const which = id === 2 ? 1 : 0;
  function stopAt(time = 0) {
    run(false);
    seek(time);
  }
  function pick(next: number) {
    setLayer(next);
    setFocus(null);
  }
  function toggle() {
    if (!free) {
      lesson.current = {
        parameters: [a, b, g],
        t,
        layer,
        focus,
        choice,
        tested,
      };
      move(stage, true);
    } else {
      const previous = lesson.current;
      move(stage);
      if (previous) {
        change(previous.parameters);
        stopAt(previous.t);
        setLayer(previous.layer);
        setFocus(previous.focus);
        choose(previous.choice);
        setTested(previous.tested);
      }
    }
  }
  function showWorkspace() {
    requestAnimationFrame(() => {
      grid.current?.querySelector(".lesson-side")?.scrollTo(0, 0);
      if (full && theater.current) theater.current.scrollTop = 0;
      else if (
        innerWidth < 768 ||
        theater.current!.getBoundingClientRect().top < 0
      )
        theater.current?.scrollIntoView({ block: "start" });
    });
  }
  function move(next: number, experiment = false) {
    setFormulaOpen(true);
    setStage(next);
    setFree(experiment);
    choose(null);
    setTested(false);
    const continuing =
      !free &&
      !experiment &&
      ((stage === 1 && next === 2) || (stage === 2 && next === 1));
    stopAt(continuing ? t : 0);
    pick(
      experiment
        ? 0
        : next === 2
          ? [1, 1, 0][id]
          : next === 3
            ? [2, 0, 2][id]
            : next === 4
              ? [1, 2, 0][id]
              : 0,
    );
    if (!continuing)
      change(
        experiment
          ? experiments[id]
          : next === 3 && id === 1
            ? [0.5, 5, 9.81]
            : guided[id],
      );
    if (!continuing) orbit.current?.reset();
    showWorkspace();
  }
  function edit(j: number, value: number) {
    const next = [a, b, g];
    next[j] = value;
    change(next);
    stopAt();
    if (free)
      pick(
        id === 2
          ? layer === 2 && j === 1 && value !== a
            ? 2
            : 1
          : id === 0 && j === 2
            ? 3
            : id === 1 && j === 1
              ? 1
              : 0,
      );
    if (free || trial)
      setFocus(
        (
          [
            ["v₀", "α", "g"],
            ["L", "θ", "g"],
            ["f", "d"],
          ] as SymbolKey[][]
        )[id][j],
      );
  }
  useEffect(() => {
    if (!running || end || !watching) return;
    let last = performance.now(),
      handle = 0;
    function step(now: number) {
      const dt = (now - last) / 1000;
      if (dt >= 1 / (economy ? 20 : 30)) {
        last = now;
        seek((prev) => {
          const next = prev + Math.min(0.15, dt) * (slow ? 0.25 : 1);
          return id === 1 ? next : Math.min(duration, next);
        });
      }
      handle = requestAnimationFrame(step);
    }
    handle = requestAnimationFrame(step);
    return () => cancelAnimationFrame(handle);
  }, [running, end, watching, duration, id, slow]);
  useEffect(() => {
    if (!full) return;
    const close = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
    };
    document.addEventListener("fullscreenchange", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("fullscreenchange", close);
      document.removeEventListener("keydown", key);
    };
  }, [full]);
  function fullscreen() {
    if (full) {
      if (document.fullscreenElement) void document.exitFullscreen();
      setFull(false);
    } else {
      setFull(true);
      void theater.current?.requestFullscreen?.().catch(() => {});
    }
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
      "Bỏ qua lực cản không khí, coi g không đổi. Góc α đo từ phương ngang. Điểm ném và điểm rơi cùng độ cao. Sau t giây, x là độ dịch chuyển ngang, y là độ cao. Mũi tên màu tách vận tốc, có thành phần ngang vₓ không đổi và thành phần đứng vᵧ giảm do trọng lực.",
      "Assume no drag, constant gravity and equal launch and landing heights. Measure α above the horizontal. After t seconds, x is horizontal distance and y is height. The velocity arrows show constant horizontal component vₓ and decreasing vertical component vᵧ.",
    ),
    l(
      "Thả vật có khối lượng m = 1 kg từ trạng thái nghỉ. Dây nhẹ, không giãn. Chọn mốc thế năng ở vị trí thấp nhất. θ đo từ phương thẳng đứng, ω là vận tốc góc. Không có ma sát, động năng và thế năng chuyển hóa qua lại. T₀ chỉ xấp xỉ chu kỳ khi góc nhỏ. T là chu kỳ có tính đến biên độ. Mô phỏng giải phương trình chuyển động phi tuyến theo từng bước thời gian.",
      "Release a bob of mass m = 1 kg from rest on a massless, inextensible string. Potential energy is zero at the lowest point. θ measures displacement from vertical and ω is angular velocity. Without friction, kinetic and potential energy trade off. T₀ approximates the period only for small angles. T accounts for amplitude. Motion uses nonlinear numerical integration.",
    ),
    l(
      "Mô hình thấu kính mỏng hội tụ với tia gần trục. Vật ở bên trái, màu xanh ngọc. Ảnh màu hồng. Hai chấm là tiêu điểm. Tiêu cự f và khoảng cách vật d tính bằng cm. Tia tới màu vàng song song với trục chính nên tia ló qua tiêu điểm bên phải. Tia xanh qua quang tâm đi thẳng. Nét đứt là đường kéo dài. d′ dương cho ảnh thật bên phải, âm cho ảnh ảo bên trái. M âm nghĩa là ảnh ngược chiều.",
      "Thin converging lens, paraxial approximation. The teal letter on the left is the object and the pink letter is the image. Dots mark the foci. Focal length f and object distance d are in cm. The parallel gold ray bends through the far focus. The blue central ray continues straight. Dashes extend rays backward. Positive d′ means a real image on the right, negative a virtual image on the left. Negative M means inverted.",
    ),
  ][id];
  const stages = [
    l("Câu hỏi", "Question"),
    l("Quan sát", "Observe"),
    l("Giải thích", "Explain"),
    l("Dự đoán", "Predict"),
    l("Tự kiểm tra", "Check"),
  ];
  const moment = [0, id === 1 ? 0.25 : 0.5, id === 1 ? 0.5 : 1];
  const baseline = [shot(10, 54, 9.81).R, period(0.5, 9.81, 5), lens(10, 6).m!][
    id
  ];
  const note = [
    l(
      "Bỏ qua lực cản, bóng m = 0,6 kg trở về cùng độ cao. Hình tự đổi tỉ lệ.",
      "No drag. The 0.6 kg ball returns to release height. The scene rescales.",
    ),
    l(
      "Vật m = 1 kg, bỏ qua ma sát. T₀ dùng cho góc nhỏ. Chu kỳ thực T",
      "Bob mass m = 1 kg, no friction. T₀ assumes a small angle. Actual period T",
    ) +
      " ≈ " +
      n(duration) +
      " s.",
    l(
      "Kính mỏng, tia gần trục. d′ âm bên trái, dương bên phải. Chấm sáng chỉ đường đi, không đo thời gian.",
      "Thin lens, near-axis rays. Negative d′ on the left, positive on the right. Dots trace paths, not travel times.",
    ),
  ][id];
  const text =
    trial && tested && [a, b][which] === task.target
      ? (choice === task.answer
          ? l("Đúng rồi! ", "That's right! ")
          : l(
              "Kết quả khác dự đoán. ",
              "The result differs from your prediction. ",
            )) + task.why
      : trial && tested && id === 0
        ? l(
            "Nhìn số mũ 2 trên v₀. Khi góc ném giữ nguyên, tốc độ gấp ba sẽ cho tầm xa R gấp chín.",
            "Notice the square on v₀. At the same angle, tripling the speed gives nine times the range R.",
          )
        : !free && stage === 0 && t === 0
          ? task.intro
          : trial && !tested
            ? [
                l(
                  "Quan sát R, quãng ngang đi được khi bóng trở lại độ cao cũ.",
                  "Watch R, the horizontal distance travelled by the time the ball returns to its original height.",
                ),
                l(
                  "Mỗi lần trở lại điểm thả là một chu kỳ T. Hãy dự đoán trước khi thử.",
                  "Each return to the release point takes one period T. Predict before you test.",
                ),
                l(
                  "Dấu của M cho biết chiều ảnh. Hãy thử dự đoán khi chữ đi qua tiêu điểm.",
                  "The sign of M tells you the image orientation. Predict what happens as the letter crosses the focus.",
                ),
              ][id]
            : !free && stage === 2 && id === 1 && layer === 0
              ? l(
                  "Dây dài hơn, cung đường dài hơn. Với cùng góc thả, lực kéo dọc cung vẫn như cũ nên góc đổi chậm hơn và chu kỳ dài hơn.",
                  "A longer rope gives a longer arc. At the same angle the restoring force is unchanged, so the angle changes more slowly and a cycle takes longer.",
                )
              : guide(
                  frame,
                  layer,
                  l,
                  tested || (free && a !== experiments[id][0] && t === 0),
                );
  const timeline =
    id === 2 ? Math.round(100 * frame.fraction) + "%" : n(t) + " s";
  const screenText = [
    title,
    text,
    timeline,
    ...(id === 1
      ? [
          `S ${n(frame.pend.tension)} N, P ${g} N, Fₜ ${n(frame.pend.tangent)} N, v ${n(Math.abs(frame.pend.v))} m/s, a ${n(Math.hypot(...frame.pend.acceleration))} m/s²`,
        ]
      : []),
    ...results.map(
      (r, j) => r + " " + (values[j] === null ? "—" : n(values[j])),
    ),
  ].join(". ");
  const metricNames = [
    ["x", "y", "vₓ", "vᵧ", "H", "T", "R"],
    ["θ", "ω", "T₀", "T", "K", "U"],
    ["d′", "M"],
  ][id];
  const feature =
    id === 0
      ? layer === 1
        ? [2, 3]
        : [0, 1]
      : id === 1
        ? layer === 2
          ? [4, 5]
          : [0, 3]
        : [0, 1];
  const heading = free
    ? l("Khám phá tự do", "Free exploration")
    : stages[stage];
  const fullName = full
    ? l("Thoát toàn màn hình", "Exit fullscreen")
    : l("Toàn màn hình", "Fullscreen");
  return (
    <section className="experiment">
      <div className="lesson-head">
        <div>
          <a className="accent" href={routes[1]}>
            <ArrowLeft size={15} /> Noctic Lab
          </a>
          <h1>{title}</h1>
        </div>
        <button className="free-toggle" aria-pressed={free} onClick={toggle}>
          {free ? <BookOpen /> : <SlidersHorizontal />}
          {free ? l("Học từng bước", "Guided lesson") : l("Tự do", "Free mode")}
        </button>
      </div>
      <div ref={theater} className={"theater" + (full ? " expanded" : "")}>
        <div className="lesson-grid" ref={grid}>
          <Lessons
            id={id}
            stage={stage}
            free={free}
            steps={stages}
            move={move}
            toggle={toggle}
            l={l}
          />
          {!free && stage === 0 && (
            <h2 className="everyday mobile-question">{questions(l)[id]}</h2>
          )}
          <div className="viewer">
            <div className="view-tools">
              <span className="view-title">
                <PanelsTopLeft size={17} />
                {l("Mô phỏng", "Simulation")}
              </span>
              <span className="indicator" aria-current="true">
                {flat ? "2D" : "3D"}
              </span>
              {unsupported ? (
                <span className="webgl-note">
                  {l("WebGL không khả dụng", "WebGL unavailable")}
                </span>
              ) : (
                <button
                  className="mode"
                  title={
                    flat
                      ? l("Khám phá trong không gian", "Explore in space")
                      : l("Xem sơ đồ phẳng", "View flat diagram")
                  }
                  onClick={() => {
                    if (flat && !hasWebGL()) fallbackMode();
                    else {
                      setMatrix(null);
                      setFlat(!flat);
                    }
                  }}
                >
                  {flat ? "3D" : "2D"}
                </button>
              )}
              {!flat && <Camera orbit={orbit} en={en} />}
              <details
                className="shortcuts"
                onKeyDown={(e) => {
                  if (e.key === "Escape") e.currentTarget.open = false;
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget))
                    e.currentTarget.open = false;
                }}
              >
                <summary
                  title={l("Phím tắt", "Shortcuts")}
                  aria-label={l("Phím tắt", "Shortcuts")}
                >
                  <Keyboard size={19} />
                </summary>
                <div>
                  {l("Chọn hình rồi dùng phím", "Focus the scene, then use")}
                  <br />
                  <kbd>Space</kbd> {l("Chạy / dừng", "Play / pause")}
                  <br />
                  <kbd>← →</kbd> {l("Lùi / tiến", "Back / forward")}
                  <br />
                  <kbd>Home</kbd> {l("Đặt lại", "Reset")}
                  <br />
                  <kbd>F</kbd> {l("Toàn màn hình", "Fullscreen")}
                </div>
              </details>
              <button
                className="fullscreen"
                onClick={fullscreen}
                aria-label={fullName}
                title={fullName}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            </div>
            <div
              className="stage"
              ref={ref}
              role="img"
              aria-label={screenText}
              tabIndex={0}
              aria-keyshortcuts="Space ArrowLeft ArrowRight Home F"
              onKeyDown={(e) => {
                if (e.ctrlKey || e.metaKey || e.altKey) return;
                switch (e.key) {
                  case " ":
                    if (end) seek(0);
                    run(end || !running);
                    break;
                  case "ArrowLeft":
                    stopAt(Math.max(0, t - duration / 16));
                    break;
                  case "ArrowRight":
                    stopAt(
                      Math.min(
                        id === 1 ? Infinity : duration,
                        t + duration / 16,
                      ),
                    );
                    break;
                  case "Home":
                    stopAt();
                    break;
                  case "f":
                  case "F":
                    fullscreen();
                    break;
                  default:
                    return;
                }
                e.preventDefault();
              }}
            >
              {!flat && (
                <Boundary fail={fallbackMode}>
                  <Suspense fallback={null}>
                    <Scene
                      visible={visible}
                      m={frame}
                      orbit={orbit}
                      fail={fallbackMode}
                      publish={setMatrix}
                    />
                  </Suspense>
                </Boundary>
              )}
              <Annotations
                m={frame}
                l={l}
                layer={layer}
                focus={focus}
                flat={flat || !matrix}
                matrix={matrix}
                intro={!free && stage === 0}
              />
            </div>
            {(free || stage === 2) && (
              <div
                className="layers"
                role="group"
                aria-label={l("Lớp chú thích", "Annotations")}
              >
                {layers(id, l).map((s, j) => (
                  <button
                    key={j}
                    aria-pressed={layer === j}
                    onClick={() => pick(j)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div className="actions">
              <button
                className="play"
                onClick={() => {
                  if (end) seek(0);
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
                className="step"
                title={l("Tiến một bước", "Step forward")}
                aria-label={l("Tiến một bước", "Step forward")}
                onClick={() =>
                  stopAt(
                    end
                      ? 0
                      : Math.min(
                          id === 1 ? Infinity : duration,
                          t + duration / 16,
                        ),
                  )
                }
              >
                <StepForward />
              </button>
              <button
                className="slow"
                aria-pressed={slow}
                title={l("Chuyển động chậm", "Slow motion")}
                aria-label={l("¼× Chuyển động chậm", "¼× Slow motion")}
                onClick={() => setSlow(!slow)}
              >
                ¼×
              </button>
              <button
                className="replay"
                title={l("Phát lại", "Replay")}
                aria-label={l("Phát lại", "Replay")}
                onClick={() => {
                  seek(0);
                  run(true);
                }}
              >
                <Repeat />
              </button>
              <button
                className="reset"
                title={l("Đặt lại", "Reset")}
                aria-label={l("Đặt lại", "Reset")}
                onClick={() => stopAt()}
              >
                <RotateCcw />
              </button>
              <output
                aria-live="off"
                aria-label={
                  id === 2
                    ? l("Tiến trình", "Progress")
                    : l("Thời gian", "Time")
                }
              >
                {timeline}
              </output>
            </div>
            {(stage === 1 || free) && (
              <label className="scrub">
                <input
                  type="range"
                  style={{
                    backgroundSize: frame.fraction * 100 + "% 4px,100% 4px",
                  }}
                  min="0"
                  max="1000"
                  value={Math.round(frame.fraction * 1000)}
                  aria-label={
                    id === 0
                      ? l("Tua theo quỹ đạo", "Flight timeline")
                      : l("Tua từng bước", "Timeline")
                  }
                  aria-valuetext={timeline}
                  onChange={(e) =>
                    stopAt((duration * Number(e.target.value)) / 1000)
                  }
                />
              </label>
            )}
            {!free && (stage === 1 || (stage === 2 && id === 2)) && (
              <div className="moments">
                {task.observe.map((s, j) => (
                  <button
                    key={j}
                    onClick={() => {
                      if (id === 2) {
                        setFocus(null);
                        edit(1, [6, 10, 18][j]);
                        stopAt(3);
                      } else stopAt(duration * moment[j]);
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="graph-slot" ref={graph.ref}>
            <Graph
              m={frame}
              l={l}
              onSeek={stopAt}
              onDistance={
                id === 2 &&
                (free || stage === 1 || stage === 2 || (trial && tested))
                  ? (value) => {
                      stopAt();
                      change([a, value, g]);
                    }
                  : undefined
              }
            />
          </div>
          <Splitter container={grid} l={l} />
          <div
            className={"lesson-side" + (trial && tested ? " tested" : "")}
            aria-label={heading}
            role="region"
            tabIndex={0}
          >
            <div className="inspector-title">
              <Compass size={18} />
              {heading}
            </div>
            {!free && stage === 0 && (
              <h2 className="everyday desktop-question">{questions(l)[id]}</h2>
            )}
            {(free || stage !== 4) && <Teacher text={text} />}
            {!free && stage !== 4 && (
              <div className="quick-values">
                {feature.map((j) => (
                  <div key={j}>
                    <span>{metricNames[j]}</span>
                    <b>{values[j] === null ? "—" : n(values[j])}</b>
                    <small>{results[j].match(/\((.+)\)/)?.[1] ?? "×"}</small>
                  </div>
                ))}
              </div>
            )}
            {!free && stage < 2 && (
              <div className="try">
                <Activity size={17} />
                <span>
                  {stage === 0
                    ? l(
                        "Nhấn Chạy để xem. Chọn Tiếp theo để dừng tại các mốc quan trọng.",
                        "Press Play to watch. Choose Next to stop at key moments.",
                      )
                    : l(
                        "Chọn một mốc dưới hình rồi mở Giải thích để tìm hiểu điều đang xảy ra.",
                        "Choose a moment below the scene, then go to Explain to see why.",
                      )}
                </span>
              </div>
            )}
            {(free || (trial && tested)) && (
              <aside aria-label={l("Thông số", "Parameters")}>
                <div className="param-heading">
                  <SlidersHorizontal />
                  {l("Thông số", "Parameters")}
                </div>
                {labels.map(
                  (s, j) =>
                    (free || j === which) && (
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
                            (id === 2
                              ? "cm"
                              : [id ? "m" : "m/s", "°", "m/s²"][j])
                          }
                          type="range"
                          style={{
                            backgroundSize:
                              (100 * ([a, b, g][j] - params[j][0])) /
                                (params[j][1] - params[j][0]) +
                              "% 4px,100% 4px",
                          }}
                          min={params[j][0]}
                          max={params[j][1]}
                          step={params[j][2]}
                          value={[a, b, g][j]}
                          onChange={(e) => edit(j, +e.target.value)}
                        />
                      </label>
                    ),
                )}
                {free && id === 0 && (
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
            )}
            {showFormula && (
              <div className="formula-panel">
                <button
                  className="formula-toggle"
                  aria-controls="formula-body"
                  aria-expanded={formulaOpen}
                  onClick={() => setFormulaOpen(!formulaOpen)}
                >
                  <FunctionSquare />
                  {l("Công thức", "Formula")}
                  <ChevronDown />
                </button>
                <div id="formula-body" hidden={!formulaOpen}>
                  <Formula
                    m={frame}
                    layer={layer}
                    l={l}
                    focus={focus}
                    select={setFocus}
                    trial={trial}
                  />
                </div>
              </div>
            )}
            {!free && stage >= 3 && (
              <Challenge
                m={frame}
                l={l}
                quiz={stage === 4}
                choice={choice}
                choose={choose}
                test={() => {
                  edit(which, task.target);
                  setTested(true);
                  run(true);
                  showWorkspace();
                }}
                done={tested}
                baseline={baseline}
              />
            )}
            <div className={free ? "" : "hidden"}>
              <div ref={measurements.ref}>
                {free && (
                  <>
                    <h2 className="param-heading">
                      <Ruler size={16} />
                      {l("Kết quả", "Measurements")}
                    </h2>
                    <div className="results">
                      {results.map((s, j) => (
                        <div key={j}>
                          {s}
                          <strong>
                            {values[j] === null ? "—" : n(values[j])}
                          </strong>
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
                  </>
                )}
              </div>
              {free && (
                <>
                  {" "}
                  <details
                    className="notes"
                    onToggle={(e) => setReference(e.currentTarget.open)}
                  >
                    <summary>
                      {l("Mô hình và công thức", "Model and equations")}
                    </summary>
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
                    {showReference && (
                      <Suspense fallback={<span>…</span>}>
                        <Equations id={id} a={a} b={b} g={g} />
                      </Suspense>
                    )}
                  </details>
                </>
              )}
            </div>

            {showFormula && <div className="fineprint">{note}</div>}
            {!free && (
              <div className="step-nav">
                <button
                  className="prev"
                  disabled={stage === 0}
                  onClick={() => move(stage - 1)}
                >
                  <ChevronLeft />
                  {l("Trước", "Previous")}
                </button>
                {stage === 4 ? (
                  <a className="next" href={routes[1]}>
                    {l("Về thư viện", "Library")}
                    <ChevronRight />
                  </a>
                ) : (
                  <button className="next" onClick={() => move(stage + 1)}>
                    {l("Tiếp theo", "Next")}
                    <ChevronRight />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
