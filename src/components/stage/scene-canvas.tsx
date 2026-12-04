"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { CHARACTERS, type CharacterId, type CharacterMeta } from "@/lib/game/characters";

interface FigureProps {
  meta: CharacterMeta;
  position: [number, number, number];
  rotation?: number;
  scale?: number;
  active?: boolean;
  dimmed?: boolean;
  dead?: boolean;
  onClick?: () => void;
  reduced?: boolean;
}

function NoirFigure({
  meta,
  position,
  rotation = 0,
  scale = 1,
  active = false,
  dimmed = false,
  dead = false,
  onClick,
  reduced = false,
}: FigureProps) {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!onClick) return;
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered, onClick]);

  useFrame((state) => {
    const node = group.current;
    if (!node) return;
    const t = state.clock.elapsedTime;
    const targetScale = scale * (active ? 1.05 : hovered ? 1.03 : 1);
    const breathe = reduced ? 0 : Math.sin(t * 1.4 + position[0]) * 0.006;
    node.scale.setScalar(THREE.MathUtils.lerp(node.scale.x, targetScale, 0.08));
    node.position.y = THREE.MathUtils.lerp(node.position.y, dead ? -0.04 : breathe, 0.1);
    const sway = reduced ? 0 : Math.sin(t * 0.45 + position[0] * 2) * (active ? 0.07 : 0.025);
    node.rotation.y = THREE.MathUtils.lerp(node.rotation.y, rotation + sway, 0.05);
  });

  const coat = dimmed ? "#171722" : meta.coat;
  const opacity = dead ? 0.35 : 1;

  return (
    <group
      ref={group}
      position={position}
      rotation={[0, rotation, dead ? -0.18 : 0]}
      onClick={
        onClick
          ? (event) => {
              event.stopPropagation();
              onClick();
            }
          : undefined
      }
      onPointerOver={
        onClick
          ? (event) => {
              event.stopPropagation();
              setHovered(true);
            }
          : undefined
      }
      onPointerOut={onClick ? () => setHovered(false) : undefined}
    >
      <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.56, 48]} />
        <meshBasicMaterial
          color={active || hovered ? meta.accent : "#2a2733"}
          transparent
          opacity={active ? 0.95 : hovered ? 0.7 : 0.5}
        />
      </mesh>

      <mesh position={[-0.1, 0.34, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.46, 4, 10]} />
        <meshStandardMaterial color="#141420" roughness={0.9} transparent opacity={opacity} />
      </mesh>
      <mesh position={[0.1, 0.34, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.46, 4, 10]} />
        <meshStandardMaterial color="#141420" roughness={0.9} transparent opacity={opacity} />
      </mesh>

      <mesh position={[0, 1.02, 0]} castShadow>
        <capsuleGeometry args={[0.29, 0.62, 6, 18]} />
        <meshStandardMaterial color={coat} roughness={0.72} metalness={0.22} transparent opacity={opacity} />
      </mesh>

      <mesh position={[0, 1.33, 0]} scale={[1.5, 0.5, 0.9]}>
        <sphereGeometry args={[0.29, 18, 12]} />
        <meshStandardMaterial color={coat} roughness={0.74} metalness={0.2} transparent opacity={opacity} />
      </mesh>

      <mesh position={[0, 1.34, 0.255]}>
        <boxGeometry args={[0.1, 0.34, 0.03]} />
        <meshStandardMaterial
          color={meta.accent}
          emissive={meta.accent}
          emissiveIntensity={0.55}
          roughness={0.5}
          transparent
          opacity={opacity}
        />
      </mesh>

      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.075, 0.09, 0.12, 12]} />
        <meshStandardMaterial color={meta.skin} roughness={0.8} transparent opacity={opacity} />
      </mesh>

      <mesh position={[0, 1.66, 0]} castShadow>
        <sphereGeometry args={[0.175, 20, 16]} />
        <meshStandardMaterial color={meta.skin} roughness={0.62} transparent opacity={opacity} />
      </mesh>

      <mesh position={[0, 1.705, 0.115]}>
        <boxGeometry args={[0.235, 0.055, 0.09]} />
        <meshStandardMaterial color="#241826" roughness={1} transparent opacity={opacity} />
      </mesh>

      {meta.hat === "fedora" ? (
        <group position={[0, 1.8, 0]} rotation={[0.06, 0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.17, 0.31, 28]} />
            <meshStandardMaterial color="#101018" roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.15, 0.16, 0.15, 20]} />
            <meshStandardMaterial color="#12121c" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.035, 0]}>
            <cylinderGeometry args={[0.165, 0.165, 0.03, 20]} />
            <meshStandardMaterial color={meta.accent} roughness={0.6} />
          </mesh>
        </group>
      ) : null}

      {meta.hat === "cloche" ? (
        <group position={[0, 1.79, 0]}>
          <mesh scale={[1, 0.62, 1]}>
            <sphereGeometry args={[0.225, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#14101a" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.2, 0.31, 30]} />
            <meshStandardMaterial color="#0f0c15" roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.228, 0.011, 8, 30]} />
            <meshStandardMaterial color={meta.accent} emissive={meta.accent} emissiveIntensity={0.2} roughness={0.7} />
          </mesh>
        </group>
      ) : null}

      {active ? (
        <pointLight position={[0, 1.2, 0.5]} color={meta.accent} intensity={1.6} distance={2.4} />
      ) : null}
    </group>
  );
}

