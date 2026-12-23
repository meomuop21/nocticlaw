import type { Frame } from "./model";
import { memo } from "react";

// A quiet, fixed backdrop keeps the measured geometry in the foreground.
const Setting = memo(function Setting({ id }: { id: number }) {
  return (
    <>
      <defs>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#0c1930" />
          <stop offset="1" stopColor={["#255476", "#1e4d52", "#24425d"][id]} />
        </linearGradient>
        <linearGradient id="bar">
          <stop stopColor="#db813c" />
          <stop offset=".4" stopColor="#ffe090" />
          <stop offset="1" stopColor="#ec9844" />
        </linearGradient>
        <pattern
          id="panels"
          patternUnits="userSpaceOnUse"
          width=".95"
          height=".64"
        >
          <rect x=".17" y=".21" width=".17" height=".1" fill="#486383" />
          <rect x=".56" y=".21" width=".17" height=".1" fill="#b1a17b" />
        </pattern>
      </defs>
      {id === 0 && (
        <g opacity=".63">
          {Array.from({ length: 19 }, (_, j) => {
            const h = 1.55 + Math.sin(j * 17.4) * 0.75;
            return (
              <g key={j} transform={`translate(${(j - 9) * 1.2} -2.24)`}>
                <rect width="1.14" height={h} fill="#233e5b" />
                <rect
                  width="1.14"
                  height={h}
                  fill="url(#panels)"
                  opacity=".55"
                />
              </g>
            );
          })}
        </g>
      )}
      {id === 1 && (
        <>
          <path
            d="M-30 -3V0L-9 -.4 -7 .67 -5 -.25 -3 .32 0 -1.08 4 .06 6 1.14 9 .02 30 .29V-3Z"
            fill="#1c4353"
            opacity=".72"
          />
          <path
            d="M-30 -3V-1L-8 -.6 -6 .44 -4 -.83 -3.6 -.6 -1 -1.6 3 -.87 5 .1 8 -.54 11 .38 30 -.54V-3Z"
            fill="#173a46"
          />
          {Array.from({ length: 22 }, (_, j) => {
            const u = (j - 10.5) * 1.05;
            return (
              <path
                key={j}
                transform={`translate(${u} -2.5) scale(1 ${0.7 + Math.abs(u) * 0.05 + 0.19 * Math.sin(j * 3)})`}
                d="M-.7 0L-.31 .87H-.55L-.2 1.67H-.4L0 2.73 .4 1.67H.2L.55 .87H.31L.7 0Z"
                fill={j % 2 ? "#10303c" : "#102839"}
              />
            );
          })}
        </>
      )}
      <path
        d={`M-40 ${[-2.24, -2.5, -2.68][id]}h80v-10h-80Z`}
        fill="url(#ground)"
      />
    </>
  );
});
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
      <Setting id={m.id} />
      {m.id === 0 ? (
        <>
          <path
            d="M1.5 -2.68H5.15L5.7 -3.38H1.6Z"
            fill="#915645"
            stroke="#ddc0b5"
            strokeWidth=".02"
          />
          <ellipse
            cx={x}
            cy="-2.32"
            rx=".29"
            ry=".055"
            opacity=".55"
            fill="#010c1c"
          />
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
          <path
            d="M-4.2 -2.24H-2.8M-3.5 -2.24v.24"
            stroke="#8dbdcd"
            strokeWidth=".06"
          />
          {m.y0 > 0 && (
            <path
              d={"M-3.5 -2.24V" + (m.shapes[0].p[0][1] - 0.24) + "h.34h-.68"}
              stroke="#6597ad"
              strokeWidth=".1"
              fill="none"
            />
          )}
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
          <path d="M-5.7 -2.51H5.7L6.8 -3.3H-6.8Z" fill="#295461" />
          <ellipse cx={x} cy="-2.96" rx=".38" ry=".086" fill="#0e2334" />
          <path
            d="M-4.33 -2.5L-2.84 2.25H2.84L4.33 -2.5"
            fill="none"
            stroke="#26516d"
            strokeWidth=".18"
          />
          <path
            d="M-4.32 -2.63H-3.66M3.66 -2.63H4.32"
            stroke="#071625"
            strokeWidth=".23"
          />
          <path
            d="M-4 -2.5L-2.8 2.25H2.8L4 -2.5"
            stroke="#42799c"
            strokeWidth=".21"
            fill="none"
          />
          <path d="M-3 2.25H3" stroke="url(#bar)" strokeWidth=".23" />
          <path
            d={`M0 2.25V2L${x} ${y}`}
            fill="none"
            stroke="#5bf3d5"
            strokeWidth=".065"
          />
          <circle cy={2} r=".14" fill="#fff" />
          <g transform={`rotate(${m.angle} 0 2)`}>
            <path
              d={`M0 2L-.5 ${2 - m.length}H.5Z`}
              stroke="#8cecd8"
              strokeWidth=".04"
              fill="none"
            />
            <rect
              x="-.68"
              y={1.89 - m.length}
              width="1.36"
              height=".22"
              rx=".1"
              fill="url(#bar)"
            />
            <circle cy={2 - m.length} r=".11" fill="white" />
          </g>
        </>
      ) : (
        <>
          <path d="M-5.6 -2.48H5.6L6.1 -2.68H-6.1Z" fill="#3b6583" />
          <path d="M-6 -2.68H6" stroke="#49617b" strokeWidth=".23" />
          <path
            d="M.39 -1.65L1.68 -2.97"
            strokeLinecap="round"
            stroke="#ec9155"
            strokeWidth=".24"
          />
          <ellipse
            rx={Math.min(
              0.56,
              Math.abs(m.glass.x) * 0.42,
              Math.abs(m.glass.imageX ?? 2) * 0.42,
            )}
            ry={2.18}
            stroke="#ffd593"
            strokeWidth=".08"
            fill="#2384a5"
            fillOpacity=".45"
          />
          <path
            d="M-.38 1.12Q-.22 1.98 .02 1.94"
            stroke="#d5f7ff"
            strokeWidth=".06"
            fill="none"
            opacity=".7"
          />
          {letter(m.glass.x, m.glass.h, "#49eece")}
          {m.showImage &&
            m.glass.imageX !== null &&
            m.glass.imageH !== null &&
            letter(m.glass.imageX, m.glass.imageH, "#ff9ac7")}
        </>
      )}
    </g>
  );
}
