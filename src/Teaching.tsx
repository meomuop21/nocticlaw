import {
  colors,
  n,
  local,
  type Frame,
  type Translate,
  type SymbolKey as Key,
} from "./model";
import { Lightbulb } from "lucide-react";
export function meaning(k: Key, l: Translate, m: Frame) {
  return {
    "v₀": l(
      "Tốc độ lúc bóng rời tay, tính bằng m/s.",
      "Release speed in metres per second.",
    ),
    "vᵧ₀": l(
      "Vận tốc đứng lúc vừa ném, tính bằng m/s.",
      "Initial vertical velocity in m/s.",
    ),
    "y₀": l(
      "Độ cao điểm ném so với mặt đất (m).",
      "Release height above ground (m).",
    ),
    aᵧ: l(
      "Gia tốc đứng (m/s²), âm vì hướng xuống.",
      "Vertical acceleration (m/s²), negative because it points down.",
    ),
    g:
      m.id === 1
        ? l(
            "Gia tốc rơi tự do. Dây còn kéo ghế về điểm treo.",
            "Free-fall acceleration. The rope also pulls the seat toward the pivot.",
          )
        : l(
            "Độ lớn gia tốc trọng trường. Mỗi giây, vận tốc đứng giảm ",
            "Gravity magnitude. Each second, vertical velocity decreases by ",
          ) +
          local(m.g) +
          " m/s.",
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
      "Độ cao so với mặt đất, tính bằng mét.",
      "Height above ground, in metres.",
    ),
    R: l(
      "Tầm xa khi bóng chạm đất.",
      "Range when the ball reaches ground level.",
    ),
    H: l(
      "Độ cao lớn nhất. Tại đó vận tốc đứng bằng 0.",
      "Maximum height, where vertical velocity is zero.",
    ),
    T: l(
      "Thời gian từ lúc rời tay đến khi chạm đất.",
      "Flight time until the ball returns to release height.",
    ),
    L: l(
      "Chiều dài từ trục treo đến tâm quả nặng, tính bằng mét.",
      "Distance from the pivot to the centre of the bob in metres.",
    ),
    θ:
      m.id === 0
        ? l(
            "Góc từ phương ngang đến hướng ném, đo bằng độ.",
            "Angle above the horizontal in degrees.",
          )
        : l(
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
    if (!T)
      return l(
        "Bóng đã ở mặt đất, không có vận tốc hướng lên. Hãy nâng điểm thả hoặc tăng góc ném.",
        "The ball starts on the ground with no upward velocity. Raise the release point or angle.",
      );
    if (t >= T)
      return l(
        "Bóng chạm đất. Khoảng cách ngang lúc này là tầm xa R.",
        "At ground contact the horizontal distance is the range R.",
      );
    if (b === 90)
      return l(
        "Ném thẳng đứng nên vₓ = 0 và bóng rơi ngay dưới điểm ném.",
        "A vertical launch has vₓ = 0. The ball lands directly below release.",
      );
    if (b === 0)
      return l(
        "Ném ngang từ trên cao. Không có vận tốc đứng ban đầu, trọng lực làm bóng rơi ngay.",
        "Horizontal launch from above. Without initial upward velocity, the ball starts falling immediately.",
      );
    if (Math.abs(t - ball.apex) < 1e-7)
      return l(
        "Ở đỉnh, vᵧ = 0. Bóng vẫn đi ngang vì không có lực ngang. Trọng lực vẫn kéo xuống.",
        "At the top vᵧ = 0. With no horizontal force the ball keeps moving forward. Gravity still pulls down.",
      );

    if (layer === 3)
      return l(
        "Sau khi rời tay, bóng chỉ chịu trọng lực P hướng xuống. Khối lượng đổi thì P đổi, nhưng gia tốc g vẫn như cũ.",
        "After release only weight P pulls down. Changing mass would change P, but not acceleration g.",
      );
    if (layer === 2)
      return l(
        "x tăng đều đến tầm xa R. y tăng rồi giảm về 0. Độ dốc của đồ thị y cho biết vᵧ.",
        "x grows steadily to the range R. Height y rises and returns to zero. The slope of y gives vᵧ.",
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
    if (Math.abs(m.q) < 1e-8)
      return l(
        "Ở đáy ghế nhanh nhất. Thế năng thấp nhất, động năng lớn nhất. Lực căng kéo ghế đổi hướng.",
        "At the bottom speed peaks. Potential energy is lowest and kinetic energy highest. Tension bends the path.",
      );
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
        "Ở điểm cao nhất, động năng đã đổi hết thành thế năng. Tốc độ bằng 0 rồi ghế đổi chiều.",
        "At the highest point all kinetic energy has become potential energy. Speed is zero before the seat reverses.",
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
  if (m.construct && t < 1.5)
    return l(
      "Tia vàng xuất phát từ đỉnh chữ, đi song song trục chính rồi bị bẻ về tiêu điểm F′.",
      "The gold ray leaves the letter tip parallel to the axis, then bends through the far focus F′.",
    );
  if (m.construct && t < 3)
    return l(
      "Tia xanh đi thẳng qua tâm kính. Quan sát xem nó có gặp tia vàng sau kính không.",
      "The blue ray goes straight through the centre. Does it meet the gold ray on the other side?",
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
  rule,
  single = false,
  tension = false,
  product = false,
}: {
  m: Frame;
  layer: number;
  l: Translate;
  focus: Key | null;
  select: (k: Key | null) => void;
  rule?: number;
  single?: boolean;
  tension?: boolean;
  product?: boolean;
}) {
  const { id, a, b, g, t, ball: s, pend: p, opt: o } = m;
  // Each coloured value is paired with the same symbol as the drawing.
  type Part = string | [Key, string];
  type Row = [string[], Part[]];
  const value = (key: Key, x: number, suffix = ""): [Key, string] => [
    key,
    n(x) + suffix,
  ];
  const angle: Part = ["θ", b + "°"],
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
  const u = value("vᵧ₀", s.u),
    h = value("y₀", m.y0),
    time = value("t", t);
  const projectile: Row[] = [
    [
      ["vₓ", "=", "v₀", "cos", "θ"],
      [speed, " × cos ", angle, " ≈ ", value("vₓ", s.vx, " m/s")],
    ],
    [
      ["vᵧ₀", "=", "v₀", "sin", "θ"],
      [speed, " × sin ", angle, " ≈ ", value("vᵧ₀", s.u, " m/s")],
    ],
    [
      ["vᵧ", "=", "vᵧ₀", "−", "g", "t"],
      [u, " − ", gravity, " × ", time, " ≈ ", value("vᵧ", s.vy, " m/s")],
    ],
    [
      ["x", "=", "vₓ", "t"],
      [value("vₓ", s.vx), " × ", time, " ≈ ", value("x", s.x, " m")],
    ],
    [
      ["y", "=", "y₀", "+", "vᵧ₀", "t", "− ½", "g", "t", "²"],
      [
        h,
        " + ",
        u,
        " × ",
        time,
        " − ½ × ",
        gravity,
        " × ",
        time,
        "² ≈ ",
        value("y", s.y, " m"),
      ],
    ],
    m.y0 === 0
      ? [
          ["T", "= 2", "v₀", "sin", "θ", "/", "g"],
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
        ]
      : [
          ["T", "= (", "vᵧ₀", "+ √(", "vᵧ₀", "² + 2", "g", "y₀", ")) /", "g"],
          [
            "(",
            u,
            " + √(",
            u,
            "² + 2 × ",
            gravity,
            " × ",
            h,
            ")) / ",
            gravity,
            " ≈ ",
            value("T", s.T, " s"),
          ],
        ],
    m.y0 === 0
      ? [
          ["H", "=", "v₀", "² sin²", "θ", "/ (2", "g", ")"],
          [
            speed,
            "² × sin² ",
            angle,
            " / (2 × ",
            gravity,
            ") ≈ ",
            value("H", s.H, " m"),
          ],
        ]
      : [
          ["H", "=", "y₀", "+", "vᵧ₀", "² / (2", "g", ")"],
          [h, " + ", u, "² / (2 × ", gravity, ") ≈ ", value("H", s.H, " m")],
        ],
    m.y0 === 0 && rule === 7 && !product
      ? [
          ["R", "=", "v₀", "² sin(2", "θ", ") /", "g"],
          [
            speed,
            "² × sin(2 × ",
            angle,
            ") / ",
            gravity,
            " ≈ ",
            value("R", s.R, " m"),
          ],
        ]
      : [
          ["R", "=", "vₓ", "×", "T"],
          [
            value("vₓ", s.vx),
            " × ",
            value("T", s.T),
            " ≈ ",
            value("R", s.R, " m"),
          ],
        ],
    [
      ["aᵧ", "= −", "g"],
      ["−", gravity, " = ", value("aᵧ", -g, " m/s²")],
    ],
    [
      ["P", "=", "m", "×", "g"],
      [
        ["m", l("0,6 kg", "0.6 kg")],
        " × ",
        gravity,
        " ≈ ",
        value("P", 0.6 * g, " N"),
      ],
    ],
  ];
  const rows: Row[][][] = [
    [
      [projectile[5], projectile[6], projectile[7]],
      [projectile[0], projectile[1], projectile[2]],
      [projectile[3], projectile[4], projectile[7]],
      [projectile[8], projectile[9]],
    ],
    [
      [
        [
          ["T₀", "≈", "2π √(", "L", "/", "g", ")"],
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
            ["θ", local(m.angle.toFixed(1)) + "°"],
            ") ≈ ",
            value("Fₜ", p.tangent, " N"),
          ],
        ],
        [
          ["S", "=", "P", "cos", "θ", "+", "m", "v", "² /", "L"],
          [
            value("P", g),
            " × cos(",
            ["θ", local(m.angle.toFixed(1)) + "°"],
            ") + ",
            ["m", "1"],
            " × ",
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
  const current =
    rule !== undefined
      ? [projectile[rule]]
      : single && id === 1 && layer === 1
        ? [rows[id][layer][tension ? 1 : 0]]
        : rows[id][layer];
  const changing: Key[] =
    id === 0
      ? ["t", "vᵧ", "x", "y"]
      : id === 1
        ? ["θ", "Fₜ", "S", "v", "K", "U", "a"]
        : [];
  const dynamic = (key: Key) => t > 0 && changing.includes(key);
  const keys = [
    ...new Set(
      current.flatMap(
        ([items]) => items.filter((i) => Object.hasOwn(colors, i)) as Key[],
      ),
    ),
  ];
  return (
    <div className="living">
      {single && (
        <div className="notation">
          {keys.map((k) => (
            <span key={k}>
              <b style={{ color: colors[k] }}>{k}</b> {shortName(k, m, l)}
            </span>
          ))}
        </div>
      )}
      {current.map(([items, parts], j) => (
        <div key={items.join("") + j} className="mathrow">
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
                  {local(v[1])}
                </span>
              ),
            )}
          </div>
        </div>
      ))}
      <div className="meaning">
        {focus
          ? meaning(focus, l, m)
          : l(
              "Chạm vào ký hiệu màu để xem ý nghĩa.",
              "Tap a coloured symbol to see what it means.",
            )}
      </div>
    </div>
  );
}

function shortName(k: Key, m: Frame, l: Translate) {
  const names: Partial<Record<Key, string>> = {
    vₓ: l("vận tốc ngang (m/s)", "horizontal velocity (m/s)"),
    vᵧ: l("vận tốc đứng (m/s)", "vertical velocity (m/s)"),
    "vᵧ₀": l("vận tốc đứng ban đầu (m/s)", "initial vertical velocity (m/s)"),
    "v₀": l("tốc độ đầu (m/s)", "launch speed (m/s)"),
    θ:
      m.id === 0
        ? l("góc ném (°)", "launch angle (°)")
        : l("góc lệch (°)", "angle (°)"),
    x: l("độ dời ngang (m)", "horizontal displacement (m)"),
    y: l("độ cao (m)", "height (m)"),
    "y₀": l("độ cao đầu (m)", "release height (m)"),
    g: l("độ lớn gia tốc rơi (m/s²)", "gravity magnitude (m/s²)"),
    t: l("thời gian đã bay (s)", "elapsed time (s)"),
    T: l("thời gian bay (s)", "flight time (s)"),
    H: l("độ cao lớn nhất (m)", "maximum height (m)"),
    R: l("tầm xa (m)", "range (m)"),
    "T₀": l("chu kỳ góc nhỏ (s)", "small-angle period (s)"),
    L: l("chiều dài dây (m)", "length (m)"),
    S: l("lực căng (N)", "tension (N)"),
    P: l("trọng lực (N)", "weight (N)"),
    Fₜ: l("lực kéo về (N)", "restoring force (N)"),
    v: l("tốc độ (m/s)", "speed (m/s)"),
    K: l("động năng (J)", "kinetic energy (J)"),
    U: l("thế năng (J)", "potential energy (J)"),
    E: l("cơ năng (J)", "total energy (J)"),
    m: l("khối lượng (kg)", "mass (kg)"),
    f: l("tiêu cự (cm)", "focal length (cm)"),
    d: l("khoảng vật (cm)", "object distance (cm)"),
    "d′": l("khoảng ảnh (cm)", "image distance (cm)"),
    M: l("độ phóng đại", "magnification"),
  };
  return names[k] ?? meaning(k, l, m);
}
