"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BOSS, BUILDINGS, DISTRICTS, type Building } from "@/lib/city";

/**
 * Backend shahri — 3D izometrik xarita.
 *
 * Hamma narsa koddan yasalgan oddiy shakllardan iborat (tashqi model yo'q):
 * shu tufayli sahifa yengil va har bir bino holatiga qarab rangini
 * (yopiq, faol, tugatilgan) darhol o'zgartiradi.
 */

export interface BuildingState {
  slug: string;
  unlocked: boolean;
  percent: number;
}

export function CityScene({
  states,
  bossUnlocked,
  selected,
  onSelect,
  avatarColor,
}: {
  states: Record<string, BuildingState>;
  bossUnlocked: boolean;
  selected: string;
  onSelect: (slug: string) => void;
  avatarColor: string;
}) {
  const target = selected === BOSS.slug ? BOSS.position : BUILDINGS.find((b) => b.slug === selected)?.position ?? [0, 0];

  return (
    <Canvas
      orthographic
      dpr={[1, 2]}
      camera={{ position: [32, 30, 35], zoom: 20, near: -200, far: 400 }}
      onPointerMissed={() => (document.body.style.cursor = "default")}
    >
      <color attach="background" args={["#050915"]} />
      <AutoZoom />
      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#4a6cff", "#0b0420", 0.55]} />
      <directionalLight position={[12, 24, 8]} intensity={0.9} color="#bcd4ff" />

      <Ground />
      {DISTRICTS.map((d) => (
        <Island key={d.id} center={d.center} size={d.size} color={d.color} label={d.name} />
      ))}
      <Plaza />
      {DISTRICTS.map((d) => (
        <Road key={d.id} to={d.center} />
      ))}
      <Trees />

      {BUILDINGS.map((b) => (
        <CityBuilding
          key={b.slug}
          building={b}
          color={DISTRICTS.find((d) => d.id === b.district)!.color}
          state={states[b.slug]}
          selected={selected === b.slug}
          onSelect={onSelect}
        />
      ))}
      <BossTower unlocked={bossUnlocked} selected={selected === BOSS.slug} onSelect={onSelect} />
      <Robot target={target} color={avatarColor} />

      <OrbitControls
        target={[0, 0, 3]}
        enablePan={false}
        minZoom={9}
        maxZoom={60}
        minPolarAngle={0.55}
        maxPolarAngle={1.05}
        rotateSpeed={0.5}
      />
    </Canvas>
  );
}

/** Ekran kengligiga qarab boshlang'ich zoom: telefonda ham shahar to'liq ko'rinadi. */
function AutoZoom() {
  const { camera, size } = useThree();
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    (camera as THREE.OrthographicCamera).zoom = Math.max(9, Math.min(28, size.width / 56));
    camera.updateProjectionMatrix();
    done.current = true;
  });
  return null;
}

function Ground() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.2, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#060a18" />
      </mesh>
      <gridHelper args={[120, 60, "#16244a", "#0d1630"]} position={[0, -1.15, 0]} />
    </group>
  );
}

function Island({ center, size, color, label }: { center: [number, number]; size: [number, number]; color: string; label: string }) {
  return (
    <group position={[center[0], 0, center[1]]}>
      {/* Neon chet */}
      <RoundedBox args={[size[0] + 0.5, 0.9, size[1] + 0.5]} radius={0.6} position={[0, -0.75, 0]}>
        <meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.55} />
      </RoundedBox>
      <RoundedBox args={[size[0], 1, size[1]]} radius={0.55} position={[0, -0.5, 0]}>
        <meshStandardMaterial color="#121b36" roughness={0.9} />
      </RoundedBox>
      <Html position={[-size[0] / 2 + 0.6, 0.1, size[1] / 2 - 0.2]} className="pointer-events-none select-none">
        <div className="hud-label whitespace-nowrap" style={{ color }}>
          {label}
        </div>
      </Html>
    </group>
  );
}

