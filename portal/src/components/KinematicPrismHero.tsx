/**
 * Lazy-loaded React Three Fiber "Kinematic Harmonic Prism" for the Resident Portal hero.
 *
 * Visualises passive motion verification as an abstract 3-axis architectural gimbal prism
 * whose rings align gently in response to passive window pointer velocity and scroll progress.
 * Strictly `pointer-events: none` so SDK mouse/scroll collectors are never intercepted.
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

function HarmonicGimbalAssembly({
  isDark,
  motionRef,
}: {
  isDark: boolean;
  motionRef: { current: MotionState };
}): ReactNode {
  const rootGroup = useRef<Group>(null);
  const outerRing = useRef<Mesh>(null);
  const midRing = useRef<Mesh>(null);
  const innerRing = useRef<Mesh>(null);
  const coreMesh = useRef<Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const m = motionRef.current;

    m.velocityEnergy = Math.max(0, m.velocityEnergy - dt * 0.9);

    if (rootGroup.current) {
      const desiredPitch = m.targetY * 0.34 + m.scrollProgress * 0.28;
      const desiredYaw = m.targetX * 0.42 + t * 0.14;
      rootGroup.current.rotation.x += (desiredPitch - rootGroup.current.rotation.x) * (dt * 3.8);
      rootGroup.current.rotation.y += (desiredYaw - rootGroup.current.rotation.y) * (dt * 3.8);
    }

    const cadence = 0.22 + m.velocityEnergy * 0.65;
    if (outerRing.current) {
      outerRing.current.rotation.z += dt * cadence * 0.45;
    }
    if (midRing.current) {
      midRing.current.rotation.x += dt * cadence * 0.72;
      midRing.current.rotation.y -= dt * 0.18;
    }
    if (innerRing.current) {
      innerRing.current.rotation.y += dt * cadence * 0.95;
      innerRing.current.rotation.z -= dt * 0.24;
    }
    if (coreMesh.current) {
      coreMesh.current.rotation.y -= dt * 0.35;
      coreMesh.current.rotation.x = Math.sin(t * 0.8) * 0.18;
    }
  });

  const primarySpruce = isDark ? '#34b38a' : '#0f4c3a';
  const mineralSlate = isDark ? '#7c8f88' : '#56635e';
  const innerMineral = isDark ? '#a8d5c5' : '#236c55';
  const coreTone = isDark ? '#27473c' : '#dce8e3';

  return (
    <group ref={rootGroup}>
      {/* Outer machined gimbal ring */}
      <mesh ref={outerRing} rotation={[0.35, 0.2, 0]}>
        <torusGeometry args={[1.38, 0.032, 20, 96]} />
        <meshStandardMaterial color={mineralSlate} metalness={0.45} roughness={0.38} />
      </mesh>

      {/* Middle kinematic cadence ring */}
      <mesh ref={midRing} rotation={[1.05, -0.35, 0.2]}>
        <torusGeometry args={[1.04, 0.038, 20, 88]} />
        <meshStandardMaterial color={primarySpruce} metalness={0.35} roughness={0.32} />
      </mesh>

      {/* Inner harmonic verification ring */}
      <mesh ref={innerRing} rotation={[-0.6, 0.7, -0.2]}>
        <torusGeometry args={[0.72, 0.028, 16, 72]} />
        <meshStandardMaterial color={innerMineral} metalness={0.3} roughness={0.36} />
      </mesh>

      {/* Central faceted architectural prism + subtle meridian wireframe */}
      <group>
        <mesh ref={coreMesh}>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial color={coreTone} metalness={0.2} roughness={0.28} flatShading />
        </mesh>
        <mesh scale={1.03}>
          <octahedronGeometry args={[0.38, 0]} />
          <meshBasicMaterial color={primarySpruce} wireframe transparent opacity={0.42} />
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
          motionRef.current.velocityEnergy + dist * 0.004,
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
      camera={{ position: [0, 0, 4.1], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={isDark ? 0.75 : 1.05} />
      <directionalLight position={[4, 5, 4]} intensity={isDark ? 1.6 : 1.4} />
      <directionalLight
        position={[-3, -2, 2]}
        intensity={0.65}
        color={isDark ? '#4bc69e' : '#b7d8cb'}
      />
      <HarmonicGimbalAssembly isDark={isDark} motionRef={motionRef} />
    </Canvas>
  );
}
