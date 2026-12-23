import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Matrix4 } from "three";
import { memo, useLayoutEffect, useRef } from "react";
import type { OrbitRef } from "./Camera";
import { World } from "./World";
import type { Frame } from "./model";

function Projection({ publish }: { publish: (m: number[]) => void }) {
  const { size, camera, invalidate } = useThree();
  const prev = useRef(new Matrix4());
  useLayoutEffect(() => {
    if ("fov" in camera) {
      camera.fov =
        (2 *
          Math.atan(Math.max(3.52, (5.65 * size.height) / size.width) / 13) *
          180) /
        Math.PI;
      camera.updateProjectionMatrix();
      invalidate();
    }
  }, [camera, size.height, size.width, invalidate]);
  useFrame(() => {
    camera.updateMatrixWorld();
    const m = new Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    if (!prev.current.equals(m)) {
      prev.current = m;
      publish(m.elements);
    }
  });
  return null;
}
function Scene({
  orbit,
  m,
  fail,
  publish,
}: {
  visible: boolean;
  orbit: OrbitRef;
  m: Frame;
  fail: () => void;
  publish: (m: number[]) => void;
}) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, innerWidth < 720 ? 1 : 1.5]}
      camera={{
        position: m.id === 2 ? [5.8, 1.45, 11.6] : [0, 2.5, 13],
        fov: 31,
      }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", () => {
          if (gl.domElement.isConnected) fail();
        })
      }
    >
      <World m={m} />
      <OrbitControls
        ref={orbit}
        enableDamping={false}
        enablePan={false}
        minDistance={6}
        maxDistance={21}
        minPolarAngle={0.7}
        maxPolarAngle={m.id === 2 ? 2.2 : Math.PI / 2}
        minAzimuthAngle={-1.12}
        maxAzimuthAngle={1.12}
      />
      <Projection publish={publish} />
    </Canvas>
  );
}
export default memo(Scene, (_prev, next) => !next.visible);
