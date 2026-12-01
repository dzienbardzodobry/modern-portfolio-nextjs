"use client";

import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, ContactShadows, OrbitControls, useGLTF } from "@react-three/drei";

export type ProceduralKind = "gear" | "duct" | "adapter" | "jig";

interface ViewerProps {
  kind: ProceduralKind;
  modelUrl?: string;
  color: string;
  wireframe: boolean;
  autoRotate: boolean;
}

function GlbModel({ url, wireframe }: { url: string; wireframe: boolean }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material) {
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((mat) => {
          if ("wireframe" in mat) {
            (mat as THREE.MeshStandardMaterial).wireframe = wireframe;
          }
        });
      }
    });
    return copy;
  }, [scene, wireframe]);

  return (
    <Center>
      <primitive object={cloned} />
    </Center>
  );
}

function GearModel({ color, wireframe }: { color: string; wireframe: boolean }) {
  const geometry = useMemo(() => {
    const teeth = 18;
    const outerRadius = 1.35;
    const innerRadius = 1.08;
    const shape = new THREE.Shape();

    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.22) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
      const a3 = ((i + 0.72) / teeth) * Math.PI * 2;

      const x0 = Math.cos(a0) * innerRadius;
      const y0 = Math.sin(a0) * innerRadius;
      if (i === 0) shape.moveTo(x0, y0);
      else shape.lineTo(x0, y0);

      shape.lineTo(Math.cos(a1) * outerRadius, Math.sin(a1) * outerRadius);
      shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
      shape.lineTo(Math.cos(a3) * innerRadius, Math.sin(a3) * innerRadius);
    }
    shape.closePath();

    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.36, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const cutout = new THREE.Path();
      cutout.absarc(Math.cos(angle) * 0.72, Math.sin(angle) * 0.72, 0.14, 0, Math.PI * 2, true);
      shape.holes.push(cutout);
    }

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.38,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
  }, []);

  return (
    <Center>
      <group rotation={[0.35, 0, 0]}>
        <mesh geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial color={color} roughness={0.38} metalness={0.22} wireframe={wireframe} />
        </mesh>
        <mesh position={[0, 0, 0.19]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.52, 0.52, 0.54, 32]} />
          <meshStandardMaterial color={color} roughness={0.35} metalness={0.28} wireframe={wireframe} />
        </mesh>
      </group>
    </Center>
  );
}

function DuctModel({ color, wireframe }: { color: string; wireframe: boolean }) {
  return (
    <Center>
      <group rotation={[0.15, -0.4, 0]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[1.45, 0.9, 0.85]} />
          <meshStandardMaterial color={color} roughness={0.42} metalness={0.18} wireframe={wireframe} />
        </mesh>
        <mesh position={[0, 0.4, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.14, 32]} />
          <meshStandardMaterial color="#15181a" roughness={0.6} wireframe={wireframe} />
        </mesh>
        <mesh position={[-0.55, -0.35, 0]} rotation={[0, 0, -0.45]} castShadow>
          <cylinderGeometry args={[0.26, 0.18, 1.15, 24]} />
          <meshStandardMaterial color={color} roughness={0.42} metalness={0.18} wireframe={wireframe} />
        </mesh>
        <mesh position={[0.55, -0.35, 0]} rotation={[0, 0, 0.45]} castShadow>
          <cylinderGeometry args={[0.26, 0.18, 1.15, 24]} />
          <meshStandardMaterial color={color} roughness={0.42} metalness={0.18} wireframe={wireframe} />
        </mesh>
        <mesh position={[0, -0.78, 0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.42, 0.11, 16, 36, Math.PI]} />
          <meshStandardMaterial color={color} roughness={0.4} metalness={0.2} wireframe={wireframe} />
        </mesh>
      </group>
    </Center>
  );
}

