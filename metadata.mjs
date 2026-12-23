import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const pages = {
  lab: [
    "Noctic Lab",
    "Thư viện thí nghiệm vật lý 2D và 3D miễn phí bằng tiếng Việt và tiếng Anh.",
  ],
  about: ["Giới thiệu", "Câu chuyện của Duan Nguyen và sứ mệnh của NocticLaw."],
  impact: [
    "Tác động và lộ trình",
    "Mục tiêu tiếp cận giáo dục vật lý ở vùng nông thôn Việt Nam.",
  ],
  projectile: [
    "Chuyển động ném xiên",
    "Thay đổi tốc độ, góc ném và trọng lực để khám phá quỹ đạo.",
  ],
  pendulum: [
    "Con lắc đơn",
    "So sánh chu kỳ góc nhỏ và chu kỳ thực của con lắc lý tưởng.",
  ],
  optics: ["Quang hình học", "Dựng ảnh thật và ảnh ảo qua thấu kính hội tụ."],
};
const github = process.argv[2] === "--github";
const out = github ? "dist-pages" : "dist";
const origin = github
  ? "https://meomuop21.github.io/nocticlaw/"
  : "https://nocticlaw.com/";
const html = readFileSync(out + "/index.html", "utf8").replace(
  "https://nocticlaw.com/social.png",
  origin + "social.png",
);
function canonical(path) {
  return `<link rel="canonical" href="${origin}${path}"><meta property="og:url" content="${origin}${path}"></head>`;
}
writeFileSync(out + "/index.html", html.replace("</head>", canonical("")));
if (github) {
  writeFileSync(out + "/.nojekyll", "");
  writeFileSync(
    out + "/robots.txt",
    "User-agent: *\nAllow: /\nSitemap: " + origin + "sitemap.xml\n",
  );
  const urls = ["", ...Object.keys(pages).map((name) => name + "/")];
  writeFileSync(
    out + "/sitemap.xml",
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.map((path) => `<url><loc>${origin}${path}</loc></url>`).join("") +
      "</urlset>",
  );
}
// Cloudflare Pages serves the nearest 404.html with a real 404 response.
// Keep the SPA entry and absolute asset paths so nested URLs still work.
writeFileSync(
  out + "/404.html",
  html
    .replaceAll("NocticLaw | Noctic Lab", "404 | NocticLaw")
    .replace("</head>", '<meta name="robots" content="noindex"></head>'),
);
for (const [path, [name, description]] of Object.entries(pages)) {
  if (github) mkdirSync(out + "/" + path, { recursive: true });
  writeFileSync(
    out + "/" + path + (github ? "/index.html" : ".html"),
    html
      .replaceAll("NocticLaw | Noctic Lab", name + " | NocticLaw")
      .replace(
        /(<meta\s+(?:name="description"|property="og:description")\s+content=")[^"]+/g,
        "$1" + description,
      )
      .replace("</head>", canonical(github ? path + "/" : path)),
  );
}