function Plaza() {
  return (
    <group>
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[4.2, 4.4, 0.9, 6]} />
        <meshStandardMaterial color="#161c38" />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[3.3, 3.55, 6]} />
        <meshBasicMaterial color="#ff4d6d" toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Markaziy maydondan tumanga boradigan yo'l, ustida yonib turgan chiziqlar. */
function Road({ to }: { to: [number, number] }) {
  const length = Math.hypot(to[0], to[1]);
  const angle = Math.atan2(to[0], to[1]);
  const dashes = Math.floor(length / 1.4);
  return (
    <group rotation-y={angle}>
      <mesh position={[0, -0.05, length / 2]}>
        <boxGeometry args={[1.3, 0.1, length]} />
        <meshStandardMaterial color="#0c1328" />
      </mesh>
      {Array.from({ length: dashes }, (_, i) => (
        <mesh key={i} position={[0, 0.02, 1 + i * 1.4]}>
          <boxGeometry args={[0.12, 0.04, 0.55]} />
          <meshBasicMaterial color="#5ecbff" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function Trees() {
  const trees = useMemo(() => {
    const out: [number, number, number][] = [];
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const d of DISTRICTS) {
      for (let i = 0; i < 7; i++) {
        const x = d.center[0] + (rand() - 0.5) * (d.size[0] - 1.5);
        const z = d.center[1] + (rand() - 0.5) * (d.size[1] - 1.5);
        const near = BUILDINGS.some((b) => Math.hypot(b.position[0] - x, b.position[1] - z) < 2.2);
        if (!near) out.push([x, z, 0.5 + rand() * 0.5]);
      }
    }
    return out;
  }, []);
  return (
    <group>
      {trees.map(([x, z, s], i) => (
        <mesh key={i} position={[x, 0.45 * s, z]} scale={s}>
          <coneGeometry args={[0.38, 1, 6]} />
          <meshStandardMaterial color="#1f6b5c" emissive="#0d3a30" />
        </mesh>
      ))}
    </group>
  );
}

function CityBuilding({
  building,
  color,
  state,
  selected,
  onSelect,
}: {
  building: Building;
  color: string;
  state?: BuildingState;
  selected: boolean;
  onSelect: (slug: string) => void;
}) {
  const [hover, setHover] = useState(false);
  const ring = useRef<THREE.Mesh>(null);
  const unlocked = state?.unlocked ?? false;
  const percent = state?.percent ?? 0;
  const done = percent === 100;
  const glow = unlocked ? color : "#2a3350";
  const h = building.height;

  useFrame(({ clock }) => {
    if (ring.current) {
      const m = ring.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.45 + Math.sin(clock.elapsedTime * 3) * 0.3;
    }
  });

  return (
    <group
      position={[building.position[0], 0, building.position[1]]}
      scale={hover ? 1.06 : 1}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(building.slug);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = "default";
      }}
    >
      {/* Poydevor */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[3, 0.16, 3]} />
        <meshStandardMaterial color="#1b2445" />
      </mesh>
      {(selected || hover) && (
        <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.18, 0]}>
          <ringGeometry args={[1.85, 2.1, 32]} />
          <meshBasicMaterial color={color} toneMapped={false} transparent />
        </mesh>
      )}

      <Body style={building.style} h={h} glow={unlocked ? color : "#5b6f9e"} unlocked={unlocked} lit={1 + percent / 70} />

      <Html position={[0, h + 1.1, 0]} center className="pointer-events-none select-none">
        <div className="flex flex-col items-center gap-1">
          {unlocked && !done && (
            <span className="grid h-6 w-6 rotate-45 place-items-center border border-white/70 bg-[#e8334f] shadow-[0_0_12px_#e8334f]">
              <span className="-rotate-45 text-[13px] font-black text-white">!</span>
            </span>
          )}
          {done && (
            <span className="grid h-6 w-6 place-items-center rounded-full border border-emerald-200 bg-emerald-500 text-[12px] font-bold text-white shadow-[0_0_12px_#34d399]">
              ✓
            </span>
          )}
          {unlocked || hover || selected ? (
            <span
              className="whitespace-nowrap border px-2 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider"
              style={{
                color: unlocked ? "#0b1020" : "#c4cde6",
                background: unlocked ? "#e9f3ff" : "rgba(20,26,48,0.92)",
                borderColor: unlocked ? color : "#4a5680",
              }}
            >
              {unlocked ? "" : "🔒 "}
              {building.name}
              {unlocked && percent > 0 && !done ? ` · ${percent}%` : ""}
            </span>
          ) : (
            <span className="text-[13px] opacity-70">🔒</span>
          )}
        </div>
      </Html>
    </group>
  );
}

