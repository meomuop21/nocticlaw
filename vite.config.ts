import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { execFileSync } from "node:child_process";
const commit = execFileSync("git", ["rev-parse", "--short=7", "HEAD"], {
  encoding: "utf8",
}).trim();
export default {
  define: { "import.meta.env.VITE_COMMIT": JSON.stringify(commit) },
  plugins: [react(), tailwind()],
};
