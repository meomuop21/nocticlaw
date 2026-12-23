import { useEffect, useState, type RefObject } from "react";
import {
  ListChecks,
  ChevronDown,
  ArrowUpRight,
  GripVertical,
  BookOpen,
  SlidersHorizontal,
  CircleDot,
  Timer,
  ScanSearch,
} from "lucide-react";
import { routes } from "./routes";
import type { Translate } from "./model";

type RailProps = {
  id: number;
  stage: number;
  goal: string;
  canVisit: (n: number) => boolean;
  steps: string[];
  free: boolean;
  move: (next: number) => void;
  toggle: () => void;
  l: Translate;
};
export function Lessons({
  id,
  stage,
  steps,
  goal,
  canVisit,
  free,
  move,
  toggle,
  l,
}: RailProps) {
  const [open, expand] = useState(false);
  const topics = [
    l("Ném xiên", "Projectile"),
    l("Con lắc đơn", "Pendulum"),
    l("Kính lúp", "Magnifying glass"),
  ];
  const lead = free ? l("Tự do", "Free mode") : steps[stage];
  return (
    <section
      className={"rail" + (open ? " is-open" : "")}
      aria-label={l("Tiến trình bài học", "Lesson progress")}
    >
      <button
        className="rail-trigger"
        aria-controls="steps"
        aria-expanded={open}
        onClick={() => expand(!open)}
      >
        <ListChecks />
        {lead}
        <span>
          {stage + 1}/{steps.length}
        </span>
        <span className="mini-meter">
          {steps.map((name, j) => (
            <i key={name} className={j <= stage ? "filled" : ""} />
          ))}
        </span>
        <ChevronDown />
      </button>
      <div className="rail-body" id="steps">
        <div className="rail-card">
          <div className="rail-title">
            <ListChecks size={18} />
            {l("Bài học", "Lesson")}
            <span>
              {stage + 1}/{steps.length}
            </span>
          </div>
          <div className="rail-meter">
            <i style={{ width: ((stage + 1) * 100) / steps.length + "%" }} />
          </div>
          <p className="rail-goal">{goal}</p>
          <ol>
            {steps.map((s, j) => (
              <li key={j}>
                <button
                  className="step-link"
                  disabled={!canVisit(j)}
                  aria-current={!free && stage === j ? "step" : undefined}
                  onClick={() => {
                    if (free && j === stage) toggle();
                    else if (free || j !== stage) move(j);
                    expand(false);
                  }}
                >
                  <span>{j + 1}</span>
                  {s}
                </button>
              </li>
            ))}
          </ol>
          <button
            className="rail-free"
            aria-pressed={free}
            onClick={() => {
              toggle();
              expand(false);
            }}
          >
            {free ? <BookOpen /> : <SlidersHorizontal />}
            {free
              ? l("Học từng bước", "Guided lesson")
              : l("Thử tự do", "Explore freely")}
          </button>
        </div>
        <div className="rail-other">
          <h2>{l("Thí nghiệm khác", "More lessons")}</h2>
          {topics.map((name, j) => {
            const Icon = [CircleDot, Timer, ScanSearch][j];
            return j === id ? null : (
              <a key={j} href={routes[4 + j]}>
                <Icon size={16} />
                {name}
                <ArrowUpRight size={15} />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Splitter({
  container,
  l,
}: {
  container: RefObject<HTMLDivElement | null>;
  l: Translate;
}) {
  const [[size, limit], setBounds] = useState([340, 520]);
  useEffect(() => {
    const grid = container.current!;
    const side = grid.querySelector<HTMLElement>(".lesson-side")!;
    const observer = new ResizeObserver(() => {
      if (!matchMedia("(min-width: 1024px)").matches) return;
      const width = side.offsetWidth;
      const max = Math.min(520, Math.round(grid.clientWidth * 0.36));
      setBounds((prev) =>
        prev[0] === width && prev[1] === max ? prev : [width, max],
      );
    });
    observer.observe(grid);
    observer.observe(side);
    return () => observer.disconnect();
  }, [container]);
  const resize = (px: number) => {
    const clamped = Math.round(
      Math.max(286, Math.min(520, px, container.current!.clientWidth * 0.36)),
    );
    container.current!.style.setProperty("--inspector", clamped + "px");
  };
  return (
    <div
      className="splitter"
      role="separator"
      aria-label={l("Đổi chiều rộng bảng bên phải", "Resize right panel")}
      aria-orientation="vertical"
      tabIndex={0}
      aria-valuenow={size}
      aria-valuetext={size + " px"}
      aria-valuemin={286}
      aria-valuemax={limit}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          resize(container.current!.getBoundingClientRect().right - e.clientX);
      }}
      onDoubleClick={() => {
        container.current!.style.removeProperty("--inspector");
      }}
      onKeyDown={(e) => {
        const width = container
          .current!.querySelector(".lesson-side")!
          .getBoundingClientRect().width;
        const sizes: Record<string, number> = {
          ArrowLeft: width + 20,
          ArrowRight: width - 20,
          Home: 520,
          End: 286,
        };
        if (Object.hasOwn(sizes, e.key)) {
          e.preventDefault();
          resize(sizes[e.key]);
        }
      }}
    >
      <GripVertical size={16} />
    </div>
  );
}