function createDustPositions(): Float32Array {
  const count = 220;
  const array = new Float32Array(count * 3);
  let seed = 20260112;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i += 1) {
    const radius = 1.2 + random() * 4.4;
    const angle = random() * Math.PI * 2;
    array[i * 3] = Math.cos(angle) * radius;
    array[i * 3 + 1] = 0.2 + random() * 4.2;
    array[i * 3 + 2] = Math.sin(angle) * radius - 0.6;
  }
  return array;
}

const DUST_POSITIONS = createDustPositions();

function Dust({ reduced }: { reduced: boolean }) {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => DUST_POSITIONS, []);

  useFrame((state) => {
    if (!points.current || reduced) return;
    points.current.rotation.y = state.clock.elapsedTime * 0.035;
    points.current.position.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.08;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.028}
        color="#f6e7d6"
        transparent
        opacity={0.5}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function LightRig() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <hemisphereLight args={["#4a3a52", "#0b0b12", 0.5]} />
      <spotLight
        position={[1.4, 6.2, 4.4]}
        angle={0.72}
        penumbra={0.85}
        intensity={330}
        color="#ffdfc6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
      <spotLight
        position={[-3.4, 3.6, -2.6]}
        angle={0.95}
        penumbra={1}
        intensity={150}
        color="#ff4d6d"
      />
      <pointLight position={[0, 2.2, 4.2]} intensity={18} color="#ffe9d6" distance={11} />
      <pointLight position={[4.2, 1.8, 1.6]} intensity={14} color="#7f6fd0" distance={10} />
      <directionalLight position={[0, 3, -5]} intensity={0.35} color="#6f6a8a" />
    </>
  );
}

function Backdrop() {
  return (
    <>
      <mesh position={[0, 3.2, -4.4]}>
        <planeGeometry args={[18, 9]} />
        <meshStandardMaterial color="#0c0c14" roughness={1} />
      </mesh>
      <mesh position={[0.9, 4.6, 2.9]}>
        <coneGeometry args={[3.1, 7, 32, 1, true]} />
        <meshBasicMaterial
          color="#ffe2c4"
          transparent
          opacity={0.032}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[7.4, 64]} />
        <meshStandardMaterial color="#0e0e17" roughness={0.78} metalness={0.3} />
      </mesh>
    </>
  );
}

function HeroScene({ selected, reduced }: { selected: CharacterId; reduced: boolean }) {
  const main = CHARACTERS.find((character) => character.id === selected) ?? CHARACTERS[0];
  const others = CHARACTERS.filter((character) => character.id !== selected).slice(0, 2);

  return (
    <>
      <LightRig />
      <Backdrop />
      <Dust reduced={reduced} />
      <group position={[0, 0, 0.2]}>
        <NoirFigure meta={main} position={[0, 0, 0]} scale={1.08} active reduced={reduced} />
        <NoirFigure
          meta={others[0]}
          position={[-1.12, 0, -0.85]}
          rotation={0.4}
          scale={0.78}
          dimmed
          reduced={reduced}
        />
        <NoirFigure
          meta={others[1]}
          position={[1.12, 0, -0.85]}
          rotation={-0.4}
          scale={0.76}
          dimmed
          reduced={reduced}
        />
      </group>
      <ContactShadows position={[0, 0.01, 0.2]} opacity={0.55} scale={8} blur={2.8} far={3.2} />
      <fog attach="fog" args={["#0b0b12", 8.5, 17]} />
    </>
  );
}

export interface TableSeat {
  id: string;
  character: CharacterId;
  alive: boolean;
  selectable?: boolean;
  selected?: boolean;
}