function AdapterModel({ color, wireframe }: { color: string; wireframe: boolean }) {
  const geometry = useMemo(() => {
    const points = [
      new THREE.Vector2(0.82, -1.1),
      new THREE.Vector2(0.95, -1.1),
      new THREE.Vector2(0.95, -0.35),
      new THREE.Vector2(0.68, 0.15),
      new THREE.Vector2(0.68, 0.95),
      new THREE.Vector2(0.56, 0.95),
      new THREE.Vector2(0.56, 0.12),
      new THREE.Vector2(0.82, -0.38),
      new THREE.Vector2(0.82, -1.1),
    ];
    return new THREE.LatheGeometry(points, 48);
  }, []);

  return (
    <Center>
      <group rotation={[0.25, 0, 0.2]}>
        <mesh geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial color={color} roughness={0.36} metalness={0.2} side={THREE.DoubleSide} wireframe={wireframe} />
        </mesh>
        <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.96, 0.05, 12, 48]} />
          <meshStandardMaterial color={color} roughness={0.3} metalness={0.3} wireframe={wireframe} />
        </mesh>
      </group>
    </Center>
  );
}

function JigModel({ color, wireframe }: { color: string; wireframe: boolean }) {
  return (
    <Center>
      <group rotation={[0.25, 0.35, 0]}>
        <mesh position={[0, -0.45, 0]} castShadow>
          <boxGeometry args={[2.2, 0.35, 1.3]} />
          <meshStandardMaterial color={color} roughness={0.4} metalness={0.22} wireframe={wireframe} />
        </mesh>
        <mesh position={[-0.65, 0.25, 0]} castShadow>
          <boxGeometry args={[0.55, 1.15, 0.95]} />
          <meshStandardMaterial color={color} roughness={0.38} metalness={0.24} wireframe={wireframe} />
        </mesh>
        <mesh position={[0.65, 0.25, 0]} castShadow>
          <boxGeometry args={[0.55, 1.15, 0.95]} />
          <meshStandardMaterial color={color} roughness={0.38} metalness={0.24} wireframe={wireframe} />
        </mesh>
        <mesh position={[0, 0.32, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 1.9, 32]} />
          <meshStandardMaterial color="#8d99a6" roughness={0.25} metalness={0.75} wireframe={wireframe} />
        </mesh>
      </group>
    </Center>
  );
}

function RotatingStage({
  kind,
  modelUrl,
  color,
  wireframe,
  autoRotate,
}: ViewerProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <group ref={groupRef}>
      {modelUrl ? (
        <Suspense fallback={<GearModel color={color} wireframe={wireframe} />}>
          <GlbModel url={modelUrl} wireframe={wireframe} />
        </Suspense>
      ) : kind === "gear" ? (
        <GearModel color={color} wireframe={wireframe} />
      ) : kind === "duct" ? (
        <DuctModel color={color} wireframe={wireframe} />
      ) : kind === "adapter" ? (
        <AdapterModel color={color} wireframe={wireframe} />
      ) : (
        <JigModel color={color} wireframe={wireframe} />
      )}
    </group>
  );
}

export default function ModelViewer3D(props: ViewerProps) {
  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 1.6, 4.4], fov: 40 }}>
        <color attach="background" args={["#0b0d0e"]} />
        <ambientLight intensity={0.65} />
        <hemisphereLight args={["#ffffff", "#1d2428", 0.7]} />
        <directionalLight position={[5, 7, 5]} intensity={1.8} castShadow />
        <directionalLight position={[-5, 3, -4]} intensity={0.9} color="#c7ff4a" />
        <pointLight position={[0, -2, 3]} intensity={0.5} color="#78bfff" />

        <gridHelper args={[10, 20, "#273026", "#15191b"]} position={[0, -1.45, 0]} />

        <RotatingStage {...props} />

        <ContactShadows position={[0, -1.44, 0]} opacity={0.45} scale={8} blur={2.4} far={4} />
        <OrbitControls makeDefault enableDamping dampingFactor={0.06} minDistance={2.3} maxDistance={7.5} />
      </Canvas>
    </div>
  );
}