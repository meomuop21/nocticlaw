// Project sites on GitHub Pages serve a directory per route under the repository path.
export const base = import.meta.env.BASE_URL;
const paths = [
  "",
  "lab",
  "about",
  "impact",
  "projectile",
  "pendulum",
  "optics",
];
export const routes = paths.map(
  (path) => base + path + (path && base !== "/" ? "/" : ""),
);
const pathname = location.pathname.replace(/\/index\.html$/, "/");
export const page = pathname.startsWith(base)
  ? paths.indexOf(pathname.slice(base.length).replace(/\/$/, ""))
  : -1;
