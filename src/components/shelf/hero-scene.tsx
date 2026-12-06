"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const IVORY = "#f2e9d8";
const INK = "#12101a";

function enamel(color = IVORY) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.32}
      metalness={0.06}
      clearcoat={0.65}
      clearcoatRoughness={0.22}
      sheen={0.25}
      sheenColor="#ffe9cf"
    />
  );
}

function Pawn({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const profile = useMemo(() => {
    const points: [number, number][] = [
      [0, 0],
      [0.3, 0],
      [0.3, 0.045],
      [0.24, 0.075],
      [0.235, 0.1],
      [0.14, 0.15],
      [0.115, 0.24],
      [0.105, 0.4],
      [0.155, 0.44],
      [0.115, 0.47],
      [0.185, 0.5],
      [0.19, 0.53],
      [0.15, 0.56],
      [0.06, 0.6],
      [0, 0.61],
    ];
    return points.map(([x, y]) => new THREE.Vector2(x, y));
  }, []);

  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 48]} />
        {enamel()}
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <sphereGeometry args={[0.16, 32, 24]} />
        {enamel()}
      </mesh>
    </group>
  );
}

function Rook({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const crown = Array.from({ length: 8 }).map((_, index) => {
    const angle = (index / 8) * Math.PI * 2;
    return { angle, key: index };
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.38, 0.12, 56]} />
        {enamel()}
      </mesh>
      <mesh position={[0, 0.14, 0]} castShadow>
        <torusGeometry args={[0.3, 0.035, 16, 56]} />
        {enamel()}
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.235, 0.28, 0.42, 56]} />
        {enamel()}
      </mesh>
      <mesh position={[0, 0.58, 0]} castShadow>
        <torusGeometry args={[0.26, 0.045, 16, 56]} />
        {enamel()}
      </mesh>
      <mesh position={[0, 0.68, 0]} castShadow>
        <cylinderGeometry args={[0.31, 0.27, 0.16, 56]} />
        {enamel()}
      </mesh>
      {crown.map(({ angle, key }) => (
        <mesh
          key={key}
          position={[Math.cos(angle) * 0.26, 0.82, Math.sin(angle) * 0.26]}
          rotation={[0, -angle, 0]}
          castShadow
        >
          <boxGeometry args={[0.11, 0.14, 0.13]} />
          {enamel()}
        </mesh>
      ))}
      <mesh position={[0, 0.76, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.01, 48]} />
        <meshStandardMaterial color="#2a2434" roughness={0.9} />
      </mesh>
    </group>
  );
}

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [
    [-1, -1],
    [1, 1],
  ],
  3: [
    [-1, -1],
    [0, 0],
    [1, 1],
  ],
  4: [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ],
  5: [
    [-1, -1],
    [-1, 1],
    [0, 0],
    [1, -1],
    [1, 1],
  ],
  6: [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ],
};

function Die({
  position,
  rotation = [0, 0, 0],
  top,
  front,
  side,
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  top: number;
  front: number;
  side: number;
  scale?: number;
}) {
  const half = 0.25;
  const step = 0.115;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <RoundedBox args={[0.5, 0.5, 0.5]} radius={0.055} smoothness={5} castShadow receiveShadow>
        {enamel()}
      </RoundedBox>
      {PIPS[top].map(([x, z], index) => (
        <mesh key={`t-${index}`} position={[x * step, half - 0.012, z * step]} castShadow>
          <sphereGeometry args={[0.042, 16, 12]} />
          <meshStandardMaterial color={INK} roughness={0.45} metalness={0.15} />
        </mesh>
      ))}
      {PIPS[front].map(([x, y], index) => (
        <mesh key={`f-${index}`} position={[x * step, y * step, half - 0.012]} castShadow>
          <sphereGeometry args={[0.042, 16, 12]} />
          <meshStandardMaterial color={INK} roughness={0.45} metalness={0.15} />
        </mesh>
      ))}
      {PIPS[side].map(([y, z], index) => (
        <mesh key={`s-${index}`} position={[half - 0.012, y * step, z * step]} castShadow>
          <sphereGeometry args={[0.042, 16, 12]} />
          <meshStandardMaterial color={INK} roughness={0.45} metalness={0.15} />
        </mesh>
      ))}
    </group>
  );
}

