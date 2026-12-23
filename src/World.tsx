import { memo } from "react";
import { Line } from "@react-three/drei";
import type { Frame } from "./model";

type P = [number, number, number];
function Block({
  at,
  size,
  c,
  tilt = 0,
}: {
  at: P;
  size: P;
  c: string;
  tilt?: number;
}) {
  return (
    <mesh position={at} rotation={[0, 0, tilt]}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
function Ring({
  at,
  r,
  w,
  c,
  rotation = [Math.PI / 2, 0, 0],
}: {
  at: P;
  r: number;
  w: number;
  c: string;
  rotation?: P;
}) {
  return (
    <mesh position={at} rotation={rotation}>
      <torusGeometry args={[r, w, 6, 48]} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
function Ground({ y, c }: { y: number; c: string }) {
  return <Block at={[0, y - 0.09, 0]} size={[23, 0.18, 11]} c={c} />;
}
const Court = memo(function Court() {
  return (
    <group position={[0, -2.24, 0]}>
      <Ground y={0} c="#255071" />
      <Block at={[3, 0.008, 0]} size={[3.5, 0.01, 3]} c="#ad6043" />
      <Block at={[0, 0.016, 0]} size={[0.045, 0.008, 8]} c="#b6d5ed" />
      <Ring at={[0, 0.03, 0]} r={1.26} w={0.023} c="#e1d3b1" />
      <Ring at={[1.25, 0.03, 0]} r={0.95} w={0.021} c="#fff6d5" />
      {[1.5, -1.5, 4, -4].map((z) => (
        <Block
          key={z}
          at={[Math.abs(z) < 2 ? 3 : 0, 0.023, z]}
          size={[Math.abs(z) < 2 ? 3.5 : 9.5, 0.015, 0.038]}
          c="#e1d3b1"
        />
      ))}
      {[-4.75, 4.75, 1.25].map((x) => (
        <Block
          key={x}
          at={[x, 0.023, 0]}
          size={[0.038, 0.015, x === 1.25 ? 3 : 8]}
          c="#e1d3b1"
        />
      ))}
      <group position={[4.13, 0, -0.95]} rotation={[0, -0.68, 0]}>
        <Block at={[0, 1.22, -0.26]} size={[0.12, 2.44, 0.12]} c="#80acca" />
        <Block at={[0, 0.09, -0.26]} size={[0.64, 0.18, 0.75]} c="#182b42" />
        <Block at={[0, 2.65, -0.13]} size={[1.46, 0.96, 0.09]} c="#c1deea" />
        <Block at={[0, 2.65, -0.07]} size={[1.31, 0.82, 0.02]} c="#325673" />
        <Line
          points={[
            [-0.31, 2.43, 0],
            [-0.31, 2.85, 0],
            [0.31, 2.85, 0],
            [0.31, 2.43, 0],
            [-0.31, 2.43, 0],
          ]}
          color="#ffbd6b"
          lineWidth={2}
        />
        <Ring at={[0, 2.44, 0.36]} r={0.34} w={0.046} c="#ff5930" />
        <mesh position={[0, 2.15, 0.36]}>
          <cylinderGeometry args={[0.31, 0.19, 0.56, 10, 3, true]} />
          <meshBasicMaterial wireframe color="#dae5ef" />
        </mesh>
      </group>
    </group>
  );
});
const Park = memo(function Park() {
  return (
    <group>
      <Ground y={-2.56} c="#1a4852" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Block
          key={i}
          at={[0, -2.55, (i - 2) * 1.15]}
          size={[10, 0.025, 1.13]}
          c={i % 2 ? "#315c66" : "#285564"}
        />
      ))}
      <Block at={[0, 2.09, -1.8]} size={[0.28, 0.27, 4.9]} c="#ffae56" />
      {[-3.85, -0.55].map((z) => (
        <group key={z}>
          {[-1, 1].map((sign) => (
            <group key={sign}>
              <Block
                at={[sign * 1.78, -0.22, z]}
                size={[0.18, 6.05, 0.18]}
                c="#3585ab"
                tilt={sign * 0.665}
              />
              <Block
                at={[sign * 3.5, -2.38, z]}
                size={[0.48, 0.33, 0.48]}
                c="#1b354a"
              />
            </group>
          ))}
          <Block at={[0, -1.4, z]} size={[5.32, 0.12, 0.12]} c="#367391" />
        </group>
      ))}
    </group>
  );
});
const Vista = memo(function Vista({ park }: { park: boolean }) {
  return (
    <group>
      {Array.from({ length: 13 }, (_, j) => {
        const h = 1.2 + 0.7 * Math.sin(j * 1.7);
        return (
          <group key={j} position={[(j - 6) * 1.45, -2.6, -6.3]}>
            {park ? (
              <>
                <mesh position={[0, h, 0]}>
                  <coneGeometry args={[1, h * 2, 7]} />
                  <meshStandardMaterial color="#194754" />
                </mesh>
                <mesh position={[0, h * 1.5, 0]}>
                  <coneGeometry args={[0.77, h * 1.8, 7]} />
                  <meshStandardMaterial color="#26545e" />
                </mesh>
              </>
            ) : (
              <>
                <Block at={[0, h, 0]} size={[1.32, h * 2, 1]} c="#263e5d" />
                {[0, 1, 2].map((i) => (
                  <Block
                    key={i}
                    at={[(i - 1) * 0.34, 2 * h - 0.42, 0.51]}
                    size={[0.15, 0.17, 0.03]}
                    c={i === j % 3 ? "#e3ae72" : "#45658a"}
                  />
                ))}
              </>
            )}
          </group>
        );
      })}
    </group>
  );
});
function Basketball({ m }: { m: Frame }) {
  return (
    <group position={[...m.center, 0]}>
      <mesh>
        <sphereGeometry args={[0.236, 28, 20]} />
        <meshStandardMaterial color="#ff7726" roughness={0.8} />
      </mesh>
      {[
        [0, 0, 0],
        [0, 1.36, 0],
        [1.35, 0, 0],
      ].map((r, j) => (
        <Ring
          key={j}
          at={[0, 0, 0]}
          rotation={r as P}
          r={0.235}
          c="#49211c"
          w={0.013}
        />
      ))}
    </group>
  );
}
function Letter({ x, h, c }: { x: number; h: number; c: string }) {
  return (
    <group
      position={[x, 0, 0]}
      scale={[Math.min(0.82, Math.abs(h) * 0.58), h, 0.07]}
    >
      <Block size={[0.32, 1, 1]} at={[0, 0.5, 0]} c={c} />
      <Block size={[0.78, 0.17, 1]} at={[0.47, 0.915, 0]} c={c} />
      <Block size={[0.56, 0.16, 1]} at={[0.37, 0.55, 0]} c={c} />
    </group>
  );
}
function Glass({ m }: { m: Frame }) {
  const { x, h, imageX, imageH } = m.glass;
  return (
    <>
      <Ground y={-2.67} c="#253451" />
      <Block at={[0, -2.58, 0]} size={[10, 0.12, 1.38]} c="#406483" />
      <group rotation={[0, Math.PI / 2, 0]}>
        <Ring
          at={[0, 0, 0]}
          r={2.16}
          w={Math.min(0.108, m.lensRadius)}
          c="#f8cb84"
          rotation={[0, 0, 0]}
        />
        <mesh scale={[2.14, 2.14, m.lensRadius]}>
          <sphereGeometry args={[1, 36, 24]} />
          <meshStandardMaterial
            color="#49cfff"
            transparent
            opacity={0.26}
            depthWrite={false}
          />
        </mesh>
        <group rotation={[0, 0, 0.99]}>
          <Block at={[0, -2.85, 0]} size={[0.29, 1.48, 0.25]} c="#ed9254" />
          <Block at={[0, -2.36, 0]} size={[0.33, 0.3, 0.32]} c="#ffcd88" />
        </group>
      </group>
      <Letter x={x} h={h} c="#49eece" />
      {imageX !== null && imageH !== null && (
        <Letter x={imageX} h={imageH} c="#ff9ac7" />
      )}
    </>
  );
}
export function World({ m }: { m: Frame }) {
  const {
    id,
    center: [x],
    length,
    q,
  } = m;
  return (
    <>
      <ambientLight intensity={1.45} />
      <directionalLight position={[-4, 7, 5]} intensity={2.5} />
      <pointLight position={[3, 2, -3]} color="#79dfff" intensity={24} />
      {id !== 2 && (
        <>
          <Vista park={id === 1} />
          <mesh
            position={[x, id === 0 ? -2.19 : -2.52, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[0.42, 0.32, 1]}
          >
            <circleGeometry args={[1, 24]} />
            <meshBasicMaterial transparent color="#03132a" opacity={0.46} />
          </mesh>
        </>
      )}
      {id === 0 ? (
        <>
          <Court />
          <Basketball m={m} />
        </>
      ) : id === 1 ? (
        <>
          <Park />
          <group position={[0, 2, 0]} rotation={[0, 0, q]}>
            <mesh position={[0, -length / 2, 0]}>
              <cylinderGeometry args={[0.033, 0.033, length, 10]} />
              <meshStandardMaterial color="#67eedd" />
            </mesh>
            <mesh position={[0, -length, 0]}>
              <sphereGeometry args={[0.29, 32, 20]} />
              <meshStandardMaterial
                color="#ff9346"
                metalness={0.46}
                roughness={0.26}
              />
            </mesh>
            <Ring at={[0, -length, 0]} r={0.29} w={0.02} c="#895332" />
            <mesh>
              <sphereGeometry args={[0.14, 20, 12]} />
              <meshStandardMaterial color="#e9edff" />
            </mesh>
          </group>
        </>
      ) : (
        <Glass m={m} />
      )}
    </>
  );
}
