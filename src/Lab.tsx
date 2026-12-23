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
import { motion, rad, period, shot } from "./physics";
import { model, n, layers, questions, type SymbolKey } from "./model";
import { Annotations } from "./Annotations";
import { Formula, Teacher, guide } from "./Teaching";
import {
  Objectives,
  Predict,
  Parts,
  Book,
  Choices,
  Assessment,
  Finish,
} from "./Activities";
import {
  defaults,
  drills,
  stageNames,
  examples,
  path,
  measured,
  course,
  type Params,
} from "./course";
import { emptyAnswers, score } from "./assessment";
import { metresPerUnit } from "./physics";
import { local } from "./model";
import { Presentation } from "lucide-react";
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
  ChevronDown,
  Compass,
  FunctionSquare,
  Keyboard,
  PanelsTopLeft,
  Ruler,
} from "lucide-react";
import "./lesson.css";
import "./course.css";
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
const experiments: Params[] = [
  [20, 45, 9.81, 0],
  [2, 35, 9.81, 0],
  [10, 30, 9.81, 0],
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
  const task = course(id, l);
  const stages = stageNames(l);
  const [stage, setStage] = useState(0),
    [free, setFree] = useState(false);
  const [layer, setLayer] = useState(0),
    [focus, setFocus] = useState<SymbolKey | null>(null);
  const [parameters, change] = useState<Params>(defaults[id]);
  const [a, b, g, h] = parameters;
  const [prediction, predict] = useState<number | null>(null);
  const [answers, setAnswers] = useState(emptyAnswers);
  const [part, setPart] = useState(0),
    [chart, setChart] = useState(0);
  const [exercise, setExercise] = useState(0);
  const [choice, choose] = useState<number | null>(null),
    [tested, setTested] = useState(false),
    [practised, setPractised] = useState(false);
  const [locked, lock] = useState(0),
    [scaleChanged, setScaleChanged] = useState(false);
  const [reference, setBase] = useState<Params | null>(null);
  const [present, project] = useState(false);
  const [t, seek] = useState(0),
    [slow, setSlow] = useState(false),
    [running, run] = useState(false);
  const [unsupported, setUnsupported] = useState(false),
    [flat, setFlat] = useState(true);
  const [matrix, setMatrix] = useState<number[] | null>(null);
  const [showReference, setReference] = useState(false);
  const [full, setFull] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const [formulaOpen, setFormulaOpen] = useState(true);
  const lesson = useRef<{
    chart: number;
    parameters: Params;
    t: number;
    layer: number;
    focus: SymbolKey | null;
    locked: number;
    reference: Params | null;
    slow: boolean;
  } | null>(null);
  const theater = useRef<HTMLDivElement>(null);
  const orbit: OrbitRef = useRef(null);
  const { visible, ref } = useVisible(),
    measurements = useVisible(),
    graph = useVisible();
  const watching = visible || measurements.visible || graph.visible;
  const mode = free ? -1 : stage;
  const preview = mode === 0 || mode === 1;
  const study = mode === 4 || mode === 5;
  const trial = mode === 6;
  const observation = mode === 2;
  const split = mode === 3 && id === 0;
  const practice = drills(id, l),
    drill = practice[exercise];
  const steps = path(id, l, mode === 5);
  const page = steps[Math.min(part, steps.length - 1)];
  const { q, w } = motion(id, a, b, g, t);
  const frame = model(
    id,
    a,
    b,
    g,
    t,
    q,
    w,
    h,
    locked,
    !preview,
    observation && id === 2,
  );
  const {
    duration,
    ball: { T, H, R, x, y, vx, vy },
    opt: { i, m },
    pend: { K, U },
  } = frame;
  const end = t >= duration && id !== 1;
  const canPlay = !preview && duration > 0;
  const showFormula =
    free || study || (trial && tested) || (mode === 3 && id !== 0);
  const canVisit = (j: number) =>
    j < 2 ||
    (prediction !== null &&
      (j < 7 ||
        (practised && (j === 7 || score(answers, task.correct).attempted))));
  const blocked = !canVisit(stage + 1) || (trial && !tested);
  const moment = [0, id === 1 ? 0.25 : 0.5, id === 1 ? 0.5 : 1];
  const focusIndex = id === 0 ? 1 : id === 1 ? 2 : 0;
  const numUnit = (j: number) =>
    id === 2 ? "cm" : j === 0 ? (id ? "m" : "m/s") : ["", "°", "m/s²", "m"][j];
  function fallbackMode() {
    setUnsupported(true);
    setFlat(true);
  }
  function stopAt(time = 0) {
    run(false);
    seek(time);
  }
  function pick(next: number) {
    setLayer(next);
    setFocus(null);
  }
  function showWorkspace() {
    requestAnimationFrame(() => {
      grid.current?.querySelector(".lesson-side")?.scrollTo(0, 0);
      if (full && theater.current) theater.current.scrollTop = 0;
      else if (innerWidth < 768 && grid.current?.querySelector(".book"))
        grid.current
          .querySelector(".viewer")
          ?.scrollIntoView({ block: "start" });
      else if (
        innerWidth < 768 ||
        (theater.current?.getBoundingClientRect().top ?? 1) < 0
      )
        theater.current?.scrollIntoView({ block: "start" });
    });
  }
  function gotoPart(next: number, worked = mode === 5) {
    const card = path(id, l, worked)[next];
    const p = worked ? examples[id] : defaults[id];
    if (id === 0) setChart([2, 3, 3, 1, 3, 0, 0, 1, 4][card.rule ?? 0]);
    else
      setChart(
        id === 1 ? (card.layer === 2 ? 0 : 1) : card.layer === 2 ? 0 : 1,
      );
    setPart(next);
    setLayer(card.layer);
    setFocus(card.key);
    setFormulaOpen(true);
    change(p);
    const [v, angle, gravity] = p;
    stopAt(
      card.at * [shot(v, angle, gravity).T, period(v, gravity, angle), 3][id],
    );
  }
  function startDrill(j: number) {
    setExercise(j);
    choose(null);
    setTested(false);
    change(practice[j].params);
    stopAt();
    pick([2, 0, 2][id]);
    lock(0);
    setBase(null);
    setScaleChanged(false);
  }
  function move(next: number) {
    if (!canVisit(next)) return;
    const carry = mode === 2 && next === 3;
    setStage(next);
    setFree(false);
    setFormulaOpen(true);
    setPart(0);
    lock(0);
    setBase(null);
    setScaleChanged(false);
    if (!carry) {
      setChart(0);
      change(defaults[id]);
      stopAt();
      orbit.current?.reset();
    }
    pick(next === 3 || next === 7 || next === 8 ? focusIndex : 0);
    if (next === 4 || next === 5) gotoPart(0, next === 5);
    if (next === 6) startDrill(0);
    if (next === 3 && id === 2) stopAt(3);
    showWorkspace();
  }
  function toggle() {
    setFormulaOpen(true);
    setScaleChanged(false);
    if (!free) {
      lesson.current = {
        chart,
        parameters,
        t,
        layer,
        focus,
        locked,
        reference,
        slow,
      };
      setChart(0);
      change(experiments[id]);
      pick(0);
      stopAt();
      lock(0);
      setBase(null);
    } else if (lesson.current) {
      const prev = lesson.current;
      setChart(prev.chart);
      change(prev.parameters);
      setLayer(prev.layer);
      setFocus(prev.focus);
      stopAt(prev.t);
      lock(prev.locked);
      setBase(prev.reference);
      setSlow(prev.slow);
    }
    setFree(!free);
    orbit.current?.reset();
    showWorkspace();
  }
  function update(next: Params, j: number) {
    change(next);
    stopAt();
    if (id === 0) {
      setScaleChanged(metresPerUnit(...parameters) !== metresPerUnit(...next));
      if (locked && metresPerUnit(...next) > locked) {
        lock(0);
        setBase(null);
      }
    }
    if (free)
      pick(
        [
          [1, 0, 3, 2],
          [0, 1, 3],
          [1, 1],
        ][id][j],
      );
    if (free || trial)
      setFocus(
        (
          [
            ["v₀", "θ", "g", "y₀"],
            ["L", "θ", "g"],
            ["f", "d"],
          ] as SymbolKey[][]
        )[id][j],
      );
  }
  function edit(j: number, value: number) {
    const next: Params = [...parameters];
    next[j] = value;
    update(next, j);
  }
  function perform() {
    const next: Params = [...drill.params];
    next[drill.field] = drill.target;
    update(next, drill.field);
    if (id === 0) {
      lock(Math.max(metresPerUnit(...drill.params), metresPerUnit(...next)));
      setBase(drill.params);
    }
    setTested(true);
    setPractised(true);
    run(true);
    showWorkspace();
  }
  useEffect(() => {
    if (!running || end || !watching || !canPlay) return;
    let last = performance.now(),
      handle = 0,
      cursor = t;
    const stops = observation
      ? [
          [frame.ball.apex, duration],
          [duration / 4, duration / 2, duration],
          [1.5, 3],
        ][id]
      : [];
    function step(now: number) {
      const dt = (now - last) / 1000;
      if (dt >= 1 / (economy ? 20 : 30)) {
        last = now;
        const next = cursor + Math.min(0.15, dt) * (slow ? 0.25 : 1);
        const hit = stops.find((s) => s > cursor + 1e-8 && s <= next);
        if (hit !== undefined) {
          stopAt(hit);
          return;
        }
        cursor = id === 1 ? next : Math.min(duration, next);
        seek(cursor);
      }
      handle = requestAnimationFrame(step);
    }
    handle = requestAnimationFrame(step);
    return () => cancelAnimationFrame(handle);
  }, [
    running,
    end,
    watching,
    duration,
    id,
    slow,
    canPlay,
    observation,
    frame.ball.apex,
  ]);

  useEffect(() => {
    if (!full) return;
    const close = () => {
      if (!document.fullscreenElement) {
        setFull(false);
        project(false);
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFull(false);
        project(false);
      }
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
      project(false);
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
      l("Góc ném", "Launch angle") + " θ",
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
      [0, 90, 1],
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
  if (id === 0) {
    labels.push(l("Độ cao đầu", "Release height") + " y₀");
    params.push([0, 20, 0.5]);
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
      "Gốc tọa độ trên mặt đất, ngay dưới điểm thả. Bỏ qua không khí, coi bóng là chất điểm và trọng trường đều. Chiều dương sang phải và lên trên. y là độ cao so với đất, độ dời đứng bằng y − y₀. Khi ném từ trên cao, giải y = 0 và lấy nghiệm dương cho thời gian chạm đất. Khi ném ngang từ mặt đất, thời gian bay bằng 0.",
      "The origin is on the ground below release. Treat the ball as a point in uniform gravity without drag. Right and up are positive. Height y is measured from ground. Vertical displacement is y − y₀. For raised launches solve y = 0 and take the positive root. A horizontal launch at ground level has zero flight time.",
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
  const metric = (p: Params) => {
    const v = measured(id, p);
    return v === null ? "—" : n(v) + [" m", " s", "×"][id];
  };
  const which = drill.field;
  const modified = tested && parameters[which] !== drill.target;
  const rule = study ? page.rule : trial && tested && id === 0 ? 7 : undefined;
  const more = study && part < steps.length - 1;
  const note = [
    l(
      "Bóng 0,6 kg. Bỏ qua lực cản, g không đổi. Mũi tên được thu phóng để chỉ hướng. ",
      "Ball mass 0.6 kg. No drag, constant g. Arrows are rescaled to illustrate direction. ",
    ) +
      (h > 0
        ? l(
            "Điểm ném cao hơn mặt đất. Dùng nghiệm dương của y = 0.",
            "Raised launch. Use the positive root of y = 0.",
          )
        : l(
            "Ném và rơi ở cùng độ cao.",
            "Release and landing at equal heights.",
          )),
    l(
      "Vật m = 1 kg, bỏ qua ma sát. Độ dài mũi tên được thu phóng. T₀ dùng cho góc nhỏ. Chu kỳ theo biên độ T",
      "Mass m = 1 kg, no friction. Arrows are rescaled. T₀ assumes a small angle. Amplitude-dependent period T",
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
    mode === 0
      ? task.situation
      : mode === 1
        ? task.predict
        : trial && tested && !modified
          ? (choice === drill.correct
              ? l("Đúng rồi. ", "Correct. ")
              : l(
                  "Hãy so sánh với dự đoán. ",
                  "Compare with your prediction. ",
                )) + drill.why
          : observation && t === 0
            ? task.watch
            : guide(
                frame,
                layer,
                l,
                (trial && tested) ||
                  (free && a !== experiments[id][0] && t === 0),
              );
  const env =
    g === 9.81
      ? l("Trái Đất", "Earth")
      : g === 1.62
        ? l("Mặt Trăng", "Moon")
        : g === 3.71
          ? l("Sao Hỏa", "Mars")
          : l("Tùy chỉnh", "Custom");
  const timeline =
    id === 2 ? Math.round(100 * frame.fraction) + "%" : n(t) + " s";
  const screenText = preview
    ? task.situation
    : observation && id === 2 && t < 3
      ? text
      : [
          title,
          text,
          timeline,
          ...(id === 1
            ? [
                `S ${n(frame.pend.tension)} N, P ${local(g)} N, Fₜ ${n(frame.pend.tangent)} N, v ${n(Math.abs(frame.pend.v))} m/s, a ${n(Math.hypot(...frame.pend.acceleration))} m/s²`,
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
    <section className="experiment" data-stage={mode}>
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
      <div
        ref={theater}
        className={
          "theater" + (full ? " expanded" : "") + (present ? " presenting" : "")
        }
      >
        <div className="lesson-grid" ref={grid}>
          <Lessons
            id={id}
            stage={stage}
            free={free}
            steps={stages}
            canVisit={canVisit}
            goal={task.goals[stage < 4 ? 0 : stage < 5 ? 1 : 2]}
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
                {preview
                  ? l("Khởi động", "Warm-up")
                  : l("Mô phỏng", "Simulation")}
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
                className="present"
                aria-label={l("Trình chiếu", "Present lesson")}
                title={l("Trình chiếu", "Present lesson")}
                aria-pressed={present}
                onClick={() => {
                  project(!present);
                  if (!full) fullscreen();
                }}
              >
                <Presentation />
              </button>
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
                if (!canPlay && !["f", "F"].includes(e.key)) return;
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
                intro={preview || observation}
                split={split}
                comparison={reference}
              />
            </div>
            {id === 0 && !preview && (
              <div className="shot-scale">
                <span>
                  {locked
                    ? l("Cố định", "Fixed")
                    : scaleChanged
                      ? l("Đã đổi tỉ lệ", "Rescaled")
                      : l("Tự căn", "Auto")}{" "}
                  · {n(frame.gridStep * 2)} m/{l("vạch", "tick")}
                </span>
                <span>
                  {env} · {local(g)} m/s²
                </span>
              </div>
            )}
            {split && <Parts m={frame} l={l} />}
            {(free || (mode === 3 && id !== 0)) && (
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
            {preview ? (
              <div className="invitation">
                <span>{l("Thử nghĩ", "Imagine")}</span>
                {task.situation}
              </div>
            ) : (
              <>
                <div className="actions">
                  <button
                    className="play"
                    disabled={!canPlay}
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
                    disabled={!canPlay}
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
                    disabled={!canPlay}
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
                {canPlay && (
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
                {(observation || (mode === 3 && id === 2)) && (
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
              </>
            )}
          </div>
          <div className="graph-slot" hidden={preview} ref={graph.ref}>
            {!preview && (
              <Graph
                m={frame}
                l={l}
                index={chart}
                setIndex={setChart}
                showLoss={study && rule === 4}
                onSeek={stopAt}
                onDistance={
                  id === 2 &&
                  (free ||
                    observation ||
                    mode === 3 ||
                    (trial && tested && which === 1))
                    ? (value) => {
                        edit(1, value);
                        if (observation) stopAt(3);
                      }
                    : undefined
                }
              />
            )}
          </div>
          <Splitter container={grid} l={l} />
          <div
            className={"lesson-side" + (trial && tested ? " tested" : "")}
            aria-label={heading}
            role="region"
            tabIndex={0}
          >
            <div className="inspector-title" aria-live="polite">
              <Compass size={18} />
              {heading}
            </div>
            {!free && stage === 0 && (
              <h2 className="everyday desktop-question">{questions(l)[id]}</h2>
            )}
            {mode === 0 && <Objectives task={task} l={l} />}
            {mode === 1 && (
              <Predict task={task} l={l} choice={prediction} choose={predict} />
            )}
            {observation && (
              <>
                <div className="watch">
                  {l("Em đã chọn", "Your prediction")} ·{" "}
                  {task.guesses[prediction!]}
                  <p>{task.feedback[prediction!]}</p>
                </div>
                <p className="muted">
                  {l(
                    "Nhấn Chạy để đến mốc kế tiếp. Quan sát rồi nhấn tiếp.",
                    "Press Play. The scene pauses at key events. Press again to continue.",
                  )}
                </p>
              </>
            )}
            {mode === 5 && (
              <div className="example">
                {task.example}
                <button
                  className="example-time"
                  onClick={() => {
                    gotoPart(part);
                    showWorkspace();
                  }}
                >
                  <RotateCcw size={14} />
                  {l("Xem mốc của phép tính", "Show calculation instant")}
                </button>
              </div>
            )}
            {study && (
              <Book
                l={l}
                steps={steps}
                step={part}
                open={(j) => {
                  gotoPart(j);
                  showWorkspace();
                }}
              />
            )}
            {trial && (
              <div className="practice challenge-box">
                <div className="trials">
                  {practice.map((_, j) => (
                    <button
                      key={j}
                      onClick={() => startDrill(j)}
                      aria-pressed={j === exercise}
                    >
                      {l("Thử", "Try")} {j + 1}
                    </button>
                  ))}
                </div>
                <h3>{drill.question}</h3>
                {!tested ? (
                  <>
                    <Choices
                      choice={choice}
                      choose={choose}
                      options={drill.options}
                    />
                    <button
                      className="test-it"
                      disabled={choice === null}
                      onClick={perform}
                    >
                      {l("Thử dự đoán", "Test prediction")}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="compare">
                      {["R", "T", "M"][id]} · {metric(drill.params)} →{" "}
                      {metric(parameters)}
                    </div>
                    {modified && (
                      <button className="test-it" onClick={perform}>
                        {l("Trở về phép thử", "Restore trial")}
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
            {(free || observation || mode === 3 || (trial && tested)) && (
              <Teacher text={text} />
            )}
            {split && (
              <p className="muted">
                {l(
                  "Chấm xanh đi ngang đều vì không có lực ngang. Trọng lực làm chấm vàng đổi chiều. Kéo thời gian và tìm giao hai đường dóng. Đó là vị trí bóng. Mỗi chấm nhỏ ứng với một khoảng thời gian bằng nhau.",
                  "Blue advances evenly because no horizontal force acts. Gravity makes amber reverse. Scrub time and find the intersection of the guides. That is the ball. Small dots mark equal time intervals.",
                )}
              </p>
            )}
            {mode === 3 && id === 1 && (
              <p className="muted">
                {l(
                  "Dây dài hơn cho cung dài hơn. Cùng góc thả, lực kéo về như nhau nên góc đổi chậm hơn. Đổi lớp để thấy lực và năng lượng.",
                  "A longer rope traces a longer arc. At equal angles the same restoring force changes the angle more slowly. Switch layers to see forces and energy.",
                )}
              </p>
            )}
            {mode === 3 && id === 2 && (
              <p className="muted">
                {l(
                  "Trục chính đi qua tâm kính. F và F′ là hai tiêu điểm. Theo nét đứt ngược về phía vật để tìm ảnh ảo.",
                  "The axis passes through the centre. F and F′ are the foci. Follow dashed lines back toward the object to find a virtual image.",
                )}
              </p>
            )}
            {mode === 7 && (
              <Assessment a={answers} set={setAnswers} task={task} l={l} />
            )}
            {mode === 8 && (
              <Finish a={answers} move={move} task={task} l={l} id={id} />
            )}
            {mode === 3 && !split && (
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
            {(free || (trial && tested)) && (
              <aside aria-label={l("Thông số", "Parameters")}>
                <details open>
                  <summary className="param-heading">
                    <SlidersHorizontal />
                    {l("Thông số", "Parameters")}
                    <ChevronDown />
                  </summary>
                  {labels.map(
                    (s, j) =>
                      (free || j === which) && (
                        <label key={j}>
                          {s}
                          <strong>
                            {local(parameters[j])} {numUnit(j)}
                          </strong>
                          <input
                            aria-label={s}
                            aria-valuetext={
                              local(parameters[j]) + " " + numUnit(j)
                            }
                            type="range"
                            style={{
                              backgroundSize:
                                (100 * (parameters[j] - params[j][0])) /
                                  (params[j][1] - params[j][0]) +
                                "% 4px,100% 4px",
                            }}
                            min={params[j][0]}
                            max={params[j][1]}
                            step={params[j][2]}
                            value={parameters[j]}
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
                  {free && id === 0 && (
                    <>
                      <button
                        className="lock-scale"
                        aria-pressed={!!locked}
                        onClick={() => {
                          if (locked) {
                            lock(0);
                            setBase(null);
                          } else {
                            lock(metresPerUnit(...parameters));
                            setBase(parameters);
                          }
                        }}
                      >
                        {locked
                          ? l("Bỏ cố định tỉ lệ", "Release scale")
                          : l("Giữ tỉ lệ để so sánh", "Lock scale to compare")}
                      </button>
                      <p className="muted">
                        {locked
                          ? l(
                              "Nét mờ là lần ném trước. Tự căn lại khi vượt khung.",
                              "Faint trace shows the previous shot. Auto-fit resumes outside this frame.",
                            )
                          : l(
                              "Giữ tỉ lệ ở quỹ đạo lớn rồi thử quỹ đạo nhỏ hơn.",
                              "Lock the larger flight first, then try a smaller one.",
                            )}
                      </p>
                    </>
                  )}
                </details>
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
                    select={(key) => {
                      setFocus(key);
                      if (key && innerWidth < 768) {
                        const scene = grid.current?.querySelector(".stage");
                        if ((scene?.getBoundingClientRect().top ?? 0) < 0)
                          scene?.scrollIntoView({ block: "start" });
                      }
                    }}
                    rule={rule}
                    single={study}
                    tension={page.key === "S"}
                    product={mode === 5}
                  />
                </div>
              </div>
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
                            "Tỉ lệ ngang và đứng như nhau trong mặt phẳng mô phỏng. Hình bóng chỉ đánh dấu vị trí.",
                            "Both axes have the same world scale. Ball size is illustrative.",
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
                        <Equations id={id} a={a} b={b} g={g} h={h} en={en} />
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
                  onClick={() => {
                    if (study && part > 0) {
                      gotoPart(part - 1);
                      showWorkspace();
                    } else move(stage - 1);
                  }}
                >
                  <ChevronLeft />
                  {l("Trước", "Previous")}
                </button>
                {stage === 8 ? (
                  <a className="btn ghost" href={routes[1]}>
                    {l("Thư viện", "Library")}
                  </a>
                ) : (
                  <button
                    className="next"
                    disabled={blocked}
                    onClick={() => {
                      if (more) {
                        gotoPart(part + 1);
                        showWorkspace();
                      } else move(stage + 1);
                    }}
                  >
                    {more ? l("Phần tiếp", "Next part") : stages[stage + 1]}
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