function Card({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[0.42, 0.014, 0.6]} radius={0.022} smoothness={4} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f7efe0" roughness={0.42} metalness={0.05} clearcoat={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.34, 0.004, 0.5]} radius={0.014} smoothness={3} position={[0, 0.008, 0]}>
        <meshStandardMaterial color="#ff4d6d" roughness={0.55} metalness={0.05} />
      </RoundedBox>
      <RoundedBox
        args={[0.115, 0.004, 0.115]}
        radius={0.018}
        smoothness={3}
        position={[0, 0.011, 0]}
        rotation={[0, Math.PI / 4, 0]}
      >
        <meshStandardMaterial color="#fdf7ec" roughness={0.5} />
      </RoundedBox>
    </group>
  );
}

function CardStack() {
  return (
    <group position={[0.58, 0.1, 0.5]}>
      <Card position={[0, 0, 0]} rotation={[0, 0.34, 0.02]} />
      <Card position={[0.02, 0.016, -0.01]} rotation={[0, 0.16, -0.015]} />
      <Card position={[0.04, 0.032, -0.02]} rotation={[0, 0, 0.01]} />
    </group>
  );
}

function StaticTable() {
  return (
    <>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[1.75, 1.85, 0.1, 96]} />
        <meshPhysicalMaterial color="#1a1626" roughness={0.5} metalness={0.35} clearcoat={0.3} />
      </mesh>
      <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.62, 1.72, 96]} />
        <meshBasicMaterial color="#8d7fd6" transparent opacity={0.22} />
      </mesh>
    </>
  );
}

function SceneTable({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useThree((state) => state.pointer);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;
    const targetY = pointer.x * 0.22;
    const targetX = -pointer.y * 0.06;
    const damp = Math.min(1, delta * 3);
    node.rotation.y += (targetY - node.rotation.y) * damp;
    node.rotation.x += (targetX - node.rotation.x) * damp;
    if (!reduced) {
      node.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.02;
    }
  });

  return (
    <group ref={group}>
      <StaticTable />
      <Rook position={[-0.68, 0.07, -0.14]} scale={0.98} />
      <Pawn position={[0.6, 0.07, -0.48]} scale={0.92} />
      <Die position={[0.16, 0.27, 0.34]} rotation={[0, 0.45, 0]} top={5} front={3} side={4} scale={0.84} />
      <Die
        position={[-0.24, 0.27, 0.66]}
        rotation={[0, 0.95, 0]}
        top={2}
        front={6}
        side={5}
        scale={0.74}
      />
      <CardStack />
    </group>
  );
}

export default function HeroScene({
  reduced = false,
  paused = false,
}: {
  reduced?: boolean;
  paused?: boolean;
}) {
  return (
    <Canvas
      shadows="percentage"
      frameloop={paused ? "demand" : "always"}
      dpr={[1, 1.6]}
      camera={{ position: [0, 1.6, 3.85], fov: 33 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
        camera.lookAt(0, 0.42, 0);
      }}
      style={{ touchAction: "pan-y" }}
    >
      <ambientLight intensity={0.35} color="#cfc4ff" />
      <spotLight
        position={[-2.6, 3.8, 2.4]}
        angle={0.6}
        penumbra={0.9}
        intensity={62}
        color="#ffe6c4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
      <pointLight position={[2.6, 1.6, -1.8]} intensity={9} color="#ff7f9a" />
      <pointLight position={[0.4, 0.6, 2.8]} intensity={4} color="#8f7bff" />

      <SceneTable reduced={reduced} />

      <ContactShadows
        position={[0, 0.06, 0]}
        opacity={0.55}
        scale={7}
        blur={2.6}
        far={2.4}
        resolution={512}
        color="#0a0812"
      />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#ffe2c0"
          scale={[7, 7, 1]}
          position={[-2.5, 3.2, 2.4]}
          rotation={[0, 0.5, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#b9a8ff"
          scale={[6, 6, 1]}
          position={[3, 1.8, -2]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <Lightformer
          form="circle"
          intensity={1.6}
          color="#ffffff"
          scale={[5, 5, 1]}
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </Environment>
    </Canvas>
  );
}
