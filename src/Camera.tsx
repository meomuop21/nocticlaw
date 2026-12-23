import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  Scan,
  Orbit,
} from "lucide-react";
import type { ComponentRef, RefObject } from "react";
import type { OrbitControls } from "@react-three/drei";

export type OrbitRef = RefObject<ComponentRef<typeof OrbitControls> | null>;

export function Camera({ en, orbit }: { en: boolean; orbit: OrbitRef }) {
  const icons = [
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    ChevronDown,
    ZoomIn,
    ZoomOut,
    Scan,
  ];
  const labels = en
    ? [
        "Orbit left",
        "Orbit right",
        "Tilt up",
        "Tilt down",
        "Zoom in",
        "Zoom out",
        "Reset camera",
      ]
    : [
        "Xoay trái",
        "Xoay phải",
        "Nâng góc nhìn",
        "Hạ góc nhìn",
        "Phóng to",
        "Thu nhỏ",
        "Đặt lại góc nhìn",
      ];
  function move(j: number) {
    const c = orbit.current;
    if (!c) return;
    const delta = Math.PI / 12;
    switch (j) {
      case 0:
      case 1:
        c.setAzimuthalAngle(c.getAzimuthalAngle() + (j === 0 ? -delta : delta));
        break;
      case 2:
      case 3:
        c.setPolarAngle(c.getPolarAngle() + (j === 2 ? -delta : delta));
        break;
      case 4:
        c.dollyIn(0.82);
        break;
      case 5:
        c.dollyOut(0.82);
        break;
      case 6:
        c.reset();
    }
  }
  return (
    <details className="camera">
      <summary>
        <Orbit size={17} />
        {en ? "Camera controls" : "Điều khiển góc nhìn"}
        <ChevronDown size={16} />
      </summary>
      <div>
        {icons.map((Icon, j) => (
          <button
            key={j}
            className="btn ghost"
            aria-label={labels[j]}
            title={labels[j]}
            onClick={() => move(j)}
          >
            <Icon />
          </button>
        ))}
      </div>
      <p>
        {en
          ? "Drag to orbit. Scroll or pinch to zoom."
          : "Kéo để xoay. Cuộn hoặc chụm hai ngón tay để thu phóng."}
      </p>
    </details>
  );
}
