import { n, type Frame, type Translate } from "./model";
import { Check, ArrowRight } from "lucide-react";
export function activity(id: number, l: Translate) {
  return [
    {
      intro: l(
        "Hãy tưởng tượng em vừa ném bóng. Khi tay đã buông, điều gì khiến bóng quay xuống?",
        "Imagine taking a shot. What brings the ball back down after it leaves your hand?",
      ),
      observe: [
        l("Rời tay", "Release"),
        l("Đỉnh", "Apex"),
        l("Trở lại", "Return"),
      ],
      trial: l(
        "Giữ nguyên góc ném. Tăng tốc độ từ 10 lên 20 m/s, tầm xa R thay đổi thế nào?",
        "At the same angle, double the speed from 10 to 20 m/s. What happens to the range R?",
      ),
      choices: [l("Gấp đôi", "Doubles"), l("Gấp bốn", "Quadruples")],
      answer: 1,
      target: 20,
      why: l(
        "Vận tốc ngang và thời gian bay cùng gấp đôi. Nhân hai đại lượng này, tầm xa gấp bốn.",
        "Both horizontal velocity and time in the air double. Multiplying them gives four times the range.",
      ),
      quiz: l(
        "Ở đỉnh quỹ đạo, vì sao bóng vẫn đi về phía trước?",
        "Why does the ball keep moving forward at the top?",
      ),
      options: [
        l("Không có lực theo phương ngang", "There is no horizontal force"),
        l("Trọng lực ngừng tác dụng", "Gravity switches off"),
        l("Bàn tay vẫn đẩy bóng", "The hand keeps pushing"),
      ],
      correct: 0,
      reason: l(
        "Trọng lực vẫn kéo xuống. Chỉ vᵧ bằng 0 tại đỉnh. Không có lực ngang nên vₓ vẫn như lúc rời tay.",
        "Gravity still pulls down. Only vertical velocity is zero at the top. With no horizontal force, vₓ stays at its launch value.",
      ),
    },
    {
      intro: l(
        "Thay ghế xích đu bằng một quả nặng. Hãy đo thời gian đi từ một bên sang bên kia rồi trở lại. Đó là một chu kỳ.",
        "Replace the swing seat with a bob. Time a trip to the other side and back. That is one period.",
      ),
      observe: [
        l("Thả tay", "Release"),
        l("Qua đáy", "Bottom"),
        l("Đổi chiều", "Turn"),
      ],
      trial: l(
        "Cùng góc thả 5°, tăng dây từ 0,5 m lên 2 m. Một vòng mất bao lâu so với trước?",
        "At 5°, lengthen the rope from 0.5 m to 2 m. How does the period change?",
      ),
      choices: [l("Gấp đôi", "Doubles"), l("Gấp bốn", "Quadruples")],
      answer: 0,
      target: 2,
      why: l(
        "Dây dài gấp bốn, chu kỳ gấp hai vì √4 = 2. “Chậm” ở đây nghĩa là mất nhiều thời gian hơn cho mỗi vòng.",
        "Four times the length doubles the period because √4 = 2. Slower here means more time per cycle.",
      ),
      quiz: l(
        "Bỏ qua ma sát, lúc nào quả nặng chạy nhanh nhất?",
        "Without friction, where is the bob fastest?",
      ),
      options: [
        l("Ở hai đầu cung", "At either end"),
        l("Khi qua đáy", "At the bottom"),
        l("Tốc độ luôn như nhau", "Speed is constant"),
      ],
      correct: 1,
      reason: l(
        "Ở hai đầu, vật dừng để đổi chiều. Khi đi xuống, thế năng chuyển thành động năng. Động năng lớn nhất ở đáy.",
        "At each end it stops to turn. On the way down, potential energy becomes kinetic energy, which peaks at the bottom.",
      ),
    },
    {
      intro: l(
        "Nhìn chữ F màu xanh qua kính. Chữ hồng là ảnh. Vì sao em thấy ảnh ở nơi không có chữ thật?",
        "Look at the teal F through the glass. Pink shows its image. Why do you see a letter where there is none?",
      ),
      observe: [
        l("Trong F", "Inside"),
        l("Tại F", "At focus"),
        l("Ngoài F", "Beyond"),
      ],
      trial: l(
        "Kính có f = 10 cm. Dịch chữ từ 6 cm ra 15 cm. Ảnh sẽ thế nào?",
        "With f = 10 cm, move the letter from 6 cm to 15 cm. What image will form?",
      ),
      choices: [
        l("Ảo, cùng chiều", "Virtual, upright"),
        l("Thật, đảo ngược", "Real, inverted"),
      ],
      answer: 1,
      target: 15,
      why: l(
        "Khi d vượt f, các tia ló cắt nhau bên kia kính. Ảnh thật có M âm vì đỉnh ảnh nằm dưới trục.",
        "Once d exceeds f, rays meet beyond the lens. M is negative because the image tip falls below the axis.",
      ),
      quiz: l(
        "Muốn thấy chữ lớn hơn và cùng chiều qua kính lúp, em đặt chữ ở đâu?",
        "Where should you put the letter for a larger, upright image?",
      ),
      options: [
        l("Ngay tiêu điểm", "At the focus"),
        l("Xa hơn tiêu điểm", "Beyond the focus"),
        l("Giữa kính và tiêu điểm", "Between lens and focus"),
      ],
      correct: 2,
      reason: l(
        "Khi d < f, tia ló phân kỳ. Đường kéo dài của chúng gặp nhau ở ảnh ảo cùng chiều và lớn hơn vật.",
        "When d < f, outgoing rays spread. Their backward extensions meet in a larger upright virtual image.",
      ),
    },
  ][id];
}
export function Challenge({
  m,
  l,
  quiz,
  choice,
  choose,
  test,
  done,
  baseline,
}: {
  m: Frame;
  l: Translate;
  quiz: boolean;
  choice: number | null;
  choose: (i: number) => void;
  test: () => void;
  done: boolean;
  baseline: number;
}) {
  const task = activity(m.id, l);
  const correct = choice === (quiz ? task.correct : task.answer);
  const modified = done && (m.id === 2 ? m.b : m.a) !== task.target;
  const result = [
    n(m.ball.R) + " m",
    n(m.duration) + " s",
    m.opt.m === null ? "∞" : n(m.opt.m!) + "×",
  ][m.id];
  return (
    <div className="challenge-box">
      {!done && (
        <>
          {" "}
          <h3>{quiz ? task.quiz : task.trial}</h3>
          <div className="choices">
            {(quiz ? task.options : task.choices).map((s, i) => (
              <button
                key={i}
                aria-pressed={choice === i}
                onClick={() => choose(i)}
              >
                {s}
              </button>
            ))}
          </div>
        </>
      )}{" "}
      {choice !== null && !quiz && !done && (
        <button className="test-it" onClick={test}>
          {l("Thử dự đoán", "Test prediction")}
          <ArrowRight size={17} />
        </button>
      )}
      {!quiz && done && (
        <div
          className="compare"
          aria-label={l("So sánh trước và sau", "Before and after")}
        >
          {["R", "T", "M"][m.id]} · {n(baseline)}
          {[" m", " s", "×"][m.id]} → {result}
        </div>
      )}
      <div role="status">
        {modified && (
          <button className="test-it" onClick={test}>
            {l("Trở về phép thử", "Restore trial")}
          </button>
        )}
        {choice !== null && quiz && (
          <>
            <b className="flex items-center gap-1">
              {correct ? (
                <>
                  <Check size={17} />
                  {l("Đúng rồi!", "That's right!")}
                </>
              ) : (
                l("Thử suy nghĩ lại.", "Think it over.")
              )}
            </b>
            {task.reason}
          </>
        )}
      </div>
    </div>
  );
}
