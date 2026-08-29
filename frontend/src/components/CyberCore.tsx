import { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, Line, Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useNavigate } from "react-router-dom";

const AGENTS = [
  { id: "detection", label: "DETECTION", path: "/alerts", color: "#0ea5e9", angle: 0 },
  { id: "investigation", label: "INVESTIGATION", path: "/incidents", color: "#a855f7", angle: Math.PI * 0.4 },
  { id: "threat_intel", label: "THREAT INTEL", path: "/threat-intelligence", color: "#f59e0b", angle: Math.PI * 0.8 },
  { id: "risk", label: "RISK", path: "/risk-overview", color: "#ef4444", angle: Math.PI * 1.2 },
  { id: "response", label: "RESPONSE", path: "/response-center", color: "#22c55e", angle: Math.PI * 1.6 },
];

function CoreSphere() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <Sphere ref={meshRef} args={[1.5, 32, 32]}>
      <meshStandardMaterial
        color="#082f49"
        emissive="#0ea5e9"
        emissiveIntensity={0.2}
        wireframe={true}
        transparent
        opacity={0.3}
      />
    </Sphere>
  );
}

function OrbitalRing({ radius, speed, rotationX }: { radius: number; speed: number; rotationX: number }) {
  const ringRef = useRef<THREE.Group>(null);
  
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 64; i++) {
      const theta = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
    }
    return pts;
  }, [radius]);

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.y = state.clock.elapsedTime * speed;
    }
  });

  return (
    <group ref={ringRef} rotation={[rotationX, 0, 0]}>
      <Line points={points} color="#0ea5e9" opacity={0.15} transparent lineWidth={1} />
    </group>
  );
}

function AgentNode({ data }: { data: typeof AGENTS[0] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();
  const radius = 3.5;
  const x = Math.cos(data.angle) * radius;
  const z = Math.sin(data.angle) * radius;

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2 + data.angle) * 0.2;
    }
  });

  return (
    <group position={[x, 0, z]}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={(e) => { e.stopPropagation(); setHovered(false); document.body.style.cursor = 'auto'; }}
        onClick={(e) => { e.stopPropagation(); navigate(data.path); }}
      >
        <octahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial
          color={hovered ? "#ffffff" : data.color}
          emissive={data.color}
          emissiveIntensity={hovered ? 1 : 0.5}
          wireframe={!hovered}
        />
      </mesh>
      
      {/* Connection Line to Core */}
      <Line points={[[0, 0, 0], [-x, 0, -z]]} color={data.color} opacity={hovered ? 0.6 : 0.1} transparent lineWidth={hovered ? 2 : 1} />

      {/* Label */}
      <Html position={[0, -0.6, 0]} center style={{ pointerEvents: "none" }}>
        <div className={`transition-all duration-300 ${hovered ? 'scale-110 opacity-100' : 'scale-100 opacity-60'}`}>
          <div className="bg-black/60 border border-white/10 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-mono tracking-widest whitespace-nowrap" style={{ color: data.color }}>
            {data.label}
          </div>
        </div>
      </Html>
    </group>
  );
}

function DataParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(300 * 3);
    const col = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) {
      const radius = 1.5 + Math.random() * 2.5;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 2;
      pos[i * 3] = Math.cos(theta) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(theta) * radius;
      
      // Cyan to blue colors
      col[i * 3] = 0; // R
      col[i * 3 + 1] = 0.5 + Math.random() * 0.5; // G
      col[i * 3 + 2] = 0.8 + Math.random() * 0.2; // B
    }
    return [pos, col];
  }, []);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute args={[positions, 3]} attach="attributes-position" count={300} array={positions} itemSize={3} />
        <bufferAttribute args={[colors, 3]} attach="attributes-color" count={300} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.03} vertexColors transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

export function CyberCore() {
  return (
    <div className="w-full h-full relative">
      <Canvas camera={{ position: [0, 4, 6], fov: 45 }}>
        <color attach="background" args={['transparent']} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#0ea5e9" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8b5cf6" />
        
        <CoreSphere />
        
        <OrbitalRing radius={2} speed={0.5} rotationX={0.2} />
        <OrbitalRing radius={2.5} speed={-0.3} rotationX={-0.3} />
        <OrbitalRing radius={3.5} speed={0.1} rotationX={0} />

        <DataParticles />

        {AGENTS.map(agent => (
          <AgentNode key={agent.id} data={agent} />
        ))}
        
        <OrbitControls 
          enableZoom={false} 
          enablePan={false} 
          autoRotate 
          autoRotateSpeed={0.5} 
          maxPolarAngle={Math.PI / 2} 
          minPolarAngle={Math.PI / 3}
        />
      </Canvas>
    </div>
  );
}
