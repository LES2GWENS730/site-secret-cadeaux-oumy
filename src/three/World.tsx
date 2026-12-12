import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Sparkles, Stars } from "@react-three/drei";
import * as THREE from "three";

type Pointer = { x: number; y: number };

function useReducedMotion() {
  const query = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)"), []);
  const [reduced, setReduced] = useState(query.matches);
  useEffect(() => {
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [query]);
  return reduced;
}

function useMobileLayout() {
  const query = useMemo(() => window.matchMedia("(max-width: 760px), (pointer: coarse)"), []);
  const [mobile, setMobile] = useState(query.matches);
  useEffect(() => {
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [query]);
  return mobile;
}

function HeartShape({ position, scale, color, reducedMotion, rotation = 0 }: {
  position: [number, number, number]; scale: number; color: string; reducedMotion: boolean; rotation?: number;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.9);
    shape.bezierCurveTo(-0.18, -0.68, -0.95, -0.08, -0.95, 0.52);
    shape.bezierCurveTo(-0.95, 1.02, -0.46, 1.24, 0, 0.78);
    shape.bezierCurveTo(0.46, 1.24, 0.95, 1.02, 0.95, 0.52);
    shape.bezierCurveTo(0.95, -0.08, 0.18, -0.68, 0, -0.9);
    const heart = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      curveSegments: 18,
    });
    heart.center();
    return heart;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }) => {
    if (!mesh.current || reducedMotion) return;
    mesh.current.rotation.y = Math.sin(clock.elapsedTime * 0.28 + position[2]) * 0.16;
    mesh.current.rotation.z = rotation + Math.sin(clock.elapsedTime * 0.19) * 0.025;
  });
  return (
    <Float speed={reducedMotion ? 0 : 0.55} rotationIntensity={reducedMotion ? 0 : 0.05} floatIntensity={reducedMotion ? 0 : 0.12}>
      <mesh ref={mesh} geometry={geometry} position={position} scale={scale} rotation={[0, 0, rotation]}>
        <meshPhysicalMaterial color={color} metalness={0.12} roughness={0.38} clearcoat={0.35} emissive={color} emissiveIntensity={0.08} />
      </mesh>
    </Float>
  );
}

function ChapterMarker({ z, index, reducedMotion }: { z: number; index: number; reducedMotion: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ring.current && !reducedMotion) ring.current.rotation.z = clock.elapsedTime * (index % 2 ? -0.025 : 0.025);
  });
  return (
    <group position={[0, 0, z]}>
      <mesh ref={ring}>
        <torusGeometry args={[3.6 + index * 0.18, 0.012, 8, 120]} />
        <meshBasicMaterial color={index === 4 ? "#d6b17b" : "#b88b91"} transparent opacity={0.32} />
      </mesh>
      <mesh>
        <torusGeometry args={[4.15 + index * 0.18, 0.006, 6, 120]} />
        <meshBasicMaterial color="#eee0d1" transparent opacity={0.13} />
      </mesh>
    </group>
  );
}

function CameraJourney({ pointer, reducedMotion }: { pointer: RefObject<Pointer>; reducedMotion: boolean }) {
  const { camera } = useThree();
  const target = useRef(0);
  useEffect(() => {
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      target.current = Math.min(1, Math.max(0, window.scrollY / max));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  useFrame(() => {
    const progress = target.current;
    const destinationZ = 10 - progress * 90;
    const point = pointer.current;
    const destinationX = reducedMotion ? 0 : point.x * 0.22;
    const destinationY = reducedMotion ? 0 : point.y * 0.13;
    camera.position.z += (destinationZ - camera.position.z) * (reducedMotion ? 0.08 : 0.035);
    camera.position.x += (destinationX - camera.position.x) * 0.025;
    camera.position.y += (destinationY - camera.position.y) * 0.025;
  });
  return null;
}

function Universe({ pointer, reducedMotion, mobile }: { pointer: RefObject<Pointer>; reducedMotion: boolean; mobile: boolean }) {
  const chapterZ = [0, -20, -40, -60, -80];
  const palette = ["#9f596c", "#c5a17b", "#a46d84", "#8d718f", "#c49b6a"];
  return (
    <>
      <CameraJourney pointer={pointer} reducedMotion={reducedMotion} />
      <color attach="background" args={["#111014"]} />
      <fog attach="fog" args={["#111014", 24, 112]} />
      <ambientLight intensity={0.72} />
      <pointLight position={[0, 2, 8]} color="#c38a91" intensity={18} distance={28} />
      <pointLight position={[-5, -3, -45]} color="#a28a9d" intensity={12} distance={24} />
      <pointLight position={[4, 2, -78]} color="#d4b28b" intensity={14} distance={24} />
      {!mobile && <Stars radius={125} depth={120} count={1500} factor={2.2} saturation={0.05} fade speed={reducedMotion ? 0 : 0.12} />}
      <Sparkles count={mobile ? 45 : 170} scale={[18, 11, 100]} size={1.35} speed={reducedMotion ? 0 : 0.08} color="#d9b8ae" opacity={0.38} />
      {chapterZ.map((z, index) => (
        <group key={z}>
          <ChapterMarker z={z} index={index} reducedMotion={reducedMotion} />
          <HeartShape position={[index % 2 === 0 ? 0.25 : -0.35, 0, z - 1.8]} scale={index === 4 ? 1.8 : index === 0 ? 1.25 : 0.95} color={palette[index]} reducedMotion={reducedMotion} />
          {!mobile && <HeartShape position={[-3.4, 1.6, z - 3.8]} scale={0.16} color="#c7a6a0" reducedMotion={reducedMotion} />}
          {!mobile && <HeartShape position={[3.1, -1.7, z - 5.2]} scale={0.12} color="#a28b9b" reducedMotion={reducedMotion} />}
        </group>
      ))}
      {Array.from({ length: mobile ? 14 : 42 }, (_, index) => {
        const z = -((index * 17) % 88);
        const x = Math.sin(index * 9.17) * 5.6;
        const y = Math.cos(index * 3.81) * 3.4;
        return <mesh key={index} position={[x, y, z]}><icosahedronGeometry args={[0.025 + (index % 3) * 0.012, 0]} /><meshBasicMaterial color={index % 4 === 0 ? "#d7b58b" : "#b18d9b"} transparent opacity={0.58} /></mesh>;
      })}
    </>
  );
}

export default function World() {
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  const reducedMotion = useReducedMotion();
  const mobile = useMobileLayout();
  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      pointer.current = { x: (event.clientX / window.innerWidth - 0.5) * 2, y: -(event.clientY / window.innerHeight - 0.5) * 2 };
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);
  return (
    <div className="world" aria-hidden="true">
      <Canvas
        dpr={mobile ? 1 : [1, 1.35]}
        camera={{ position: [0, 0, 10], fov: mobile ? 54 : 47, near: 0.1, far: 150 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor("#111014")}
      >
        <Universe pointer={pointer} reducedMotion={reducedMotion} mobile={mobile} />
      </Canvas>
    </div>
  );
}