function TableScene({
  seats,
  seatCount,
  reduced,
  onSelect,
}: {
  seats: TableSeat[];
  seatCount?: number;
  reduced: boolean;
  onSelect?: (id: string) => void;
}) {
  const resolvedSeats = Math.max(6, Math.min(10, seatCount ?? (seats.length > 0 ? seats.length : 8)));
  const ring = useMemo(() => {
    const points: { angle: number; position: [number, number, number]; rotation: number }[] = [];
    for (let i = 0; i < resolvedSeats; i += 1) {
      const angle = (i / resolvedSeats) * Math.PI * 2;
      const radius = 2.45;
      points.push({
        angle,
        position: [Math.sin(angle) * radius, 0, Math.cos(angle) * radius],
        rotation: angle + Math.PI,
      });
    }
    return points;
  }, [resolvedSeats]);

  return (
    <>
      <LightRig />
      <Dust reduced={reduced} />
      <ambientLight intensity={0.22} />
      <spotLight
        position={[0, 6.4, 2.2]}
        angle={0.62}
        penumbra={0.85}
        intensity={190}
        color="#ffdfc4"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.72, 1.62, 0.14, 56]} />
        <meshStandardMaterial color="#161520" roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.62, 56]} />
        <meshStandardMaterial color="#1d1720" roughness={0.96} />
      </mesh>
      <mesh position={[0, 0.465, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.3, 1.34, 64]} />
        <meshBasicMaterial color="#ff4d6d" transparent opacity={0.45} />
      </mesh>
      <mesh position={[0, 0.465, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.53, 48]} />
        <meshBasicMaterial color="#f5f0e8" transparent opacity={0.14} />
      </mesh>
      <mesh position={[0, 0.47, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 32]} />
        <meshStandardMaterial color="#0e0d14" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.49, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 0.16, 16]} />
        <meshStandardMaterial color="#f5e6cf" emissive="#ffcf9a" emissiveIntensity={0.7} />
      </mesh>
      <pointLight position={[0, 0.85, 0]} intensity={4.5} color="#ffbb7a" distance={4} />

      {ring.map((seat, index) => {
        const occupant = seats[index];
        if (!occupant) {
          return (
            <group key={`empty-${index}`} position={seat.position}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
                <ringGeometry args={[0.24, 0.3, 32]} />
                <meshBasicMaterial color="#3a3446" transparent opacity={0.55} />
              </mesh>
              <mesh position={[0, 0.3, 0]}>
                <cylinderGeometry args={[0.22, 0.24, 0.5, 16, 1, true]} />
                <meshStandardMaterial
                  color="#1a1924"
                  roughness={0.9}
                  side={THREE.DoubleSide}
                  transparent
                  opacity={0.55}
                />
              </mesh>
            </group>
          );
        }
        const meta = CHARACTERS.find((character) => character.id === occupant.character) ?? CHARACTERS[0];
        return (
          <group key={occupant.id} position={seat.position}>
            <NoirFigure
              meta={meta}
              position={[0, 0, 0]}
              rotation={seat.rotation}
              scale={0.82}
              active={occupant.selected}
              dead={!occupant.alive}
              onClick={occupant.selectable && onSelect ? () => onSelect(occupant.id) : undefined}
              reduced={reduced}
            />
            {occupant.selected ? (
              <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.48, 0.56, 40]} />
                <meshBasicMaterial color={meta.accent} transparent opacity={0.85} />
              </mesh>
            ) : null}
          </group>
        );
      })}
      <ContactShadows position={[0, 0.005, 0]} opacity={0.55} scale={10} blur={2.8} far={3} />
      <fog attach="fog" args={["#0b0b12", 8, 17]} />
    </>
  );
}

export interface SceneProps {
  variant: "hero" | "table";
  selected?: CharacterId;
  seats?: TableSeat[];
  seatCount?: number;
  reduced?: boolean;
  paused?: boolean;
  onSelect?: (id: string) => void;
  label: string;
}

export default function SceneCanvas({
  variant,
  selected = "don",
  seats = [],
  seatCount,
  reduced = false,
  paused = false,
  onSelect,
  label,
}: SceneProps) {
  return (
    <div className="h-full w-full" role="img" aria-label={label}>
      <Canvas
        shadows="basic"
        dpr={[1, 1.5]}
        frameloop={paused ? "demand" : "always"}
        camera={
          variant === "hero"
            ? { position: [0, 1.92, 6.5], fov: 34 }
            : { position: [0, 4.3, 6.1], fov: 42 }
        }
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl, camera }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.1;
          camera.lookAt(0, variant === "hero" ? 1.08 : 0.4, 0);
        }}
        style={{ touchAction: "pan-y" }}
      >
        <Suspense fallback={null}>
          {variant === "hero" ? (
            <HeroScene selected={selected} reduced={reduced} />
          ) : (
            <TableScene seats={seats} seatCount={seatCount} reduced={reduced} onSelect={onSelect} />
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
