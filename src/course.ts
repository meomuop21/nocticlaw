import type { Translate, SymbolKey } from "./model";
import { shot, lens, period } from "./physics";
export type Params = [number, number, number, number];
export const defaults: Params[] = [
  [10, 54, 9.81, 0],
  [2, 35, 9.81, 0],
  [10, 6, 9.81, 0],
];
export const examples: Params[] = [
  [20, 30, 10, 0],
  [1, 5, 9.81, 0],
  [10, 15, 9.81, 0],
];
export const stageNames = (l: Translate) => [
  l("Mục tiêu", "Objectives"),
  l("Dự đoán", "Predict"),
  l("Quan sát", "Observe"),
  l("Tìm hiểu", "Understand"),
  l("Công thức", "Equations"),
  l("Ví dụ mẫu", "Worked example"),
  l("Thực hành", "Practice"),
  l("Kiểm tra", "Knowledge check"),
  l("Tổng kết", "Summary"),
];
export function course(id: number, l: Translate) {
  return [
    {
      level: l("Gợi ý lớp 10", "Suggested grade 10"),
      duration: 25,
      need: l(
        "Đọc trục số, nhân chia và biết sin, cos của một góc trong tam giác vuông.",
        "Number lines, multiplication, division and sine and cosine in a right triangle.",
      ),
      goals: [
        l(
          "Tách đường bay thành hai chuyển động.",
          "Separate flight into two motions.",
        ),
        l(
          "Đọc đồ thị để tìm lúc bóng đạt đỉnh.",
          "Read a graph to locate the peak.",
        ),
        l(
          "Tự tính độ cao, thời gian bay và tầm xa.",
          "Calculate peak height, flight time and range.",
        ),
      ],
      situation: l(
        "Em ném bóng cho bạn. Bạn cần đứng cách em bao xa để đón bóng ở cùng độ cao?",
        "You throw a ball to a friend. How far away should they stand to catch it at release height?",
      ),
      predict: l(
        "Tay đã buông bóng. Bóng đang đi chếch lên, trọng lực kéo xuống. Đường bay tiếp theo có dạng nào?",
        "The ball leaves your hand moving forward and up. Gravity pulls down. What path will it take?",
      ),
      guesses: [
        l("Thẳng mãi theo hướng ném", "Straight along the throw"),
        l("Cong dần xuống", "Bends gradually down"),
        l("Lên thẳng rồi rơi tại chỗ", "Straight up and back"),
      ],
      feedback: [
        l(
          "Một đường thẳng cần hướng không đổi. Hãy xem trọng lực làm đổi phần chuyển động nào.",
          "A straight path needs a fixed direction. Which part of the motion does gravity change?",
        ),
        l(
          "Hãy tìm xem vì sao bóng không dừng hẳn ở đỉnh.",
          "Find out why the ball does not stop at the peak.",
        ),
        l(
          "Bóng đã có vận tốc ngang khi rời tay. Liệu có lực nào làm mất vận tốc ấy?",
          "The ball starts with sideways speed. What force could remove it?",
        ),
      ],
      watch: l(
        "Theo dõi bóng ở đỉnh. Bóng còn đi ngang không?",
        "Watch the peak. Is the ball still moving horizontally?",
      ),
      observe: [
        l("Rời tay", "Release"),
        l("Đỉnh", "Apex"),
        l("Chạm đất", "Landing"),
      ],
      example: l(
        "Ném từ mặt đất với tốc độ 20 m/s, góc 30°. Lấy g = 10 m/s² để tính nhẩm. Bóng bay bao lâu, cao và xa bao nhiêu?",
        "Launch at 20 m/s and 30° from ground level. Use g = 10 m/s² for easy arithmetic. Find time, peak height and range.",
      ),
      quiz: l(
        "Tại đỉnh của một cú ném xiên 30°, điều gì bằng 0?",
        "At the peak of a 30° throw, what is zero?",
      ),
      options: [
        l("Vận tốc ngang", "Horizontal velocity"),
        l("Vận tốc đứng", "Vertical velocity"),
        l("Gia tốc trọng trường", "Gravity"),
      ],
      correct: 1,
      reasons: [
        l(
          "Không có lực ngang, bóng vẫn đi tới với vận tốc ngang ban đầu.",
          "No horizontal force acts, so the original horizontal velocity remains.",
        ),
        l(
          "Vận tốc đứng đi qua 0 khi đổi từ đi lên sang đi xuống.",
          "Vertical velocity crosses zero between rising and falling.",
        ),
        l(
          "Trọng lực vẫn kéo xuống. Nhờ vậy bóng mới rơi trở lại.",
          "Gravity keeps pulling down. This is why the ball falls back.",
        ),
      ],
      number: l(
        "Bóng có vận tốc ngang 8 m/s trong 3 s bay. Tầm xa bằng bao nhiêu?",
        "Horizontal velocity is 8 m/s for 3 s of flight. Find the range.",
      ),
      unit: "m",
      value: 24,
      tolerance: 0.05,
      hint: l(
        "Mỗi giây bóng đi ngang 8 m. Tính quãng đường của 3 giây.",
        "Each second adds 8 m horizontally. Count three such intervals.",
      ),
      solution: "R = 8 m/s × 3 s = 24 m",
      keys: [
        l(
          "Không có lực ngang nên vận tốc ngang không đổi.",
          "With no horizontal force, horizontal velocity stays constant.",
        ),
        l(
          "Gia tốc hướng xuống làm vận tốc đứng giảm đều.",
          "Downward acceleration reduces vertical velocity steadily.",
        ),
        l(
          "Hai tọa độ tại cùng một thời điểm xác định một điểm trên đường bay.",
          "The two coordinates at one instant locate one point of flight.",
        ),
      ],
      recap: "x = vₓt · y = y₀ + vᵧ₀t − gt²/2 · R = vₓT",
      myth: l(
        "Ở đỉnh chỉ thành phần đứng bằng 0. Góc 45° cho tầm xa lớn nhất khi hai đầu cùng độ cao, cùng tốc độ và bỏ qua lực cản.",
        "Only vertical velocity vanishes at the peak of an oblique flight. 45° maximises range for equal heights, fixed speed and no drag.",
      ),
      apply: l(
        "Ném ngang từ độ cao 5 m với tốc độ 6 m/s. Nếu g = 10 m/s², bóng rơi xa chân bục bao nhiêu?",
        "Launch horizontally from 5 m at 6 m/s with g = 10 m/s². How far from the base does the ball land?",
      ),
      applied: "T = √(2 × 5 / 10) = 1 s · R = 6 × 1 = 6 m",
    },
    {
      level: l("Gợi ý THPT", "Upper secondary"),
      duration: 20,
      need: l(
        "Đo góc, căn bậc hai và khái niệm lực.",
        "Angles, square roots and forces.",
      ),
      goals: [
        l(
          "Nhận ra lực kéo xích đu về đáy.",
          "Identify what pulls a swing back.",
        ),
        l(
          "Theo dõi năng lượng khi đổi chiều.",
          "Trace energy at a turning point.",
        ),
        l(
          "Ước tính thời gian một chu kỳ.",
          "Estimate the time for a full cycle.",
        ),
      ],
      situation: l(
        "Hai chiếc xích đu có dây dài khác nhau. Em muốn mỗi lần đi về mất nhiều thời gian hơn.",
        "Two swings have different rope lengths. You want a longer round trip.",
      ),
      predict: l(
        "Cùng góc thả nhỏ, xích đu nào trở lại điểm xuất phát muộn hơn?",
        "At the same small release angle, which swing takes longer to return?",
      ),
      guesses: [
        l("Dây ngắn", "Short rope"),
        l("Cùng lúc", "Same time"),
        l("Dây dài", "Long rope"),
      ],
      feedback: [
        l(
          "Dây ngắn đi qua cung ngắn hơn. Theo dõi một vòng trọn vẹn.",
          "A short rope traces a shorter arc. Follow a full cycle.",
        ),
        l(
          "Góc bằng nhau nhưng độ dài cung khác nhau. Hãy thử đổi chiều dài.",
          "Equal angles can span different arc lengths. Try changing length.",
        ),
        l(
          "Kiểm chứng bằng cách đo thời gian một vòng.",
          "Check by timing one full cycle.",
        ),
      ],
      watch: l(
        "So sánh tốc độ khi thả, qua đáy và đổi chiều.",
        "Compare speeds at release, bottom and turn.",
      ),
      observe: [
        l("Thả tay", "Release"),
        l("Qua đáy", "Bottom"),
        l("Đổi chiều", "Turn"),
      ],
      example: l(
        "Dây dài 1 m, thả từ góc 5°, g = 9,81 m/s². Một vòng đi về mất bao lâu?",
        "A 1 m rope is released at 5° with g = 9.81 m/s². How long is one cycle?",
      ),
      quiz: l(
        "Khi nào ghế đạt tốc độ lớn nhất nếu bỏ qua ma sát?",
        "Without friction, when is the seat fastest?",
      ),
      options: [
        l("Ở điểm cao nhất", "At a high point"),
        l("Lúc qua đáy", "At the bottom"),
        l("Mọi lúc như nhau", "Constant speed"),
      ],
      correct: 1,
      reasons: [
        l(
          "Ở hai đầu ghế phải dừng để đổi chiều.",
          "At either end the seat stops to reverse.",
        ),
        l(
          "Ở đáy, thế năng nhỏ nhất nên động năng lớn nhất.",
          "At the bottom potential energy is lowest, so kinetic energy peaks.",
        ),
        l(
          "Lực dọc cung làm ghế nhanh dần rồi chậm dần.",
          "The tangential force speeds the seat up and slows it down.",
        ),
      ],
      number: l(
        "Chu kỳ ban đầu là 1,5 s. Tăng chiều dài dây gấp 4, giữ nguyên góc nhỏ và trọng trường. Chu kỳ mới?",
        "The period is 1.5 s. Quadruple the length at the same small angle and gravity. Find the new period.",
      ),
      unit: "s",
      value: 3,
      tolerance: 0.03,
      hint: l(
        "Chu kỳ tỉ lệ với căn bậc hai của chiều dài.",
        "The period scales with the square root of length.",
      ),
      solution: l("T ≈ 1,5 × √4 = 3 s", "T ≈ 1.5 × √4 = 3 s"),
      keys: [
        l(
          "Một chu kỳ gồm cả lượt đi và lượt về.",
          "One cycle includes both directions.",
        ),
        l(
          "Trọng lực kéo xuống, lực căng hướng về trục.",
          "Weight pulls down and tension points to the pivot.",
        ),
        l(
          "Không ma sát, động năng và thế năng đổi qua lại.",
          "Kinetic and potential energies trade off without friction.",
        ),
      ],
      recap: "T₀ ≈ 2π√(L/g) · E = K + U",
      myth: l(
        "Tốc độ bằng 0 ở biên nhưng lực kéo về vẫn còn. Công thức T₀ chỉ gần đúng ở góc nhỏ.",
        "Zero speed at a turn does not mean zero restoring force. T₀ assumes small angles.",
      ),
      apply: l(
        "Dây ngắn đi 4 lần. Từ chu kỳ 2 s, chu kỳ mới xấp xỉ bao nhiêu?",
        "Quarter the length. If the period was 2 s, what is it now?",
      ),
      applied: "2 s / √4 = 1 s",
    },
    {
      level: l("Gợi ý cuối THCS", "Lower secondary"),
      duration: 18,
      need: l(
        "Tỉ số, phân số, số âm và đường thẳng.",
        "Ratios, fractions, negative numbers and straight lines.",
      ),
      goals: [
        l("Dựng ảnh bằng hai tia đặc biệt.", "Build an image with two rays."),
        l(
          "Phân biệt ảnh thật và ảnh ảo.",
          "Distinguish real and virtual images.",
        ),
        l(
          "Tính vị trí và độ phóng đại của ảnh.",
          "Calculate image position and magnification.",
        ),
      ],
      situation: l(
        "Em cần đọc một chữ nhỏ qua kính lúp. Nên đặt kính ở đâu?",
        "You need to read fine print. Where should you place the lens?",
      ),
      predict: l(
        "Chữ cách kính 6 cm, tiêu cự 10 cm. Em sẽ thấy gì?",
        "The letter is 6 cm from a lens of focal length 10 cm. What will you see?",
      ),
      guesses: [
        l("Lớn hơn, cùng chiều", "Larger and upright"),
        l("Nhỏ hơn, đảo ngược", "Smaller and inverted"),
        l("Không có ảnh", "No image"),
      ],
      feedback: [
        l(
          "Hãy thử lần ngược hai tia để tìm nơi em thấy ảnh.",
          "Trace both rays back to locate the apparent image.",
        ),
        l(
          "Chữ đang ở gần kính. Hãy tìm giao điểm của các đường kéo dài.",
          "The letter is near the lens. Look for the intersection of the extensions.",
        ),
        l(
          "Tia ló có thể không gặp nhau, nhưng mắt vẫn lần theo chúng.",
          "Even when outgoing rays diverge, your eyes can trace them back.",
        ),
      ],
      watch: l(
        "Theo dõi tia vàng trước rồi đến tia xanh. Chúng gặp nhau hay tách xa nhau?",
        "Follow the gold ray, then the blue. Do they meet or spread apart?",
      ),
      observe: [
        l("Trong F", "Inside"),
        l("Tại F", "At focus"),
        l("Ngoài F", "Beyond"),
      ],
      example: l(
        "Tiêu cự 10 cm. Chữ đặt cách kính 15 cm. Tìm vị trí, chiều và độ lớn ảnh.",
        "Focal length is 10 cm. Place the letter 15 cm away. Find image position, orientation and size.",
      ),
      quiz: l(
        "Muốn thấy chữ phóng to cùng chiều, em đặt chữ ở đâu?",
        "Where do you put the letter for a larger upright image?",
      ),
      options: [
        l("Tại tiêu điểm", "At the focus"),
        l("Ngoài tiêu cự", "Beyond the focus"),
        l("Giữa kính và tiêu điểm", "Between the lens and focus"),
      ],
      correct: 2,
      reasons: [
        l(
          "Tia ló song song khi vật ở tiêu điểm.",
          "Outgoing rays are parallel at the focus.",
        ),
        l(
          "Các tia gặp nhau bên kia kính, tạo ảnh thật đảo ngược.",
          "Rays meet beyond the lens, forming an inverted real image.",
        ),
        l(
          "Đường kéo dài gặp nhau ở ảnh ảo phóng to cùng chiều.",
          "Extensions meet at a magnified upright virtual image.",
        ),
      ],
      number: l(
        "Vật cách kính 20 cm, tiêu cự 10 cm. Tính khoảng cách ảnh có dấu.",
        "Object distance is 20 cm and focal length is 10 cm. Find the signed image distance.",
      ),
      unit: "cm",
      value: 20,
      tolerance: 0.1,
      hint: l(
        "Lấy tích hai khoảng cách chia cho hiệu d − f.",
        "Divide the product of the two distances by d − f.",
      ),
      solution: "d′ = 10 × 20 / (20 − 10) = +20 cm",
      keys: [
        l("Tia qua tâm kính đi thẳng.", "A central ray goes straight."),
        l(
          "Tia song song trục ló qua tiêu điểm bên kia.",
          "A parallel ray bends through the far focus.",
        ),
        l(
          "Ảnh thật hứng được trên màn. Ảnh ảo do đường kéo dài tạo nên.",
          "Real images project onto a screen. Virtual ones form where extensions meet.",
        ),
      ],
      recap: "1/f = 1/d + 1/d′ · M = −d′/d",
      myth: l(
        "M âm chỉ ảnh đảo chiều. So sánh |M| với 1 để biết ảnh lớn hay nhỏ.",
        "Negative M means inverted. Compare |M| with 1 to judge size.",
      ),
      apply: l(
        "Kính có tiêu cự 10 cm, vật cách 5 cm. Ảnh ra sao?",
        "Focal length 10 cm, object distance 5 cm. What is the image like?",
      ),
      applied: l(
        "d′ = −10 cm, M = +2. Ảnh ảo lớn gấp đôi.",
        "d′ = −10 cm, M = +2. Virtual, twice as large.",
      ),
    },
  ][id];
}
export type Course = ReturnType<typeof course>;
export type Step = {
  name: string;
  why: string;
  layer: number;
  key: SymbolKey;
  rule?: number;
  at: number;
};
export function measured(id: number, [a, b, g, h]: Params) {
  return id === 0
    ? shot(a, b, g, 0, h).R
    : id === 1
      ? period(a, g, b)
      : lens(a, b).m;
}

