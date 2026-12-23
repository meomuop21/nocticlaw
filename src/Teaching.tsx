import {
  colors,
  n,
  type Frame,
  type Translate,
  type SymbolKey as Key,
} from "./model";
import { Lightbulb } from "lucide-react";
export function meaning(k: Key, l: Translate) {
  return {
    "v₀": l(
      "Tốc độ lúc bóng rời tay, tính bằng m/s.",
      "Release speed in metres per second.",
    ),
    α: l(
      "Góc giữa hướng ném và phương ngang.",
      "Launch angle above the horizontal.",
    ),
    g: l(
      "Gia tốc trọng trường hướng xuống. Trên Trái Đất, mỗi giây vận tốc đứng giảm 9,81 m/s.",
      "Gravity points down. On Earth it reduces vertical velocity by 9.81 m/s every second.",
    ),
    t: l("Số giây kể từ khi ném.", "Seconds since release."),
    vₓ: l(
      "Vận tốc ngang. Mỗi giây bóng đi sang phải một đoạn như nhau.",
      "Horizontal velocity. The ball covers equal horizontal distances each second.",
    ),
    vᵧ: l(
      "Vận tốc đứng dương khi đi lên, âm khi đi xuống.",
      "Vertical velocity is positive going up and negative coming down.",
    ),
    x: l(
      "Khoảng cách theo phương ngang từ chỗ ném, tính bằng mét.",
      "Horizontal distance from release, in metres.",
    ),
    y: l(
      "Độ cao so với chỗ ném, tính bằng mét.",
      "Height above release, in metres.",
    ),
    R: l(
      "Tầm xa khi bóng trở về độ cao ban đầu.",
      "Range when the ball returns to release height.",
    ),
    H: l(
      "Độ cao lớn nhất. Tại đó vận tốc đứng bằng 0.",
      "Maximum height, where vertical velocity is zero.",
    ),
    T: l(
      "Thời gian từ lúc rời tay đến khi trở lại độ cao ban đầu.",
      "Flight time until the ball returns to release height.",
    ),
    L: l(
      "Chiều dài từ trục treo đến tâm quả nặng, tính bằng mét.",
      "Distance from the pivot to the centre of the bob in metres.",
    ),
    θ: l(
      "Góc của dây so với phương thẳng đứng. Bên phải là chiều dương.",
      "Angle from vertical. Right is positive.",
    ),
    "T₀": l(
      "Thời gian đi và về một vòng, xấp xỉ cho góc nhỏ. Đơn vị giây.",
      "Time for one full swing back and forth in seconds, approximated for a small angle.",
    ),
    P: l(
      "Trọng lực luôn hướng xuống, bằng khối lượng nhân với g. Đơn vị niutơn (N).",
      "Weight points down and equals mass times g. It is measured in newtons (N).",
    ),
    S: l(
      "Lực căng kéo dọc dây về trục. Nó lớn nhất ở đáy.",
      "Tension pulls along the rope toward the pivot. It peaks at the bottom.",
    ),
    Fₜ: l(
      "Phần trọng lực dọc cung kéo vật về đáy. Dấu âm chỉ chiều giảm góc. Đây là một thành phần của P.",
      "The part of weight along the arc pulls toward the bottom. Negative means decreasing angle. This is part of P.",
    ),
    E: l(
      "Cơ năng E là tổng động năng K và thế năng U. Không ma sát, E không đổi.",
      "Mechanical energy E is the sum of kinetic and potential energy. Without friction E is constant.",
    ),
    m: l(
      "Khối lượng của vật, tính bằng kilôgam (kg).",
      "The mass of the object in kilograms (kg).",
    ),
    axis: l(
      "Trục chính là đường qua tâm kính và hai tiêu điểm.",
      "The optical axis runs through the lens centre and both foci.",
    ),
    K: l(
      "Động năng là năng lượng do chuyển động, tính bằng jun (J).",
      "Kinetic energy comes from motion and is measured in joules (J).",
    ),
    U: l(
      "Thế năng do độ cao so với đáy, tính bằng jun (J).",
      "Potential energy comes from height above the bottom, in joules (J).",
    ),
    v: l(
      "Tốc độ cho biết vật đi nhanh thế nào. Mũi tên tiếp tuyến chỉ hướng chuyển động.",
      "Speed tells how fast the bob moves. The tangent arrow shows its direction.",
    ),
    a: l(
      "Gia tốc tổng làm đổi độ lớn hoặc hướng vận tốc. Ở đáy nó hướng về trục.",
      "Net acceleration changes speed or direction. At the bottom it points toward the pivot.",
    ),
    f: l(
      "Tiêu cự là khoảng cách từ tâm kính đến tiêu điểm F hoặc F′, tính bằng cm.",
      "Focal length is the distance from the centre to either focus F or F′, in cm.",
    ),
    d: l(
      "Khoảng cách từ chữ F thật đến tâm kính, tính bằng cm.",
      "Distance from the actual letter F to the centre of the lens, in cm.",
    ),
    "d′": l(
      "Khoảng cách ảnh có dấu. Dương ở bên phải kính, âm ở bên trái.",
      "Signed image distance. Positive to the right of the lens, negative to the left.",
    ),
    M: l(
      "Tỉ số chiều cao ảnh và vật. Trị tuyệt đối lớn hơn 1 là phóng to, dấu âm là ảnh ngược.",
      "Image height divided by object height. Magnitude above 1 means larger. Negative means inverted.",
    ),
  }[k];
}
export function guide(m: Frame, layer: number, l: Translate, changed: boolean) {
  const { id, ball, pend, angle, b, a, t, duration: T } = m;
  if (id === 0) {
    if (changed && layer === 0)
      return l(
        "Giữ góc và trọng lực như cũ. Ném nhanh hơn làm bóng vừa bay cao hơn vừa đi xa hơn.",
        "With angle and gravity fixed, a faster throw goes higher and farther.",
      );
    if (layer === 3)
      return l(
        "Sau khi rời tay, bóng chỉ chịu trọng lực P hướng xuống. Khối lượng đổi thì P đổi, nhưng gia tốc g vẫn như cũ.",
        "After release only weight P pulls down. Changing mass would change P, but not acceleration g.",
      );
    if (layer === 2)
      return l(
        "x tăng đều đến tầm xa R. y tăng rồi giảm về 0. Trong công thức, T − t là thời gian bay còn lại.",
        "x grows steadily to the range R. Height y rises and returns to zero. T − t is the remaining flight time.",
      );
    if (t === 0 && layer === 1)
      return l(
        "Trọng lực chỉ kéo xuống. vₓ giữ nguyên, vᵧ giảm đều nên đường bay cong xuống.",
        "Gravity pulls only downward. Horizontal velocity vₓ stays constant as vᵧ decreases, bending the path downward.",
      );
    if (t === 0)
      return l(
        "Bóng vừa đi tới vừa đi lên. Nhấn Chạy và nhìn xem phần nào của chuyển động đổi hướng.",
        "The ball starts forward and upward. Press Play and watch which part changes direction.",
      );
    if (t >= T)
      return l(
        "Bóng trở về độ cao ban đầu. Vận tốc ngang vẫn như lúc ném vì không có lực ngang.",
        "Back at launch height, horizontal velocity is unchanged because there is no sideways force.",
      );
    if (Math.abs(t / T - 0.5) < 0.035)
      return l(
        "Ở đỉnh, vận tốc đứng gần 0. Bóng vẫn đi tới và trọng lực vẫn kéo xuống.",
        "At the top, vertical velocity is near zero. The ball still moves forward and gravity still pulls down.",
      );
    if (ball.vy > 0)
      return l(
        "Bóng chậm dần khi lên cao. Trọng lực làm giảm vᵧ, còn vₓ không đổi vì không có lực ngang.",
        "The ball slows as it rises. Gravity reduces vᵧ. No horizontal force acts, so vₓ stays constant.",
      );
    return l(
      "Bóng nhanh dần khi rơi. vᵧ giờ âm, còn vₓ vẫn giữ nguyên. Hai chuyển động tạo thành đường cong.",
      "The falling ball speeds up. vᵧ is negative and vₓ is unchanged. Together they make the curved path.",
    );
  }
  if (id === 1) {
    if (changed && layer === 0)
      return l(
        "Cùng góc thả, dây dài hơn tạo cung đường dài hơn. L càng lớn, góc thay đổi càng chậm, mỗi vòng mất nhiều thời gian hơn.",
        "At the same release angle, a longer rope gives a longer arc. A longer rope turns through the angle more slowly, so a full cycle takes longer.",
      );
    if (layer === 1)
      return l(
        "P kéo xuống, S kéo về trục. Fₜ là phần của P dọc cung, kéo vật về đáy. Đừng cộng Fₜ thêm lần nữa.",
        "P pulls down and S toward the pivot. Fₜ is the part of P along the arc that pulls toward the bottom. Count it only once.",
      );
    if (layer === 3)
      return l(
        "g luôn hướng xuống. Gia tốc tổng a còn phụ thuộc lực căng dây nên ở đáy, a hướng lên trục.",
        "Gravity g points down. Net acceleration a includes tension, so at the bottom a points up to the pivot.",
      );
    if (Math.abs(pend.v) < 1e-8)
      return l(
        "Ở điểm cao nhất, vật dừng trong chốc lát để đổi chiều. Động năng bằng 0, thế năng lớn nhất.",
        "At the highest point the bob stops briefly to reverse. Kinetic energy is zero and potential energy is greatest.",
      );
    if (Math.abs(angle) < b * 0.08)
      return l(
        "Ở đáy, độ cao nhỏ nhất. Thế năng đã chuyển thành động năng nên tốc độ đạt cực đại.",
        "At the bottom, height is minimal. Stored energy has become kinetic energy, so speed peaks here.",
      );
    return angle * pend.v < 0
      ? l(
          "Vật đi xuống, thế năng U giảm và chuyển thành động năng K. Tốc độ tăng.",
          "Descending, the bob trades potential energy U for kinetic energy K and speeds up.",
        )
      : l(
          "Vật đi lên chậm dần. Động năng K chuyển trở lại thành thế năng U.",
          "Climbing, the bob slows. Kinetic energy K becomes potential energy U again.",
        );
  }
  if (b === a)
    return l(
      "Vật ở tiêu điểm. Các tia ló song song nên không có ảnh ở khoảng cách hữu hạn.",
      "At the focus, outgoing rays run parallel. No image forms at a finite distance.",
    );
  if (layer === 0 && t > 0 && t < 1.5)
    return l(
      "Từ đỉnh chữ F, tia vàng đi song song trục chính. Tia xanh hướng qua tâm kính.",
      "From the top of F the gold ray runs parallel to the axis. The blue ray aims through the centre.",
    );
  if (layer === 0 && t >= 1.5 && t < 2.5)
    return l(
      "Tia vàng bị bẻ về tiêu điểm F′. Tia xanh qua quang tâm đi thẳng.",
      "The gold ray bends toward the far focus F′. The blue ray through the centre continues straight.",
    );
  if (b < a)
    return l(
      "Chữ nằm trong tiêu cự. Tia ló loe ra, mắt lần ngược theo nét đứt nên thấy ảnh ảo lớn hơn, cùng chiều.",
      "Inside the focal length, outgoing rays spread. Your eye traces them back along the dashes to a larger, upright virtual image.",
    );
  return l(
    "Ngoài tiêu cự, tia ló gặp nhau thật. Ảnh bị đảo ngược và có thể hứng trên màn.",
    "Beyond the focus, the outgoing rays really meet. The inverted image can be projected on a screen.",
  );
}
export function Teacher({ text }: { text: string }) {
  return (
    <div className="teacher">
      <Lightbulb size={20} />
      <div aria-live="polite">
        {text
          .split(/(vₓ|vᵧ|Fₜ|(?<![\p{L}])[PKUSLgxyRM](?![\p{L}]))/gu)
          .map((word, i) =>
            Object.hasOwn(colors, word) ? (
              <b key={i} style={{ color: colors[word as Key] }}>
                {word}
              </b>
            ) : (
              word
            ),
          )}
      </div>
    </div>
  );
}
export function Formula({
  m,
  layer,
  l,
  focus,
  select,
  trial,
}: {
  m: Frame;
  layer: number;
  l: Translate;
  focus: Key | null;
  select: (k: Key | null) => void;
  trial: boolean;
}) {
  const { id, a, b, g, t, ball: s, pend: p, opt: o } = m;
  // Each coloured value is paired with the same symbol as the drawing.
  type Part = string | [Key, string];
  type Row = [string[], Part[]];
  const value = (key: Key, x: number, suffix = ""): [Key, string] => [
    key,
    n(x) + suffix,
  ];
  const angle: Part = ["α", b + "°"],
    speed: Part = ["v₀", String(a)],
    gravity: Part = ["g", String(g)];
  const atFocus = o.i === null;
  const lens: Row = [
    ["1 /", "f", "=", "1 /", "d", "+ 1 /", "d′"],
    atFocus
      ? [l("1/d′ = 0 · Ảnh ở vô cực", "1/d′ = 0 · Image at infinity")]
      : [
          ["f", String(a)],
          " × ",
          ["d", String(b)],
          " / (",
          ["d", String(b)],
          " − ",
          ["f", String(a)],
          ") ≈ ",
          value("d′", o.i!, " cm"),
        ],
  ];
  const horizontal: Row = [
    ["vₓ", "=", "v₀", "cos", "α"],
    [speed, " × cos ", angle, " ≈ ", value("vₓ", s.vx, " m/s")],
  ];
  const rows: Row[][][] = [
    [
      [
        [
          ["T", "=", "2", "v₀", "sin", "α", "/", "g"],
          [
            "2 × ",
            speed,
            " × sin ",
            angle,
            " / ",
            gravity,
            " ≈ ",
            value("T", s.T, " s"),
          ],
        ],
        [
          ["H", "=", "g", "T", "² / 8"],
          [gravity, " × ", value("T", s.T), "² / 8 ≈ ", value("H", s.H, " m")],
        ],
      ],
      [
        horizontal,
        [
          ["vᵧ", "=", "v₀", "sin", "α", "−", "g", "t"],
          [
            speed,
            " × sin ",
            angle,
            " − ",
            gravity,
            " × ",
            value("t", t),
            " ≈ ",
            value("vᵧ", s.vy, " m/s"),
          ],
        ],
      ],
      [
        [
          ["x", "=", "vₓ", "×", "t"],
          [
            value("vₓ", s.vx),
            " × ",
            value("t", t),
            " ≈ ",
            value("x", s.x, " m"),
          ],
        ],
        [
          ["y", "=", "g", "t", "(", "T", "−", "t", ") / 2"],
          [
            gravity,
            " × ",
            value("t", t),
            " × (",
            value("T", s.T),
            " − ",
            value("t", t),
            ") / 2 ≈ ",
            value("y", s.y, " m"),
          ],
        ],
        [
          ["R", "=", "vₓ", "×", "T"],
          [
            value("vₓ", s.vx),
            " × ",
            value("T", s.T),
            " ≈ ",
            value("R", s.R, " m"),
          ],
        ],
      ],
      [
        [
          ["P", "=", "m", "×", "g"],
          [
            ["m", "0.6 kg"],
            " × ",
            gravity,
            " m/s² ≈ ",
            value("P", 0.6 * g, " N"),
          ],
        ],
      ],
    ],
    [
      [
        [
          ["T₀", "=", "2π √(", "L", "/", "g", ")"],
          [
            "2π √(",
            value("L", a),
            " / ",
            gravity,
            ") ≈ ",
            value("T₀", 2 * Math.PI * Math.sqrt(a / g), " s"),
          ],
        ],
      ],
      [
        [
          ["Fₜ", "=", "−", "P", "sin", "θ"],
          [
            "−",
            value("P", g),
            " × sin(",
            ["θ", m.angle.toFixed(1) + "°"],
            ") ≈ ",
            value("Fₜ", p.tangent, " N"),
          ],
        ],
        [
          ["S", "=", "P", "cos", "θ", "+", "m", "v", "² /", "L"],
          [
            value("P", g),
            " × cos(",
            ["θ", m.angle.toFixed(1) + "°"],
            ") + ",
            value("v", Math.abs(p.v)),
            "² / ",
            value("L", a),
            " ≈ ",
            value("S", p.tension, " N"),
          ],
        ],
      ],
      [
        [
          ["K", "+", "U", "=", "E"],
          [
            value("K", p.K),
            " + ",
            value("U", p.U),
            " ≈ ",
            value("E", p.U + p.K, " J"),
          ],
        ],
        [
          ["K", "=", "½", "m", "v", "²"],
          [
            "0.5 × ",
            ["m", "1"],
            " × ",
            value("v", Math.abs(p.v)),
            "² ≈ ",
            value("K", p.K, " J"),
          ],
        ],
      ],
      [
        [
          ["a", "=", "|ΣF| /", "m"],
          [
            n(Math.hypot(...p.acceleration)) + " N / ",
            ["m", "1 kg"],
            " ≈ ",
            value("a", Math.hypot(...p.acceleration), " m/s²"),
          ],
        ],
      ],
    ],
    [
      [lens],
      [lens],
      atFocus
        ? [lens]
        : [
            [
              ["M", "=", "−", "d′", "/", "d"],
              [
                "−(",
                value("d′", o.i!),
                ") / ",
                ["d", String(b)],
                " ≈ ",
                value("M", o.m!, "×"),
              ],
            ],
          ],
    ],
  ];
  const range: Row = [
    ["R", "=", "v₀", "² sin(2", "α", ") /", "g"],
    [
      speed,
      "² × sin(2 × ",
      angle,
      ") / ",
      gravity,
      " ≈ ",
      value("R", s.R, " m"),
    ],
  ];
  const current = trial && id === 0 ? [range] : rows[id][layer];
  const changing: Key[] =
    id === 0
      ? ["t", "vᵧ", "x", "y"]
      : id === 1
        ? ["θ", "Fₜ", "S", "v", "K", "U", "a"]
        : [];
  const dynamic = (key: Key) => t > 0 && changing.includes(key);
  return (
    <div className="living">
      {current.map(([items, parts], j) => (
        <div key={j}>
          <div className="mathline">
            {items.map((item, i) =>
              Object.hasOwn(colors, item) ? (
                <button
                  key={i}
                  data-key={item}
                  className={dynamic(item as Key) ? "changing" : ""}
                  style={{ color: colors[item as Key] }}
                  aria-pressed={focus === item}
                  onClick={() => select(focus === item ? null : (item as Key))}
                >
                  {item}
                </button>
              ) : (
                <span key={i}>{item}</span>
              ),
            )}
          </div>
          <div className="substitution">
            {id === 2 && layer !== 2 && !atFocus && (
              <span style={{ color: colors["d′"] }}>d′ = </span>
            )}
            {parts.map((v, i) =>
              typeof v === "string" ? (
                v
              ) : (
                <span
                  key={i}
                  className={
                    v[0] === focus ? "lit" : dynamic(v[0]) ? "changing" : ""
                  }
                  style={{ color: colors[v[0]] }}
                >
                  {v[1]}
                </span>
              ),
            )}
          </div>
        </div>
      ))}
      <div className="meaning">
        {focus
          ? meaning(focus, l)
          : l(
              "Chạm vào ký hiệu màu để xem ý nghĩa.",
              "Tap a coloured symbol to see what it means.",
            )}
      </div>
    </div>
  );
}
