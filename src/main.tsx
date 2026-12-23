import { base, page, routes } from "./routes";
import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowUpRight,
  Globe2,
  Menu,
  X,
  Box,
  FlaskConical,
} from "lucide-react";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "./style.css";
import Atom from "./Atom";
const Lab = lazy(() => import("./Lab"));
function Art({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 360 168" aria-hidden="true" className="art">
      <defs>
        <radialGradient id={"ball" + i} cx=".32" cy=".22" r=".8">
          <stop stopColor="white" />
          <stop offset=".25" stopColor="currentColor" />
          <stop offset=".85" stopColor="#081c3c" />
          <stop offset="1" stopColor="currentColor" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        {i === 0 ? (
          <>
            <path d="M20 140H340M63 154V50" opacity=".35" />
            <path d="M63 140Q180 -69 297 140" strokeDasharray="5 5" />
            <path d="M63 140Q133 15 203 40M203 40l43 16-7-10m7 10-12 3" />
            <circle
              cx="203"
              cy="40"
              r="11"
              fill="url(#ball0)"
              className="shine"
            />
          </>
        ) : i === 1 ? (
          <>
            <path
              d="M180 12V137M91 101Q180 174 269 101M180 12L91 101"
              strokeDasharray="4 5"
              opacity=".55"
            />
            <path d="M142 12H218M180 12L269 101" />
            <circle cx="180" cy="12" r="5" fill="currentColor" />
            <circle
              cx="269"
              cy="101"
              r="20"
              fill="url(#ball1)"
              className="shine"
            />
          </>
        ) : (
          <>
            <path d="M20 84H340" strokeDasharray="4 6" />
            {[-40, -20, 0, 20, 40].map((y) => (
              <path
                key={y}
                d={`M36 ${84 + y}H180L334 ${84 - y}`}
                className="shine"
              />
            ))}
            <path
              d="M180 16Q136 84 180 152Q224 84 180 16"
              fill="currentColor"
              fillOpacity=".25"
            />
          </>
        )}
      </g>
    </svg>
  );
}
function App() {
  const [en, set] = useState(() => {
      try {
        return localStorage.lang === "en";
      } catch {
        return false;
      }
    }),
    [open, toggle] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    nav.current?.querySelector("a")?.focus();
    function outside(event: Event) {
      if (
        event.target instanceof Node &&
        !nav.current?.contains(event.target) &&
        !menu.current?.contains(event.target)
      )
        toggle(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        toggle(false);
        menu.current?.focus();
      }
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  const l = (v: string, e: string) => (en ? e : v);
  const names = en
    ? [
        "Home",
        "Noctic Lab",
        "About",
        "Impact",
        "Projectile motion",
        "Simple pendulum",
        "Geometric optics",
      ]
    : [
        "Trang chủ",
        "Noctic Lab",
        "Giới thiệu",
        "Tác động",
        "Chuyển động ném xiên",
        "Con lắc đơn",
        "Quang hình học",
      ];
  document.documentElement.lang = en ? "en" : "vi";
  document.title = (names[page] || "404") + " | NocticLaw";
  const launch = (
    <a href={routes[1]} className="btn">
      {l("Mở Noctic Lab", "Launch Lab")} <ArrowRight />
    </a>
  );
  const contact = (
    <a className="accent" href="mailto:duan.nguyen@nocticlaw.com">
      duan.nguyen@nocticlaw.com
    </a>
  );
  const Heading = page === 0 ? "h2" : "h1";
  const CardTitle = page === 0 ? "h3" : "h2";
  const founder = (
    <section className="story">
      <small>NocticLaw · {l("MVP giai đoạn đầu", "Early MVP")}</small>
      <Heading>
        {l("Khoa học không rào cản.", "Science without barriers.")}
      </Heading>
      <p>
        {l(
          "Duan Nguyen lớn lên trong một gia đình có thu nhập thấp ở vùng nông thôn Việt Nam. Từ trải nghiệm thời đi học, Duan sáng lập và phát triển NocticLaw độc lập để học sinh có thể làm thí nghiệm vật lý ngay cả khi trường chưa có phòng thực hành.",
          "Duan Nguyen grew up in a low-income household in rural Vietnam. That experience inspired Duan, the independent solo founder of NocticLaw, to make physics experiments accessible even to students without a school laboratory.",
        )}
      </p>
      <p>
        {l(
          "Mục tiêu là giữ miễn phí các bài học cốt lõi, hỗ trợ điện thoại phổ thông và giúp học sinh tự đối chiếu dự đoán với kết quả.",
          "Our goal is to keep core lessons free, support basic phones and help learners compare predictions with results.",
        )}
      </p>
      {contact}
    </section>
  );
  return (
    <>
      <a href="#content" className="skip">
        {l("Đến nội dung", "Skip to content")}
      </a>
      <header>
        <div className="wrap flex items-center justify-between">
          <a className="brand" href={base}>
            <img src={base + "logo.svg"} width="40" alt="" />
            NocticLaw
          </a>
          <nav
            id="navigation"
            aria-label={l("Điều hướng chính", "Main navigation")}
            ref={nav}
            className={open ? "open" : ""}
          >
            {routes.slice(0, 4).map((r, i) => (
              <a
                key={r}
                href={r}
                aria-current={
                  page === i
                    ? "page"
                    : i === 1 && page >= 4
                      ? "location"
                      : undefined
                }
              >
                {names[i]}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <button
              className="lang"
              aria-label={en ? "VI · Tiếng Việt" : "EN · English"}
              title={en ? "Tiếng Việt" : "English"}
              onClick={() => {
                try {
                  localStorage.lang = en ? "vi" : "en";
                } catch {
                  /* Session-only preference */
                }
                set(!en);
              }}
            >
              <Globe2 />
              {en ? "VI" : "EN"}
            </button>
            {launch}
            <button
              className="menu"
              ref={menu}
              aria-controls="navigation"
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap" id="content" tabIndex={-1}>
        {page === 0 && (
          <section className="hero">
            <div>
              <small className="pill">
                <i />
                {l("Phòng thí nghiệm vật lý 3D", "Interactive 3D physics lab")}
              </small>
              <h1>
                {l("Khám phá vật lý", "Explore physics")}
                <br />
                <em>{l("trong không gian 3D", "in three dimensions")}</em>
              </h1>
              <p>
                {l(
                  "Biến những công thức trừu tượng thành thí nghiệm tương tác. Tự do khám phá, thay đổi thông số và quan sát kết quả theo thời gian thực.",
                  "Turn abstract equations into interactive experiments. Change the variables and watch the results unfold in real time.",
                )}
              </p>
              <div className="actions">
                {launch}
                <a href="#library" className="btn ghost">
                  <Box />
                  {l("Xem thí nghiệm", "View experiments")}
                </a>
              </div>
            </div>
            <Atom en={en} />
          </section>
        )}
        {(page === 0 || page === 1) && (
          <section id="library" tabIndex={-1}>
            <small>
              <FlaskConical size={17} /> Noctic Lab
            </small>
            <div className="flex items-center justify-between">
              <Heading>
                {page === 0
                  ? l("Thí nghiệm nổi bật", "Featured experiments")
                  : l("Thư viện thí nghiệm", "Experiment library")}
              </Heading>
              {page === 0 && (
                <a className="accent more" href={routes[1]}>
                  {l("Xem tất cả", "View all")} <ArrowRight />
                </a>
              )}
            </div>
            <div className="cards">
              {routes.slice(4).map((r, i) => (
                <a className="card" key={r} href={r}>
                  <Art i={i} />
                  <div>
                    <small>
                      0{i + 1} /{" "}
                      {i === 2
                        ? l("Quang học", "Optics")
                        : l("Cơ học", "Mechanics")}
                    </small>
                    <CardTitle className="card-title">
                      {names[i + 4]} <ArrowUpRight />
                    </CardTitle>
                    <p>
                      {
                        (en
                          ? [
                              "Predict the landing point of a ball.",
                              "Compare period and string length.",
                              "Trace light through a converging lens.",
                            ]
                          : [
                              "Dự đoán điểm rơi của quả bóng.",
                              "So sánh chu kỳ và chiều dài dây.",
                              "Theo dõi tia sáng qua thấu kính hội tụ.",
                            ])[i]
                      }
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
        {(page === 0 || page === 2) && founder}
        {page === 3 && (
          <section className="story">
            <small>{l("Mục tiêu và lộ trình", "Goals and roadmap")}</small>
            <Heading>
              {l("Đưa thí nghiệm đến gần hơn", "Bringing experiments closer")}
            </Heading>
            <p>
              {l(
                "Ở vùng nông thôn, thiếu thiết bị và mạng chậm có thể hạn chế giờ thực hành. Noctic Lab hiện có ba mô phỏng miễn phí, không cần tài khoản. Tác động học tập chưa được đo lường.",
                "In rural communities, limited equipment and slow internet can restrict practice. Noctic Lab currently offers three free simulations without accounts. Learning impact has yet to be measured.",
              )}
            </p>
            {(en
              ? [
                  "Test on entry-level phones",
                  "Invite teachers to review Vietnamese lessons",
                  "Pilot offline access and evaluate understanding",
                ]
              : [
                  "Thử trên điện thoại cấu hình thấp",
                  "Mời giáo viên rà soát bài học tiếng Việt",
                  "Thử truy cập ngoại tuyến và đánh giá mức độ hiểu bài",
                ]
            ).map((s, i) => (
              <p key={s}>
                <b className="accent">
                  {l("Dự kiến tháng", "Planned month")} {i + 1}
                </b>{" "}
                · {s}
              </p>
            ))}
            {launch}
          </section>
        )}
        {page >= 4 && (
          <Suspense
            fallback={
              <p role="status">
                {l("Đang tải thí nghiệm…", "Loading experiment…")}
              </p>
            }
          >
            <Lab id={page - 4} title={names[page]} en={en} />
          </Suspense>
        )}
        {page < 0 && (
          <section className="story">
            <Heading>
              404 · {l("Không tìm thấy trang", "Page not found")}
            </Heading>
            <a className="btn" href={base}>
              {names[0]}
            </a>
          </section>
        )}
      </main>
      <footer className="wrap">
        NocticLaw · {l("Khoa học không rào cản.", "Science without barriers.")}{" "}
        · MVP
        <details>
          <summary>{l("Quyền riêng tư", "Privacy")}</summary>
          {l(
            "Trình duyệt chỉ lưu lựa chọn ngôn ngữ. Mô phỏng chạy trên thiết bị, không có mã theo dõi. Nhà cung cấp lưu trữ có thể ghi nhật ký truy cập.",
            "Only language preference is saved locally. Simulations run on device without trackers. Hosting providers may log requests.",
          )}
        </details>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