export function path(id: number, l: Translate, worked: boolean): Step[] {
  function step(
    name: string,
    why: string,
    layer: number,
    key: SymbolKey,
    at = 0,
    rule?: number,
  ) {
    return { name, why, layer, key, at, rule };
  }
  if (id === 0)
    return worked
      ? [
          step(
            l("Tách tốc độ ban đầu", "Resolve the launch"),
            l(
              "Cần phần đứng để biết thời gian bay. Vì sin 30° = ½, tốc độ theo chiều lên là 20 × ½ = 10 m/s.",
              "Time depends on the vertical part. Since sin 30° = ½, the initial upward speed is 20 × ½ = 10 m/s.",
            ),
            1,
            "vᵧ₀",
            0,
            1,
          ),
          step(
            l("Tìm lúc lên đỉnh", "Find the peak"),
            l(
              "Mỗi giây phần đứng mất 10 m/s. Sau 10 / 10 = 1 s, phần đứng vừa bằng 0. Nhìn mũi tên ngang.",
              "The vertical component loses 10 m/s each second. At 10 / 10 = 1 s it reaches zero. Look at the horizontal arrow.",
            ),
            1,
            "vᵧ",
            0.5,
            2,
          ),
          step(
            l("Đo chiều cao", "Measure height"),
            l(
              "Thay thời điểm 1 s vào độ cao. Nếu không có trọng lực, bóng lên 10 m. Trọng lực làm giảm 5 m, còn 5 m.",
              "At 1 s, upward motion alone gives 10 m. Subtract 5 m due to gravity to get 5 m.",
            ),
            2,
            "y",
            0.5,
            4,
          ),
          step(
            l("Tính thời gian bay", "Time in the air"),
            l(
              "Bóng về độ cao ban đầu, hai nửa chuyến bay đối xứng. Gấp đôi 1 s được 2 s.",
              "Equal release and landing heights make the flight symmetric. Double 1 s to get 2 s.",
            ),
            0,
            "T",
            1,
            5,
          ),
          step(
            l("Vận tốc ngang", "Horizontal velocity"),
            l(
              "Cạnh kề dùng cos. Lấy 20 nhân với √3/2 được khoảng 17,32 m/s và giữ nguyên trong 2 s.",
              "Use cosine for the adjacent side. Multiply 20 by √3/2 to get about 17.32 m/s for all 2 s.",
            ),
            1,
            "vₓ",
            1,
            0,
          ),
          step(
            l("Đối chiếu nơi rơi", "Confirm landing"),
            l(
              "Nhân vận tốc ngang với 2 s. Vạch đo kết thúc tại 34,64 m. Kết quả dùng số chưa làm tròn.",
              "Multiply horizontal velocity by 2 s. The ruler ends at 34.64 m. We used unrounded values.",
            ),
            2,
            "R",
            1,
            7,
          ),
        ]
      : [
          step(
            l("Tách hướng ngang", "Horizontal component"),
            l(
              "Vận tốc ban đầu là một mũi tên nghiêng. Trong tam giác vuông, cạnh kề bằng cạnh huyền nhân cos của góc ném.",
              "Initial velocity is a tilted arrow. In its right triangle the adjacent side is the hypotenuse times the cosine of the launch angle.",
            ),
            1,
            "vₓ",
            0,
            0,
          ),
          step(
            l("Tách hướng đứng", "Vertical component"),
            l(
              "Phần hướng lên là cạnh đối. Nhân tốc độ đầu với sin của góc ném.",
              "The upward part is the opposite side. Multiply launch speed by the sine of the angle.",
            ),
            1,
            "vᵧ₀",
            0,
            1,
          ),
          step(
            l("Trọng lực kéo xuống", "Downward gravity"),
            l(
              "Chọn chiều lên là dương. Chỉ có trọng lực tác dụng, nên gia tốc đứng mang dấu âm.",
              "Choose up as positive. Only weight acts, so vertical acceleration is negative.",
            ),
            3,
            "g",
            0.25,
            8,
          ),
          step(
            l("Vận tốc thay đổi", "Velocity changes"),
            l(
              "Mỗi giây trừ đi một lượng bằng độ lớn gia tốc trọng trường. Ở đỉnh hai số hạng bằng nhau.",
              "Subtract the loss due to gravity each second. At the apex the two terms balance.",
            ),
            1,
            "vᵧ",
            0.5,
            2,
          ),
          step(
            l("Đi ngang bao xa?", "How far across?"),
            l(
              "Không có lực ngang. Mỗi giây đi cùng một quãng, nên nhân vận tốc ngang với số giây.",
              "There is no horizontal force. Equal steps each second mean distance is velocity times time.",
            ),
            2,
            "x",
            0.5,
            3,
          ),
          step(
            l("Cao bao nhiêu?", "How high?"),
            l(
              "Cộng độ cao đầu với quãng đi lên nếu không có trọng lực. Trên đồ thị vᵧ, tam giác đỏ có đáy t, chiều cao gt. Trừ diện tích đó đi.",
              "Add the initial height and upward travel without gravity. On the vertical velocity graph the red triangle has base t and height gt. Subtract its area.",
            ),
            2,
            "y",
            0.5,
            4,
          ),
          step(
            l("Thời gian chạm đất", "Landing time"),
            l(
              "Đặt độ cao bằng 0. Khi thả từ mặt đất, bỏ nghiệm lúc ném, thời gian còn lại gấp đôi thời gian lên đỉnh.",
              "Set height to zero. From ground level, discard the release instant. Flight takes twice the time to the peak.",
            ),
            0,
            "T",
            1,
            5,
          ),
          step(
            l("Đỉnh cao nhất", "Highest point"),
            l(
              "Tại đỉnh, vận tốc đứng bằng 0. Thay thời gian lên đỉnh bằng vận tốc đứng ban đầu chia cho g vào công thức độ cao.",
              "At the top vertical velocity is zero. Substitute the initial vertical velocity divided by g into the height equation.",
            ),
            0,
            "H",
            0.5,
            6,
          ),
          step(
            l("Tầm xa", "Range"),
            l(
              "Thay thời gian bay vào độ dời ngang. Khi hai đầu cao bằng nhau, dùng 2 sin θ cos θ = sin(2θ) để rút gọn.",
              "Use the flight duration in horizontal displacement. At equal heights simplify with 2 sin θ cos θ = sin(2θ).",
            ),
            2,
            "R",
            1,
            7,
          ),
        ];
  if (id === 1)
    return worked
      ? [
          step(
            l("Chọn mô hình", "Choose a model"),
            l(
              "Góc 5° nhỏ nên dùng gần đúng. Chia chiều dài cho g được khoảng 0,102 s².",
              "At 5° we can approximate. Divide length by gravity to obtain about 0.102 s².",
            ),
            0,
            "L",
          ),
          step(
            l("Lấy căn", "Take the root"),
            l(
              "Lấy căn được 0,319 s. Nhân với 2π được 2,01 s cho cả vòng. Lúc qua đáy mới đi được một phần tư vòng.",
              "The square root is 0.319 s. Multiply by 2π for 2.01 s per cycle. Crossing the bottom takes a quarter cycle.",
            ),
            0,
            "g",
            0.25,
          ),
          step(
            l("Đo một vòng", "Check one cycle"),
            l(
              "Đồng hồ khi ghế về điểm thả đo gần 2,01 s. So với chu kỳ có tính đến biên độ ở dưới.",
              "The timer reads about 2.01 s on return. Compare with the amplitude-dependent period below.",
            ),
            0,
            "T₀",
            1,
          ),
        ]
      : [
          step(
            l("Chu kỳ gần đúng", "Approximate period"),
            l(
              "Với góc nhỏ, lực kéo về gần tỉ lệ với góc lệch. Tần số góc là √(g/L). Chia một vòng 2π cho nó để tìm thời gian.",
              "At small angles the restoring force is nearly proportional to angle. Divide a full phase 2π by the angular frequency √(g/L).",
            ),
            0,
            "L",
          ),
          step(
            l("Lực dọc cung", "Restoring force"),
            l(
              "Chiếu trọng lực lên tiếp tuyến bằng sin của góc lệch. Dấu trừ cho biết lực làm giảm độ lệch.",
              "Project weight onto the tangent using sine. The minus sign points toward equilibrium.",
            ),
            1,
            "Fₜ",
            0.12,
          ),
          step(
            l("Lực căng dây", "Tension"),
            l(
              "Lực căng phải cân bằng phần trọng lực dọc dây và còn tạo gia tốc hướng tâm.",
              "Tension balances the radial part of weight and supplies the inward acceleration.",
            ),
            1,
            "S",
            0.25,
          ),
          step(
            l("Đổi dạng năng lượng", "Energy exchange"),
            l(
              "Ghế mất độ cao thì thế năng giảm. Không ma sát, phần giảm chuyển hết thành động năng.",
              "As height falls, potential energy decreases. Without friction all the loss becomes kinetic energy.",
            ),
            2,
            "K",
            0.15,
          ),
          step(
            l("Đổi hướng", "Direction changes"),
            l(
              "Chia độ lớn hợp lực cho khối lượng. Ở đáy, gia tốc hướng vào trục dù tốc độ lớn nhất.",
              "Divide net force magnitude by mass. Acceleration points inward at the bottom even at maximum speed.",
            ),
            3,
            "a",
            0.25,
          ),
        ];
  return worked
    ? [
        step(
          l("Đặt vật ngoài tiêu cự", "Place the object"),
          l(
            "Vật xa hơn tiêu điểm 15 − 10 = 5 cm. Dùng phương trình kính mỏng để xác định nơi hai tia gặp nhau.",
            "The object lies 15 − 10 = 5 cm beyond the focus. Use the lens equation to locate the intersection.",
          ),
          1,
          "d",
          1,
        ),
        step(
          l("Tìm ảnh", "Locate the image"),
          l(
            "Nhân 10 với 15 được 150 cm². Chia cho 5 cm được +30 cm. Ảnh thật ở bên phải.",
            "10 times 15 gives 150 cm². Divide by 5 cm for +30 cm. The real image is on the right.",
          ),
          1,
          "d′",
          1,
        ),
        step(
          l("So sánh chiều cao", "Compare heights"),
          l(
            "Lấy −30 chia 15 được −2. Chữ hồng đảo ngược và cao gấp đôi chữ gốc.",
            "Divide −30 by 15 to get −2. The pink letter is inverted and twice as tall.",
          ),
          2,
          "M",
          1,
        ),
      ]
    : [
        step(
          l("Chọn dấu", "Choose signs"),
          l(
            "Đo từ tâm kính. Vật thật có khoảng cách dương. Ảnh bên phải mang dấu dương, ảnh bên trái mang dấu âm.",
            "Measure from the lens. The real object has positive distance. Images on the right are positive, left negative.",
          ),
          1,
          "f",
          1,
        ),
        step(
          l("Giải phương trình kính", "Solve for distance"),
          l(
            "Trừ nghịch đảo khoảng vật ở cả hai vế, quy đồng rồi đảo phân số. Nếu mẫu bằng 0, tia ló song song.",
            "Subtract reciprocal object distance from both sides, combine fractions and invert. A zero denominator means parallel rays.",
          ),
          1,
          "d′",
          1,
        ),
        step(
          l("Độ phóng đại", "Magnification"),
          l(
            "Hai tam giác tạo bởi tia qua tâm đồng dạng. Tỉ số chiều cao bằng tỉ số khoảng cách kèm dấu trừ để chỉ chiều.",
            "Similar triangles on the central ray give a ratio of distances. The minus sign accounts for orientation.",
          ),
          2,
          "M",
          1,
        ),
      ];
}
export function drills(id: number, l: Translate) {
  function drill(
    question: string,
    options: string[],
    correct: number,
    why: string,
    params: Params,
    field: number,
    target: number,
  ) {
    return { question, options, correct, why, params, field, target };
  }
  if (id === 0)
    return [
      drill(
        l(
          "Tăng tốc độ từ 10 lên 20 m/s. Tầm xa thay đổi thế nào?",
          "Double speed from 10 to 20 m/s. How does range change?",
        ),
        [l("Gấp đôi", "Doubles"), l("Gấp bốn", "Quadruples")],
        1,
        l(
          "Cả vận tốc ngang và thời gian bay đều gấp đôi. Tích của chúng gấp bốn.",
          "Both horizontal speed and flight time double. Their product quadruples.",
        ),
        defaults[0],
        0,
        20,
      ),
      drill(
        l(
          "Đổi góc từ 30° sang 60°. Tầm xa thế nào?",
          "Change 30° to 60°. How does range change?",
        ),
        [l("Bằng nhau", "Same"), l("Xa hơn", "Farther")],
        0,
        l(
          "Hai góc phụ nhau có cùng sin của góc gấp đôi. Đường cao hơn bù cho vận tốc ngang nhỏ hơn.",
          "Complementary angles have the same double-angle sine. A longer flight offsets lower horizontal speed.",
        ),
        [10, 30, 9.81, 0],
        1,
        60,
      ),
      drill(
        l(
          "Cùng cú ném trên Mặt Trăng thay vì Trái Đất. Bóng rơi ở đâu?",
          "Repeat the throw on the Moon. Where will it land?",
        ),
        [l("Gần hơn", "Nearer"), l("Xa hơn", "Farther")],
        1,
        l(
          "Gia tốc nhỏ hơn kéo bóng xuống chậm hơn. Bóng có thêm thời gian đi ngang.",
          "Weaker gravity means more time in flight and more horizontal travel.",
        ),
        [10, 45, 9.81, 0],
        2,
        1.62,
      ),
      drill(
        l(
          "Cùng tốc độ, ném và rơi cùng độ cao, không lực cản. Góc nào cho tầm xa lớn nhất?",
          "At fixed speed, equal heights and no drag, which angle maximises range?",
        ),
        ["30°", "45°", "75°"],
        1,
        l(
          "sin(2θ) đạt 1 ở 45°. Nếu ném từ trên cao thì kết luận này thay đổi.",
          "sin(2θ) peaks at 1 for 45°. A raised launch changes this conclusion.",
        ),
        [10, 30, 9.81, 0],
        1,
        45,
      ),
    ];
  if (id === 1)
    return [
      drill(
        l(
          "Tăng dây từ 0,5 m lên 2 m, cùng góc 5°. Chu kỳ thay đổi thế nào?",
          "Lengthen the rope from 0.5 m to 2 m at 5°. What happens to the period?",
        ),
        [l("Gấp hai", "Doubles"), l("Gấp bốn", "Quadruples")],
        0,
        l(
          "Dây dài gấp bốn. Căn của bốn là hai, nên một vòng mất gấp đôi thời gian.",
          "Four times the length means twice the time because √4 = 2.",
        ),
        [0.5, 5, 9.81, 0],
        0,
        2,
      ),
      drill(
        l(
          "Tăng góc thả từ 5° lên 70°. Chu kỳ thực có tăng không?",
          "Raise release angle from 5° to 70°. Does the actual period increase?",
        ),
        [l("Có", "Yes"), l("Không", "No")],
        0,
        l(
          "Ở góc lớn, sin của góc nhỏ hơn góc tính bằng radian. Mô hình góc nhỏ đánh giá thấp chu kỳ.",
          "At large angles sine falls below the angle in radians. The small-angle model underestimates the period.",
        ),
        [1, 5, 9.81, 0],
        1,
        70,
      ),
    ];
  return [
    drill(
      l(
        "Đưa vật từ 6 đến 15 cm, tiêu cự 10 cm. Ảnh thay đổi thế nào?",
        "Move the object from 6 to 15 cm with a 10 cm focal length. What image forms?",
      ),
      [
        l("Ảo, cùng chiều", "Virtual, upright"),
        l("Thật, đảo ngược", "Real, inverted"),
      ],
      1,
      l(
        "Vật ở ngoài tiêu cự. Tia ló gặp nhau thật và ảnh có độ phóng đại âm.",
        "Beyond the focus rays actually meet and magnification is negative.",
      ),
      defaults[2],
      1,
      15,
    ),
    drill(
      l(
        "Đặt vật đúng tại tiêu điểm. Hai tia ló thế nào?",
        "Place the letter at the focus. What happens to the outgoing rays?",
      ),
      [l("Song song", "Parallel"), l("Cắt nhau", "Intersect")],
      0,
      l(
        "Nghịch đảo khoảng cách ảnh bằng 0 nên không có ảnh hữu hạn.",
        "Reciprocal image distance is zero. No finite image forms.",
      ),
      defaults[2],
      1,
      10,
    ),
  ];
}
