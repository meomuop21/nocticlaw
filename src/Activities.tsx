import {
  Check,
  ArrowRight,
  Clock3,
  GraduationCap,
  Telescope,
  Lightbulb,
} from "lucide-react";
import { colors, n, local, type Frame, type Translate } from "./model";
import { type Course, type Step } from "./course";
import { grade, score, type Answers } from "./assessment";
import { routes } from "./routes";
type Props = { task: Course; l: Translate };
export function Objectives({ task, l }: Props) {
  return (
    <div className="overview">
      <div className="meta">
        <span>
          <GraduationCap />
          {task.level}
        </span>
        <span>
          <Clock3 /> ~{task.duration} {l("phút", "min")}
        </span>
      </div>
      <h3>{l("Sau bài này, em có thể", "By the end you can")}</h3>
      <ul>
        {task.goals.map((goal) => (
          <li key={goal}>
            <Check />
            {goal}
          </li>
        ))}
      </ul>
      <p>
        <strong>{l("Cần biết trước", "Before you start")}</strong> {task.need}
      </p>
    </div>
  );
}
export function Choices({
  options,
  choice,
  choose,
}: {
  options: string[];
  choice: number | null;
  choose: (j: number) => void;
}) {
  return (
    <div className="choices">
      {options.map((v, i) => (
        <button key={i} aria-pressed={choice === i} onClick={() => choose(i)}>
          <span>{"ABC"[i]}</span>
          {v}
        </button>
      ))}
    </div>
  );
}
export function Predict({
  task,
  l,
  choice,
  choose,
}: Props & { choice: number | null; choose: (j: number) => void }) {
  return (
    <div className="predict challenge-box">
      <h3>{task.predict}</h3>
      <Choices options={task.guesses} choice={choice} choose={choose} />
      <p className="muted" role="status">
        {choice === null
          ? l(
              "Chọn một dự đoán để mở thí nghiệm. Không tính điểm.",
              "Pick a prediction to unlock the experiment. This is ungraded.",
            )
          : l(
              "Đã ghi dự đoán. Giờ hãy kiểm chứng bằng hình.",
              "Prediction noted. Now test it in the scene.",
            )}
      </p>
    </div>
  );
}
export function Parts({ m, l }: { m: Frame; l: Translate }) {
  const {
    ball: { x, y, R, H, vx, vy },
  } = m;
  return (
    <div className="parts">
      <div style={{ color: colors.x }}>
        <strong>{l("Chỉ đi ngang", "Horizontal only")}</strong>
        <svg viewBox="0 0 170 50" aria-hidden="true">
          <path stroke="currentColor" d="M9 25H161" />
          {Array.from({ length: 9 }, (_, j) => (
            <circle
              key={j}
              cx={9 + j * 19}
              cy={25}
              r="2.6"
              fill="currentColor"
            />
          ))}
          <circle
            data-ghost="x"
            cx={9 + (152 * x) / (R || 1)}
            cy={25}
            r={6}
            fill="currentColor"
            stroke="#fff"
          />
        </svg>
        <span>x = {n(x)} m</span>
        <span>vₓ = {n(vx)} m/s</span>
      </div>
      <div style={{ color: colors.y }}>
        <strong>{l("Chỉ lên xuống", "Vertical only")}</strong>
        <svg viewBox="0 0 170 50" aria-hidden="true">
          <path stroke="currentColor" d="M85 6V44" />
          {Array.from({ length: 5 }, (_, j) => (
            <circle
              key={j}
              cx={85}
              cy={6 + 38 * (j / 4) ** 2}
              r="2.4"
              fill="currentColor"
            />
          ))}
          <circle
            data-ghost="y"
            cy={44 - (38 * y) / (H || 1)}
            cx={85}
            r={6}
            fill="currentColor"
            stroke="#fff"
          />
        </svg>
        <span>y = {n(y)} m</span>
        <span>vᵧ = {n(vy)} m/s</span>
      </div>
    </div>
  );
}
export function Book({
  steps,
  step,
  open,
  l,
}: {
  steps: Step[];
  step: number;
  open: (i: number) => void;
  l: Translate;
}) {
  return (
    <div className="book">
      <div>
        <button
          disabled={step === 0}
          onClick={() => open(step - 1)}
          aria-label={l("Phần trước", "Previous part")}
        >
          ←
        </button>
        <b>
          {step + 1}/{steps.length} · {steps[step].name}
        </b>
        <button
          className="part-next"
          aria-label={l("Phần tiếp", "Next part")}
          disabled={step === steps.length - 1}
          onClick={() => open(step + 1)}
        >
          →
        </button>
      </div>
      <p>{steps[step].why}</p>
    </div>
  );
}
export function Assessment({
  a,
  set,
  task,
  l,
}: Props & { a: Answers; set: (a: Answers) => void }) {
  const feedback = {
    number: l(
      "Nhập một số, dùng dấu phẩy hoặc chấm thập phân. Chọn đơn vị riêng.",
      "Enter a number with a decimal point or comma. Choose the unit separately.",
    ),
    unit: l(
      "Kiểm tra thứ nguyên và đơn vị trong đề. Cần tìm thời gian hay độ dài?",
      "Check the units given. Do you need a time or a distance?",
    ),
    retry: l("Chưa khớp. ", "Try again. ") + task.hint,
    pass: l("Chính xác. ", "Correct. ") + task.solution,
  };
  return (
    <div className="assessment challenge-box">
      <h3>1 · {task.quiz}</h3>
      <Choices
        options={task.options}
        choice={a.concept}
        choose={(concept) =>
          set({ ...a, concept, firstConcept: a.firstConcept ?? concept })
        }
      />
      <p role="status">
        {a.concept !== null && (
          <>
            <b>
              {a.concept === task.correct
                ? l("Đúng rồi. ", "Correct. ")
                : l("Thử lại nhé. ", "Try again. ")}
            </b>
            {task.reasons[a.concept]}
          </>
        )}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const result = grade(a.input, a.unit, task);
          set({
            ...a,
            result,
            firstNumeric:
              a.firstNumeric ??
              (result === "number" || !a.unit ? null : result === "pass"),
          });
        }}
      >
        <h3>2 · {task.number}</h3>
        <div className="answer">
          <input
            inputMode="decimal"
            aria-label={l("Đáp số", "Answer")}
            value={a.input}
            onChange={(e) => set({ ...a, input: e.target.value, result: null })}
          />
          <select
            aria-label={l("Đơn vị", "Unit")}
            value={a.unit}
            onChange={(e) => set({ ...a, unit: e.target.value, result: null })}
          >
            <option value="">{l("Đơn vị", "Unit")}</option>
            {["m", "s", "cm", "m/s"].map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
          <button className="test-it">{l("Chấm", "Check")}</button>
        </div>
        <p role="status">{a.result && feedback[a.result]}</p>
        <details>
          <summary>{l("Gợi ý", "Hint")}</summary>
          {task.hint} {l("Sai số cho phép", "Tolerance")} ±
          {local(task.tolerance)} {task.unit}.
        </details>
      </form>
    </div>
  );
}
export function Finish({
  task,
  l,
  a,
  move,
  id,
}: Props & { a: Answers; move: (j: number) => void; id: number }) {
  const stats = score(a, task.correct);
  return (
    <div className="finish overview">
      <h3>
        {stats.current === 2
          ? l("Em đã hoàn thành bài học!", "Lesson completed!")
          : l("Cùng xem lại", "Let's review")}
      </h3>
      <div className="meta">
        <span>
          {l("Lần đầu", "First try")} {stats.first}/2
        </span>
        <span>
          {l("Hiện tại", "Now")} {stats.current}/2
        </span>
      </div>
      <ul>
        {task.keys.map((k) => (
          <li key={k}>
            <Check />
            {k}
          </li>
        ))}
      </ul>
      <p className="recap">{task.recap}</p>
      <p>
        <Lightbulb />
        {task.myth}
      </p>
      <details>
        <summary>{l("Vận dụng", "Apply it")}</summary>
        <p>{task.apply}</p>
        <details>
          <summary>{l("Đối chiếu", "Check your work")}</summary>
          {task.applied}
        </details>
      </details>
      <p>
        {a.firstConcept !== task.correct
          ? l(
              "Ôn lại hiện tượng ở bước 4.",
              "Revisit the phenomenon in stage 4.",
            )
          : !a.firstNumeric
            ? l(
                "Làm lại ví dụ ở bước 6 để luyện đơn vị và phép tính.",
                "Repeat the worked example in stage 6 to practise units and arithmetic.",
              )
            : l(
                "Thử giải với bộ thông số khác trong chế độ Tự do.",
                "Try solving for different values in Free mode.",
              )}
      </p>
      <button className="btn ghost" onClick={() => move(7)}>
        {l("Xem lại bài kiểm tra", "Review answers")}
      </button>
      <a className="next" href={routes[4 + ((id + 1) % 3)]}>
        <Telescope />
        {l("Bài tiếp", "Next")} ·{" "}
        {
          [
            l("Con lắc đơn", "Pendulum"),
            l("Kính lúp", "Lens"),
            l("Ném xiên", "Projectile"),
          ][id]
        }
        <ArrowRight />
      </a>
    </div>
  );
}
