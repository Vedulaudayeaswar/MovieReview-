import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";

function generatePositions(count) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 20;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }
  return pos;
}

function generateColors(count) {
  const cols = new Float32Array(count * 3);
  const palette = [
    [0.42, 0.36, 0.91],
    [0.63, 0.61, 1.0],
    [0.91, 0.36, 0.42],
    [1.0, 0.84, 0.0],
  ];
  for (let i = 0; i < count; i++) {
    const c = palette[Math.floor(Math.random() * palette.length)];
    cols[i * 3] = c[0];
    cols[i * 3 + 1] = c[1];
    cols[i * 3 + 2] = c[2];
  }
  return cols;
}

const DEFAULT_POSITIONS = generatePositions(800);
const DEFAULT_COLORS = generateColors(800);

function Particles({ count = 800 }) {
  const mesh = useRef();
  const positions =
    count === 800 ? DEFAULT_POSITIONS : generatePositions(count);
  const colors = count === 800 ? DEFAULT_COLORS : generateColors(count);

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y = state.clock.elapsedTime * 0.03;
      mesh.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.02) * 0.1;
    }
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        vertexColors
        transparent
        opacity={0.7}
        sizeAttenuation
      />
    </points>
  );
}

function FloatingRing({ position, rotation, scale = 1 }) {
  const mesh = useRef();
  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.x += 0.003;
      mesh.current.rotation.z += 0.002;
      mesh.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.3;
    }
  });
  return (
    <mesh ref={mesh} position={position} rotation={rotation} scale={scale}>
      <torusGeometry args={[1.5, 0.02, 16, 100]} />
      <meshBasicMaterial color="#6c5ce7" transparent opacity={0.3} />
    </mesh>
  );
}

function GlowingSphere() {
  const mesh = useRef();
  useFrame((state) => {
    if (mesh.current) {
      mesh.current.scale.setScalar(
        1 + Math.sin(state.clock.elapsedTime * 0.8) * 0.05,
      );
    }
  });
  return (
    <mesh ref={mesh} position={[4, 0, -5]}>
      <sphereGeometry args={[1.5, 32, 32]} />
      <meshBasicMaterial color="#6c5ce7" transparent opacity={0.08} />
    </mesh>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 60 }}
      style={{ background: "transparent" }}
      dpr={[1, 1.5]}
    >
      <ambientLight intensity={0.3} />
      <Particles />
      <FloatingRing
        position={[-3, 1, -3]}
        rotation={[0.5, 0.3, 0]}
        scale={0.8}
      />
      <FloatingRing
        position={[5, -1, -4]}
        rotation={[0.2, 0.8, 0]}
        scale={1.2}
      />
      <GlowingSphere />
    </Canvas>
  );
}
