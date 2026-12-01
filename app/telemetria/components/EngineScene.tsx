/// <reference types="@react-three/fiber" />
"use client";

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Model as RealEngineModel } from './Model3D'; 

interface EngineSceneProps {
  isCritical: boolean;
  activeComponent: string | null;
}

export default function EngineScene({ isCritical, activeComponent }: EngineSceneProps) {
  return (
    <div className="w-full h-[400px] bg-slate-950 rounded-xl border border-slate-800 relative overflow-hidden">
      <Canvas camera={{ position: [0, 2, 4], fov: 45 }}>
        <ambientLight intensity={0.7} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <directionalLight position={[-5, 5, -5]} intensity={0.8} />
        
        {/* Obracająca się grupa trzymająca nasz model */}
        <group rotation={[0, Math.PI / 4, 0]}>
          <RealEngineModel 
            isCritical={isCritical} 
            activeComponent={activeComponent} 
            scale={1.8} 
            position={[0, -0.5, 0]} 
          />
        </group>
        
        <OrbitControls enableZoom={true} maxDistance={8} minDistance={1.5} />
      </Canvas>
      
      <div className="absolute bottom-4 left-4 font-mono text-xs text-slate-400 bg-slate-900/80 p-2 rounded border border-slate-800">
        RENDER_MODE: REAL_TIME_3D_TWIN <br />
        TARGET_NODE: {activeComponent || "ALL_SYSTEMS_NOMINAL"}
      </div>
    </div>
  );
}