/** Bino shakli. Derazalar — o'z-o'zidan yonuvchi chiziqlar, progress oshgani sari yorqinroq. */
function Body({ style, h, glow, unlocked, lit }: { style: Building["style"]; h: number; glow: string; unlocked: boolean; lit: number }) {
  const wall = unlocked ? "#1c2850" : "#141a2e";
  const windowColor = new THREE.Color(glow).multiplyScalar(unlocked ? Math.min(lit, 2.4) : 0.55);
  const w = style === "factory" ? 2.6 : style === "tower" ? 1.5 : 2;
  const d = style === "factory" ? 2 : style === "tower" ? 1.5 : 2;
  const bodyH = style === "dome" ? h * 0.55 : h;
  const floors = Math.max(2, Math.floor(bodyH / 0.55));

  return (
    <group position={[0, 0.16, 0]}>
      {style === "dome" ? (
        <>
          <mesh position={[0, bodyH / 2, 0]}>
            <cylinderGeometry args={[1.15, 1.25, bodyH, 16]} />
            <meshStandardMaterial color={wall} metalness={0.3} roughness={0.6} />
          </mesh>
          <mesh position={[0, bodyH, 0]}>
            <sphereGeometry args={[1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={unlocked ? 0.6 * lit : 0.1} transparent opacity={0.8} />
          </mesh>
        </>
      ) : (
        <mesh position={[0, bodyH / 2, 0]}>
          <boxGeometry args={[w, bodyH, d]} />
          <meshStandardMaterial color={wall} metalness={0.3} roughness={0.65} />
        </mesh>
      )}

      {/* Deraza qatorlari: ikki ko'rinadigan tomonida */}
      {style !== "dome" &&
        Array.from({ length: floors }, (_, i) => {
          const y = 0.35 + i * (bodyH - 0.5) / floors;
          return (
            <group key={i}>
              <mesh position={[0, y, d / 2 + 0.01]}>
                <boxGeometry args={[w * 0.78, 0.14, 0.02]} />
                <meshBasicMaterial color={windowColor} toneMapped={false} />
              </mesh>
              <mesh position={[w / 2 + 0.01, y, 0]}>
                <boxGeometry args={[0.02, 0.14, d * 0.78]} />
                <meshBasicMaterial color={windowColor} toneMapped={false} />
              </mesh>
            </group>
          );
        })}

      {style === "tower" && (
        <mesh position={[0, h + 0.4, 0]}>
          <boxGeometry args={[1, 0.8, 1]} />
          <meshBasicMaterial color={windowColor} toneMapped={false} />
        </mesh>
      )}
      {style === "antenna" && (
        <>
          <mesh position={[0, h + 1, 0]}>
            <cylinderGeometry args={[0.05, 0.08, 2, 6]} />
            <meshStandardMaterial color="#8fa3d8" />
          </mesh>
          <mesh position={[0, h + 2.05, 0]}>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshBasicMaterial color={windowColor} toneMapped={false} />
          </mesh>
        </>
      )}
      {style === "factory" &&
        [-0.7, 0.5].map((x) => (
          <mesh key={x} position={[x, h + 0.6, -0.4]}>
            <cylinderGeometry args={[0.22, 0.26, 1.2, 10]} />
            <meshStandardMaterial color="#2b3866" emissive={glow} emissiveIntensity={unlocked ? 0.25 : 0} />
          </mesh>
        ))}
      {style === "fortress" &&
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, h * 0.65, z]}>
            <boxGeometry args={[0.55, h * 1.3, 0.55]} />
            <meshStandardMaterial color={wall} emissive={glow} emissiveIntensity={unlocked ? 0.35 : 0} />
          </mesh>
        ))}
      {style === "block" && (
        <mesh position={[0, h + 0.06, 0]}>
          <boxGeometry args={[w * 0.9, 0.12, d * 0.9]} />
          <meshBasicMaterial color={windowColor} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

function BossTower({ unlocked, selected, onSelect }: { unlocked: boolean; selected: boolean; onSelect: (slug: string) => void }) {
  const rings = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (rings.current) rings.current.rotation.y = clock.elapsedTime * (unlocked ? 0.8 : 0.2);
  });
  const red = unlocked ? "#ff3d5e" : "#5a2030";
  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelect(BOSS.slug);
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "default")}
    >
      <mesh position={[0, BOSS.height / 2, 0]}>
        <cylinderGeometry args={[0.9, 1.6, BOSS.height, 6]} />
        <meshStandardMaterial color="#130d1f" metalness={0.5} roughness={0.4} />
      </mesh>
      <group ref={rings}>
        {[1.5, 3, 4.5].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[1.7 - y * 0.1, 0.06, 8, 6]} />
            <meshBasicMaterial color={red} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, BOSS.height + 0.4, 0]}>
        <octahedronGeometry args={[0.6]} />
        <meshBasicMaterial color={red} toneMapped={false} />
      </mesh>
      {selected && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 0]}>
          <ringGeometry args={[2.3, 2.6, 6]} />
          <meshBasicMaterial color="#ff3d5e" toneMapped={false} />
        </mesh>
      )}
      <Html position={[0, BOSS.height + 1.6, 0]} center className="pointer-events-none select-none">
        <span className="whitespace-nowrap border border-[#ff3d5e] bg-[#2a0b14]/90 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[#ff8da0] shadow-[0_0_14px_#ff3d5e]">
          {unlocked ? "⚔ Boss: Core Tower" : "🔒 Boss: Core Tower"}
        </span>
      </Html>
    </group>
  );
}

