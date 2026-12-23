import type { Frame } from "./model";
export function Flat({ m }: { m: Frame }) {
  const [x, y] = m.center;
  function letter(x: number, h: number, c: string) {
    return (
      <path
        d="M0 0V1H.8M0 .55H.6"
        stroke={c}
        strokeWidth=".18"
        transform={`translate(${x} ${h * 0.06}) scale(${Math.min(0.82, Math.abs(h) * 0.58)} ${h * 0.86})`}
        fill="none"
      />
    );
  }
  return (
    <g>
      <defs>
        <radialGradient id="ball-shade" cx=".25" cy=".72" r=".84">
          <stop stopColor="#ffd57d" />
          <stop offset=".5" stopColor="#ff872c" />
          <stop offset="1" stopColor="#aa3821" />
        </radialGradient>
      </defs>
      {m.id === 0 ? (
        <>
          <path d="M-7 -2.24H7L8 -5H-8Z" fill="#30527b" />
          <path
            d="M-5 -2.5H5L6 -3.6H-6ZM0 -2.5V-3.6"
            stroke="#a6c8ee"
            strokeWidth=".035"
            fill="none"
          />
          <ellipse
            cx="0"
            cy="-3.05"
            rx="1.2"
            ry=".28"
            stroke="#bed8fe"
            fill="none"
            strokeWidth=".04"
          />
          <path d="M4.4 -2.3V.5" stroke="#a0bfce" strokeWidth=".12" />
          <rect
            x="3.77"
            y=".1"
            width="1.2"
            height=".8"
            stroke="white"
            strokeWidth=".08"
            fill="#317092"
          />
          <path
            d="M3.6 .22L3.77 -.36H4.2L4.38 .22M3.86 .22L3.99 -.36L4.15 .22"
            stroke="white"
            strokeWidth=".04"
            fill="none"
          />
          <path d="M3.56 .22H4.4" stroke="#ff7534" strokeWidth=".1" />
          <g transform={`translate(${x} ${y})`}>
            <circle r=".25" fill="url(#ball-shade)" />
            <path
              d="M-.24 0H.24M0 .24V-.24M-.15 .2Q.02 0 -.15 -.2M.15 .2Q-.02 0 .15 -.2"
              stroke="#472527"
              fill="none"
              strokeWidth=".024"
            />
          </g>
        </>
      ) : m.id === 1 ? (
        <>
          <path d="M-7 -2.5H7V-5H-7Z" fill="#22444d" />
          <path
            d="M-4 -2.5L-2.8 2.25H2.8L4 -2.5"
            stroke="#42799c"
            strokeWidth=".21"
            fill="none"
          />
          <path d="M-3 2.25H3" stroke="#ffaf50" strokeWidth=".23" />
          <path d={`M0 2.25V2L${x} ${y}`} stroke="#5bf3d5" strokeWidth=".065" />
          <circle cy={2} r=".14" fill="#fff" />
          <circle cx={x} cy={y} r=".29" fill="url(#ball-shade)" />
        </>
      ) : (
        <>
          <path d="M-6 -2.68H6" stroke="#49617b" strokeWidth=".23" />
          <path d="M.39 -1.65L1.68 -2.97" stroke="#ec9155" strokeWidth=".24" />
          <ellipse
            rx={Math.max(0.62, m.lensRadius)}
            ry={2.18}
            stroke="#ffd593"
            strokeWidth=".08"
            fill="#2384a5"
            fillOpacity=".45"
          />
          {letter(m.glass.x, m.glass.h, "#49eece")}
          {m.glass.imageX !== null &&
            m.glass.imageH !== null &&
            letter(m.glass.imageX, m.glass.imageH, "#ff9ac7")}
        </>
      )}
    </g>
  );
}
