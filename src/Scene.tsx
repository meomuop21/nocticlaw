import { Canvas } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import type { Shape } from "./physics";
import { memo } from "react";
import type { OrbitRef } from "./Camera";

// Drei rebuilds line geometry when the points array changes identity.
const Segment = memo(
  function Segment({ p, c, dashed }: Shape) {
    return (
      <Line
        points={p}
        color={c}
        lineWidth={2.25}
        dashed={dashed}
        dashSize={0.1}
        gapSize={0.08}
      />
    );
  },
  (a, b) =>
    a.c === b.c &&
    a.dashed === b.dashed &&
    a.p.length === b.p.length &&
    a.p.every(([x, y], j) => x === b.p[j][0] && y === b.p[j][1]),
);
function Scene({
  lensRadius,
  orbit,
  shapes,
  floor,
  id,
  fail,
}: {
  visible: boolean;
  lensRadius: number;
  orbit: OrbitRef;
  shapes: Shape[];
  floor: number;
  id: number;
  fail: () => void;
}) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, innerWidth < 720 ? 1 : 1.5]}
      camera={{ position: [0, id === 0 ? 2 : 0.65, 12], fov: 31 }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", () => {
          // Fiber releases a detached canvas when switching modes.
          if (gl.domElement.isConnected) fail();
        })
      }
    >
      <ambientLight intensity={1.3} />
      <directionalLight position={[-3, 6, 4]} intensity={3} />
      <gridHelper
        args={[14, 28, "#367791", "#18344b"]}
        position={[0, floor, 0]}
      />
      {shapes.map(({ c, r, p, dashed }, i) =>
        r ? (
          <mesh key={i} position={[...p[0], 0]}>
            <sphereGeometry args={[r, 24, 16]} />
            <meshStandardMaterial color={c} />
          </mesh>
        ) : (
          <Segment key={i} p={p} c={c} dashed={dashed} />
        ),
      )}
      {id === 2 && (
        <mesh scale={[lensRadius, 2.2, 2.2]}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshStandardMaterial
            transparent
            opacity={0.22}
            color="#46f8ff"
            depthWrite={false}
          />
        </mesh>
      )}
      <OrbitControls
        ref={orbit}
        enableDamping={false}
        enablePan={false}
        minDistance={3}
        maxDistance={24}
        minPolarAngle={0.4}
        maxPolarAngle={id === 0 ? Math.PI / 2 : 2.6}
        minAzimuthAngle={-1.35}
        maxAzimuthAngle={1.35}
      />
    </Canvas>
  );
}

// Keep camera state while students scroll to the live readouts.
export default memo(Scene, (_before, next) => !next.visible);
