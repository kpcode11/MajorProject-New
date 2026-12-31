/**
 * 3D Custom GLSL Dot-Matrix Verification Globe (`OverviewDotSphere3D.tsx`).
 *
 * Inspired by the rising dot-matrix cyber-telemetry globe in the reference video,
 * engineered in our SIH1672 Signal Jade / Botanical Spruce palette:
 *  - 3,800 GPU point sprites arranged on latitude/longitude geodesic rings with
 *    harmonic cluster density modulation (evoking global resident portal traffic nodes).
 *  - Custom GLSL ES 3.00 Vertex & Fragment Shaders with Fresnel rim brilliance,
 *    travelling verification pulse bands, and smooth 3D cursor-raycast wave lift.
 *  - Dual orbiting kinematic spline meridian rings.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';

export interface OverviewDotSphere3DProps {
  isDark: boolean;
  scrollProgressRef: { current: number };
}

const SPHERE_VERTEX_SHADER = /* glsl */ `
  attribute float aCluster;
  attribute float aPhase;

  uniform float uTime;
  uniform vec3 uPointerWorld;
  uniform float uPointerActive;
  uniform float uPointScale;

  varying float vCluster;
  varying float vRim;
  varying float vPulse;
  varying float vDepthAlpha;

  void main() {
    vec3 norm = normalize(position);

    // Subtle breathing + travelling latitude verification wave
    float scanWave = sin(norm.y * 7.5 - uTime * 1.85 + aPhase * 1.4);
    float pulse = smoothstep(0.45, 1.0, scanWave);

    // Interactive cursor proximity lift on the front hemisphere
    float cursorDist = distance(position, uPointerWorld);
    float cursorBoost = exp(-cursorDist * 1.65) * uPointerActive;

    vec3 displaced = position + norm * (pulse * 0.025 + cursorBoost * 0.09);

    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // View-space Fresnel rim highlight + front/back hemisphere depth fade
    vec3 viewNormal = normalize(normalMatrix * norm);
    float facing = viewNormal.z;
    vRim = pow(1.0 - clamp(abs(facing), 0.0, 1.0), 1.75);
    vDepthAlpha = smoothstep(-0.65, 0.32, facing);
    vCluster = clamp(aCluster + cursorBoost * 0.65, 0.0, 1.35);
    vPulse = clamp(pulse * 0.65 + cursorBoost * 0.85, 0.0, 1.0);

    float baseSize = mix(2.1, 4.1, clamp(aCluster, 0.0, 1.0)) + vPulse * 1.5;
    gl_PointSize = baseSize * uPointScale * (3.6 / max(-mvPosition.z, 1.2));
  }
`;

const SPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uDeepColor;
  uniform vec3 uPrimaryColor;
  uniform vec3 uCrestColor;

  varying float vCluster;
  varying float vRim;
  varying float vPulse;
  varying float vDepthAlpha;

  void main() {
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r2 = dot(cxy, cxy);
    if (r2 > 1.0) discard;

    float softDisc = pow(1.0 - r2, 1.35);
    vec3 col = mix(uDeepColor, uPrimaryColor, clamp(vCluster * 0.85 + vRim * 0.55, 0.0, 1.0));
    col = mix(col, uCrestColor, clamp(vPulse * 0.72 + vRim * 0.38, 0.0, 1.0));

    float alpha = softDisc * (0.18 + vDepthAlpha * 0.82) * (0.42 + vCluster * 0.58 + vRim * 0.35);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Deterministic multi-harmonic spherical field so dot density forms structured
 * continental/network clusters across the globe with zero external texture fetches.
 */
function evaluateClusterMask(nx: number, ny: number, nz: number): number {
  const h1 = Math.sin(nx * 3.4 + 0.6) * Math.cos(ny * 3.1 - 0.3) * Math.sin(nz * 3.3 + 0.9);
  const h2 = Math.cos(nx * 6.2 - nz * 4.8) * Math.sin(ny * 5.4 + 0.4);
  const h3 = Math.sin((nx + ny) * 8.5) * 0.25;
  const raw = h1 * 0.62 + h2 * 0.44 + h3 + 0.18;
  return raw > 0.04 ? Math.min(1, 0.48 + raw * 0.95) : 0.16;
}

function DotMatrixGlobeScene({ isDark, scrollProgressRef }: OverviewDotSphere3DProps): ReactNode {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const orbitARef = useRef<THREE.Mesh>(null);
  const orbitBRef = useRef<THREE.Mesh>(null);

  const { pointer, size } = useThree();

  const geometry = useMemo(() => {
    const radius = 1.68;
    const latSteps = 54;
    const positions: number[] = [];
    const clusters: number[] = [];
    const phases: number[] = [];

    for (let i = 1; i < latSteps; i += 1) {
      const phi = (i / latSteps) * Math.PI;
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);
      const ringCount = Math.max(14, Math.round(112 * sinPhi));

      for (let j = 0; j < ringCount; j += 1) {
        const theta = (j / ringCount) * Math.PI * 2;
        const nx = sinPhi * Math.cos(theta);
        const ny = cosPhi;
        const nz = sinPhi * Math.sin(theta);

        positions.push(nx * radius, ny * radius, nz * radius);
        clusters.push(evaluateClusterMask(nx, ny, nz));
        phases.push((i * 0.13 + j * 0.07) % (Math.PI * 2));
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('aCluster', new THREE.Float32BufferAttribute(clusters, 1));
    geom.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
    return geom;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointerWorld: { value: new THREE.Vector3(0, 0, 2) },
      uPointerActive: { value: 0 },
      uPointScale: { value: 1 },
      uDeepColor: { value: new THREE.Color('#083b2c') },
      uPrimaryColor: { value: new THREE.Color('#19b382') },
      uCrestColor: { value: new THREE.Color('#b6ffdf') },
    }),
    [],
  );

  useEffect(() => {
    if (isDark) {
      uniforms.uDeepColor.value.set('#07392a');
      uniforms.uPrimaryColor.value.set('#22c993');
      uniforms.uCrestColor.value.set('#c6ffe6');
    } else {
      uniforms.uDeepColor.value.set('#0b5942');
      uniforms.uPrimaryColor.value.set('#0a7857');
      uniforms.uCrestColor.value.set('#053828');
    }
  }, [isDark, uniforms]);

  useEffect(() => {
    uniforms.uPointScale.value = Math.min(2, Math.max(1, size.width / 540));
  }, [size.width, uniforms]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const sp = scrollProgressRef.current;

    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.14 + sp * 1.15 + pointer.x * 0.22;
      const targetRotX = 0.18 + sp * 0.24 - pointer.y * 0.14;
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * (dt * 4.2);
    }

    if (matRef.current) {
      const u = matRef.current.uniforms;
      if (u.uTime) u.uTime.value = t;
      const inside = Math.abs(pointer.x) < 0.98 && Math.abs(pointer.y) < 0.98;
      if (u.uPointerActive) {
        const target = inside ? 1.0 : 0.0;
        u.uPointerActive.value += (target - Number(u.uPointerActive.value)) * (dt * 5.0);
      }
      if (u.uPointerWorld) {
        const vec = u.uPointerWorld.value as THREE.Vector3;
        vec.set(pointer.x * 1.65, pointer.y * 1.35 + 0.35, 1.35);
      }
    }

    if (orbitARef.current) {
      orbitARef.current.rotation.z = t * 0.22;
    }
    if (orbitBRef.current) {
      orbitBRef.current.rotation.y = -t * 0.18;
    }
  });

  const ringColor = isDark ? '#2ac393' : '#0a6349';

  return (
    <group position={[0, -0.46, 0]}>
      <group ref={groupRef}>
        <points geometry={geometry}>
          <shaderMaterial
            ref={matRef}
            vertexShader={SPHERE_VERTEX_SHADER}
            fragmentShader={SPHERE_FRAGMENT_SHADER}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
          />
        </points>

        {/* Orbiting Kinematic Verification Arcs */}
        <mesh ref={orbitARef} rotation={[1.12, 0.28, 0]}>
          <torusGeometry args={[1.84, 0.007, 12, 128]} />
          <meshBasicMaterial color={ringColor} transparent opacity={isDark ? 0.36 : 0.26} />
        </mesh>
        <mesh ref={orbitBRef} rotation={[0.42, 0.85, 0.3]}>
          <torusGeometry args={[1.94, 0.005, 12, 128]} />
          <meshBasicMaterial color={ringColor} transparent opacity={isDark ? 0.22 : 0.18} />
        </mesh>
      </group>
    </group>
  );
}

export default function OverviewDotSphere3D(props: OverviewDotSphere3DProps): ReactNode {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.12, 3.85], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <DotMatrixGlobeScene {...props} />
    </Canvas>
  );
}