/** Foydalanuvchi avatari: tanlangan bino tomon yuradi va joyida sakrab turadi. */
function Robot({ target, color }: { target: [number, number]; color: string }) {
  const ref = useRef<THREE.Group>(null);
  const goal = useMemo(() => {
    // Binoning old tomoniga (shahar markazi tomon) to'xtaydi
    const [x, z] = target;
    const len = Math.hypot(x, z);
    if (len < 0.01) return new THREE.Vector3(0, 0, 4.6); // Boss: maydon chetida
    return new THREE.Vector3(x - (x / len) * 2.4, 0, z - (z / len) * 2.4);
  }, [target]);

  useFrame(({ clock }, delta) => {
    const g = ref.current;
    if (!g) return;
    const pos = new THREE.Vector3(g.position.x, 0, g.position.z);
    const dist = pos.distanceTo(goal);
    if (dist > 0.05) {
      pos.lerp(goal, Math.min(1, delta * 2.2));
      g.rotation.y = Math.atan2(goal.x - g.position.x, goal.z - g.position.z);
    }
    g.position.set(pos.x, 0.25 + Math.abs(Math.sin(clock.elapsedTime * (dist > 0.3 ? 9 : 2.5))) * 0.18, pos.z);
  });

  return (
    <group ref={ref} position={[0, 0.25, 4.6]}>
      <mesh position={[0, 0.45, 0]}>
        <capsuleGeometry args={[0.3, 0.35, 6, 12]} />
        <meshStandardMaterial color="#dfe8ff" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <boxGeometry args={[0.55, 0.4, 0.45]} />
        <meshStandardMaterial color="#dfe8ff" metalness={0.4} roughness={0.35} />
      </mesh>
      {[-0.12, 0.12].map((x) => (
        <mesh key={x} position={[x, 1.07, 0.23]}>
          <boxGeometry args={[0.1, 0.08, 0.02]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
        <meshStandardMaterial color="#9fb2e0" />
      </mesh>
      <mesh position={[0, 1.58, 0]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 1, 0.6]} color={color} intensity={2} distance={4} />
    </group>
  );
}
