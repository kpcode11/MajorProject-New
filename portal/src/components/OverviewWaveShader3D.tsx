/**
 * Real-Time 3D Custom GLSL Kinematic Wavefield & Token Core (`OverviewWaveShader3D.tsx`).
 *
 * Built for the Resident Portal "Overview" tab (`LandingPage.tsx`):
 *  - High-density 72x72 `planeGeometry` deformed on the GPU by a custom GLSL ES 3.00
 *    Vertex Shader combining ambient biomechanical waves with exponential cursor-ripple
 *    displacement (`sin(dist * 9.5 - uTime * 5.2) * exp(-dist * 1.55)`).
 *  - Custom GLSL Fragment Shader rendering crisp `fwidth()` anti-aliased topographic grid
 *    contours shaded across our botanical spruce / signal jade / warm ochre palette
 *    (zero raw risk numbers; strictly band-level visual states: `low`, `medium`, `high`).
 *  - Central floating faceted crystal token core + outer cadence ring hovering above the wavefield.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';

export type WaveBandMode = 'low' | 'medium' | 'high';

export interface OverviewWaveShader3DProps {
  isDark: boolean;
  bandMode: WaveBandMode;
  tiltRef: { current: { yaw: number; pitch: number; scrollProgress: number } };
}

const WAVE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uCursor;
  uniform float uCursorActive;
  uniform float uTurbulence;

  varying vec2 vUv;
  varying float vElevation;
  varying float vCursorInfluence;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Dual-harmonic biomechanical terrain wave
    float freq = 1.65 + uTurbulence * 1.35;
    float speed = 1.15 + uTurbulence * 1.4;
    float w1 = sin(pos.x * freq + uTime * speed) * 0.14;
    float w2 = cos(pos.y * (freq * 1.15) - uTime * (speed * 0.85)) * 0.12;

    // Interactive cursor concentric wave ripple
    float dist = distance(pos.xy, uCursor);
    float falloff = exp(-dist * 1.45) * uCursorActive;
    float ripple = sin(dist * 9.0 - uTime * 5.4) * 0.26 * falloff;
    float lift = falloff * 0.22;

    float totalZ = (w1 + w2) * (0.75 + uTurbulence * 0.55) + ripple + lift;
    pos.z += totalZ;

    vElevation = totalZ;
    vCursorInfluence = falloff;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WAVE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform vec3 uCrestColor;
  uniform vec3 uSurfaceColor;

  varying vec2 vUv;
  varying float vElevation;
  varying float vCursorInfluence;

  void main() {
    // Anti-aliased screen-space derivative topographic grid lines
    vec2 scaledUv = vUv * 26.0;
    vec2 gridDist = abs(fract(scaledUv - 0.5) - 0.5) / max(fwidth(scaledUv), vec2(0.0001));
    float gridLine = 1.0 - min(min(gridDist.x, gridDist.y), 1.0);

    float heightFactor = clamp((vElevation + 0.28) * 1.75, 0.0, 1.0);
    vec3 lineTone = mix(uBaseColor, uCrestColor, clamp(heightFactor + vCursorInfluence * 0.45, 0.0, 1.0));
    vec3 cellFill = mix(uSurfaceColor, uCrestColor, heightFactor * 0.18 + vCursorInfluence * 0.22);

    vec3 combined = mix(cellFill, lineTone, clamp(gridLine * 0.88, 0.0, 1.0));

    // Radial vignette so the terrain dissolves cleanly into the architectural chamber
    float edgeX = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    float edgeY = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
    float alpha = (0.28 + gridLine * 0.68 + vCursorInfluence * 0.24) * edgeX * edgeY;

    gl_FragColor = vec4(combined, clamp(alpha, 0.0, 0.96));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function WavefieldChamber({ isDark, bandMode, tiltRef }: OverviewWaveShader3DProps): ReactNode {
  const groupRef = useRef<THREE.Group>(null);
  const waveMatRef = useRef<THREE.ShaderMaterial>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  const { camera, pointer, raycaster } = useThree();
  const planeGeomTarget = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const worldIntersect = useMemo(() => new THREE.Vector3(), []);
  const localIntersect = useMemo(() => new THREE.Vector3(), []);
  const meshRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCursor: { value: new THREE.Vector2(0, 0) },
      uCursorActive: { value: 0 },
      uTurbulence: { value: 0.15 },
      uBaseColor: { value: new THREE.Color('#0d8a64') },
      uCrestColor: { value: new THREE.Color('#34d399') },
      uSurfaceColor: { value: new THREE.Color('#0e1319') },
    }),
    [],
  );

  useEffect(() => {
    const surfaceHex = isDark ? '#0e151d' : '#eef3f8';
    let baseHex = isDark ? '#1e7e5f' : '#0a5440';
    let crestHex = isDark ? '#4ade9f' : '#10986c';

    if (bandMode === 'medium') {
      baseHex = isDark ? '#b46f12' : '#945605';
      crestHex = isDark ? '#f4b752' : '#d48311';
    } else if (bandMode === 'high') {
      baseHex = isDark ? '#a62634' : '#a91e2c';
      crestHex = isDark ? '#f67683' : '#cc2b3b';
    }

    uniforms.uSurfaceColor.value.set(surfaceHex);
    uniforms.uBaseColor.value.set(baseHex);
    uniforms.uCrestColor.value.set(crestHex);
  }, [bandMode, isDark, uniforms]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetTurb = bandMode === 'low' ? 0.14 : bandMode === 'medium' ? 0.48 : 0.88;

    if (groupRef.current) {
      const desiredPitch = -0.92 + tiltRef.current.pitch + tiltRef.current.scrollProgress * 0.24;
      const desiredYaw = tiltRef.current.yaw + Math.sin(t * 0.2) * 0.08;
      groupRef.current.rotation.x += (desiredPitch - groupRef.current.rotation.x) * (dt * 4.5);
      groupRef.current.rotation.z += (desiredYaw - groupRef.current.rotation.z) * (dt * 4.5);
    }

    if (waveMatRef.current && meshRef.current) {
      const u = waveMatRef.current.uniforms;
      if (u.uTime) u.uTime.value = t;
      if (u.uTurbulence) {
        u.uTurbulence.value += (targetTurb - Number(u.uTurbulence.value)) * (dt * 4.0);
      }

      // Project 2D pointer onto the tilted wavefield plane
      const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(
        meshRef.current.getWorldQuaternion(new THREE.Quaternion()),
      );
      const origin = meshRef.current.getWorldPosition(new THREE.Vector3());
      planeGeomTarget.setFromNormalAndCoplanarPoint(normal, origin);

      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.ray.intersectPlane(planeGeomTarget, worldIntersect);
      const inside = Math.abs(pointer.x) <= 0.99 && Math.abs(pointer.y) <= 0.99 && hit !== null;

      if (u.uCursorActive) {
        const targetAct = inside ? 1.0 : 0.0;
        u.uCursorActive.value += (targetAct - Number(u.uCursorActive.value)) * (dt * 6.5);
      }
      if (inside && u.uCursor) {
        localIntersect.copy(worldIntersect);
        meshRef.current.worldToLocal(localIntersect);
        const cur = u.uCursor.value as THREE.Vector2;
        cur.x = THREE.MathUtils.lerp(cur.x, localIntersect.x, 0.22);
        cur.y = THREE.MathUtils.lerp(cur.y, localIntersect.y, 0.22);
      }
    }

    if (crystalRef.current) {
      crystalRef.current.rotation.z += dt * (0.45 + targetTurb * 0.9);
      crystalRef.current.rotation.x = Math.sin(t * 1.3) * 0.25;
      crystalRef.current.position.z = 0.72 + Math.sin(t * 1.8) * 0.06;
    }
    if (haloRef.current) {
      haloRef.current.rotation.z -= dt * 0.32;
      haloRef.current.position.z = 0.72 + Math.sin(t * 1.8) * 0.06;
    }
  });

  const accentColor =
    bandMode === 'high'
      ? isDark
        ? '#f67683'
        : '#cc2b3b'
      : bandMode === 'medium'
        ? isDark
          ? '#f4b752'
          : '#d48311'
        : isDark
          ? '#34d399'
          : '#0d8a64';

  return (
    <group ref={groupRef} rotation={[-0.92, 0, 0.18]}>
      {/* 72x72 GPU Vertex-Deformed Topographic Mesh */}
      <mesh ref={meshRef}>
        <planeGeometry args={[6.4, 4.4, 72, 72]} />
        <shaderMaterial
          ref={waveMatRef}
          vertexShader={WAVE_VERTEX_SHADER}
          fragmentShader={WAVE_FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Hovering Token Verification Core + Harmonic Gimbal Ring */}
      <mesh ref={crystalRef} position={[0, 0, 0.72]}>
        <octahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial color={accentColor} metalness={0.35} roughness={0.25} flatShading />
      </mesh>
      <mesh ref={haloRef} position={[0, 0, 0.72]}>
        <torusGeometry args={[0.68, 0.018, 16, 84]} />
        <meshStandardMaterial color={accentColor} metalness={0.45} roughness={0.3} />
      </mesh>
    </group>
  );
}

export default function OverviewWaveShader3D(props: OverviewWaveShader3DProps): ReactNode {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, -0.35, 4.35], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={props.isDark ? 0.9 : 1.2} />
      <directionalLight position={[3, 4, 5]} intensity={1.5} />
      <WavefieldChamber {...props} />
    </Canvas>
  );
}
