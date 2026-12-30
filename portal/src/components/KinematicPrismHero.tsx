/**
 * Lazy-loaded React Three Fiber "Kinematic Geodesic Gimbal" for the Resident Portal hero.
 *
 * Renders a finely lit 3-axis machined gimbal assembly with orbital kinematic nodes and a
 * faceted icosahedral core that smoothly aligns with passive window pointer velocity and scroll.
 * Strictly `pointer-events: none` so SDK collectors are never intercepted.
 */
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useRef, type ReactNode } from 'react';
import type { Group, Mesh } from 'three';

export interface KinematicPrismHeroProps {
  isDark: boolean;
}

interface MotionState {
  targetX: number;
  targetY: number;
  scrollProgress: number;
  velocityEnergy: number;
}

function GeodesicGimbalScene({
  isDark,
  motionRef,
}: {
  isDark: boolean;
  motionRef: { current: MotionState };
}): ReactNode {
  const assemblyRef = useRef<Group>(null);
  const outerRingRef = useRef<Group>(null);
  const midRingRef = useRef<Group>(null);
  const innerRingRef = useRef<Group>(null);
  const coreRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const m = motionRef.current;

    m.velocityEnergy = Math.max(0, m.velocityEnergy - dt * 0.85);

    if (assemblyRef.current) {
      const pitch = m.targetY * 0.38 + m.scrollProgress * 0.35;
      const yaw = m.targetX * 0.48 + t * 0.16;
      assemblyRef.current.rotation.x += (pitch - assemblyRef.current.rotation.x) * (dt * 4.2);
      assemblyRef.current.rotation.y += (yaw - assemblyRef.current.rotation.y) * (dt * 4.2);
    }

    const speed = 0.24 + m.velocityEnergy * 0.9;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * speed * 0.48;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.x += dt * speed * 0.75;
      midRingRef.current.rotation.y -= dt * 0.2;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y += dt * speed * 1.05;
      innerRingRef.current.rotation.z -= dt * 0.28;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y -= dt * 0.4;
      coreRef.current.rotation.x = Math.sin(t * 0.9) * 0.22;
    }
  });

  const jadeAccent = isDark ? '#34d399' : '#0a5440';
  const brightJade = isDark ? '#6ee7b7' : '#10986c';
  const machinedSlate = isDark ? '#64748b' : '#475569';
  const coreFill = isDark ? '#14332a' : '#d9efe7';

  return (
    <group ref={assemblyRef}>
      {/* Outer calibrated meridian ring + 2 opposite orbital markers */}
      <group ref={outerRingRef} rotation={[0.32, 0.22, 0]}>
        <mesh>
          <torusGeometry args={[1.42, 0.024, 20, 112]} />
          <meshStandardMaterial color={machinedSlate} metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[1.42, 0, 0]}>
          <sphereGeometry args={[0.065, 16, 16]} />
          <meshStandardMaterial color={brightJade} roughness={0.25} metalness={0.3} />
        </mesh>
        <mesh position={[-1.42, 0, 0]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color={machinedSlate} roughness={0.3} metalness={0.4} />
        </mesh>
      </group>

      {/* Middle primary kinematic ring + orbital node */}
      <group ref={midRingRef} rotation={[1.08, -0.38, 0.18]}>
        <mesh>
          <torusGeometry args={[1.08, 0.034, 20, 96]} />
          <meshStandardMaterial color={jadeAccent} metalness={0.4} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial color={brightJade} roughness={0.2} metalness={0.25} />
        </mesh>
      </group>

      {/* Inner high-cadence harmonic ring */}
      <group ref={innerRingRef} rotation={[-0.64, 0.72, -0.22]}>
        <mesh>
          <torusGeometry args={[0.74, 0.024, 18, 84]} />
          <meshStandardMaterial color={brightJade} metalness={0.35} roughness={0.3} />
        </mesh>
      </group>

      {/* Central faceted icosahedral prism + precision geodesic cage */}
      <group>
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color={coreFill} metalness={0.22} roughness={0.26} flatShading />
        </mesh>
        <mesh scale={1.06}>
          <icosahedronGeometry args={[0.42, 1]} />
          <meshBasicMaterial color={jadeAccent} wireframe transparent opacity={0.32} />
        </mesh>
      </group>
    </group>
  );
}

export default function KinematicPrismHero({ isDark }: KinematicPrismHeroProps): ReactNode {
  const motionRef = useRef<MotionState>({
    targetX: 0,
    targetY: 0,
    scrollProgress: 0,
    velocityEnergy: 0,
  });

  useEffect(() => {
    let lastX = 0;
    let lastY = 0;
    let hasLast = false;

    const onMouseMove = (e: MouseEvent): void => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const nx = (e.clientX / vw) * 2 - 1;
      const ny = (e.clientY / vh) * 2 - 1;
      if (hasLast) {
        const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        motionRef.current.velocityEnergy = Math.min(
          1,
          motionRef.current.velocityEnergy + dist * 0.0045,
        );
      }
      lastX = e.clientX;
      lastY = e.clientY;
      hasLast = true;
      motionRef.current.targetX = nx;
      motionRef.current.targetY = ny;
    };

    const onScroll = (): void => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      motionRef.current.scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 4.15], fov: 37 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={isDark ? 0.85 : 1.15} />
      <directionalLight position={[4, 5, 4]} intensity={isDark ? 1.75 : 1.45} />
      <directionalLight
        position={[-3.5, -2.5, 2]}
        intensity={0.75}
        color={isDark ? '#34d399' : '#9ad8be'}
      />
      <GeodesicGimbalScene isDark={isDark} motionRef={motionRef} />
    </Canvas>
  );
}
