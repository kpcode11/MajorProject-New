/**
 * Real-time 3D Behavioural Fusion Manifold & Custom GLSL Shader (`ThreatManifold3D.tsx`).
 *
 * Visualises BotGuard's 3-modality risk space:
 *  - X axis: Composite Fused Risk Score [0.0 .. 1.0] mapped to [-2.2 .. +2.2]
 *  - Y axis: Keystroke Timing Cadence Deviation
 *  - Z axis: Pointer Kinematic Curvature & 13-Rule Integrity Axis
 *
 * Features:
 *  1. 1,080 GPU-accelerated particles rendered via a custom GLSL `ShaderMaterial` that:
 *     - Displaces and illuminates particles around the projected 3D cursor ray (`uPointer`)
 *     - Colors every particle dynamically against the live `uAllowCutoff` and `uDenyCutoff`
 *       uniforms (jade = allow, warm ochre = step-up challenge, oxide crimson = deny)
 *     - Properly applies `#include <tonemapping_fragment>` and `#include <colorspace_fragment>`
 *  2. Two translucent GLSL Fresnel-grid Decision Boundary Hyperplanes that physically glide
 *     across the 3D chamber whenever policy thresholds or What-If sliders move.
 *  3. Smooth pointer-drag orbit inertia + scroll-linked camera elevation pitch.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';

export interface ThreatManifoldBin {
  bin_start: number;
  bin_end: number;
  count: number;
  allow: number;
  challenge: number;
  deny: number;
}

export interface ThreatManifold3DProps {
  isDark: boolean;
  allowCutoff: number;
  denyCutoff: number;
  selectedScore: number | null;
  bins: ReadonlyArray<ThreatManifoldBin>;
  orbitRef: { current: { yaw: number; pitch: number; scrollProgress: number } };
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPointer;
  uniform float uPointerActive;
  uniform float uAllowCutoff;
  uniform float uDenyCutoff;

  attribute float aRiskScore;
  attribute float aPhase;

  varying float vRiskScore;
  varying float vProximity;
  varying float vPulse;

  void main() {
    vec3 pos = position;

    // Harmonic kinematic wave across the 3D decision manifold
    float wave = sin(uTime * 1.45 + aPhase * 6.2831 + pos.x * 1.9) * 0.075;
    pos.y += wave;
    pos.z += cos(uTime * 1.15 + aPhase * 4.71) * 0.05;

    // Real-time 3D cursor repulsion & elevation vortex
    float dist = distance(pos, uPointer);
    float radius = 1.45;
    float prox = 0.0;
    if (uPointerActive > 0.5 && dist < radius) {
      prox = 1.0 - (dist / radius);
      float smoothProx = prox * prox * (3.0 - 2.0 * prox);
      vec3 pushDir = normalize(pos - uPointer + vec3(0.0, 0.28, 0.08));
      pos += pushDir * smoothProx * 0.52;
    }

    vRiskScore = aRiskScore;
    vProximity = prox;
    vPulse = 0.5 + 0.5 * sin(uTime * 2.4 + aPhase * 12.0);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = 15.0 + prox * 14.0;
    gl_PointSize = clamp(baseSize / max(1.0, -mvPosition.z), 2.5, 18.0);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAllowColor;
  uniform vec3 uChallengeColor;
  uniform vec3 uDenyColor;
  uniform float uAllowCutoff;
  uniform float uDenyCutoff;

  varying float vRiskScore;
  varying float vProximity;
  varying float vPulse;

  void main() {
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;

    float core = smoothstep(0.5, 0.08, r);

    // Smoothly classify particle color against live threshold uniforms
    float toChallenge = smoothstep(uAllowCutoff - 0.025, uAllowCutoff + 0.025, vRiskScore);
    float toDeny = smoothstep(uDenyCutoff - 0.025, uDenyCutoff + 0.025, vRiskScore);

    vec3 tone = mix(uAllowColor, uChallengeColor, toChallenge);
    tone = mix(tone, uDenyColor, toDeny);

    // Subtle specular lift when cursor interacts with the cluster
    vec3 highlight = mix(tone, vec3(1.0), vProximity * 0.42);
    float alpha = core * (0.72 + vPulse * 0.16 + vProximity * 0.24);

    gl_FragColor = vec4(highlight, clamp(alpha, 0.0, 1.0));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const PLANE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PLANE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    // Crisp architectural grid lines + sweeping scanline on the policy boundary plane
    float gx = abs(fract(vUv.x * 8.0 - 0.5) - 0.5) / 0.06;
    float gy = abs(fract(vUv.y * 8.0 - 0.5) - 0.5) / 0.06;
    float grid = 1.0 - min(min(gx, gy), 1.0);

    float edgeX = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    float edgeY = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
    float border = 1.0 - (edgeX * edgeY);

    float scan = smoothstep(0.14, 0.0, abs(fract(vUv.y - uTime * 0.22) - 0.5));
    float alpha = clamp(0.07 + grid * 0.16 + border * 0.34 + scan * 0.14, 0.0, 0.62);

    gl_FragColor = vec4(uColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Deterministic PRNG so 3D topology never flickers across React renders. */
function seededVal(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function scoreToWorldX(score: number): number {
  return (Math.max(0, Math.min(1, score)) - 0.5) * 4.4;
}

function ManifoldChamber({
  isDark,
  allowCutoff,
  denyCutoff,
  selectedScore,
  bins,
  orbitRef,
}: ThreatManifold3DProps): ReactNode {
  const rootRef = useRef<THREE.Group>(null);
  const particleMatRef = useRef<THREE.ShaderMaterial>(null);
  const allowPlaneRef = useRef<THREE.Mesh>(null);
  const denyPlaneRef = useRef<THREE.Mesh>(null);
  const allowPlaneMatRef = useRef<THREE.ShaderMaterial>(null);
  const denyPlaneMatRef = useRef<THREE.ShaderMaterial>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  const { camera, pointer, raycaster } = useThree();
  const hitPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const worldHit = useMemo(() => new THREE.Vector3(), []);
  const localHit = useMemo(() => new THREE.Vector3(), []);
  const camDir = useMemo(() => new THREE.Vector3(), []);

  const { positions, riskScores, phases } = useMemo(() => {
    const totalParticles = 1080;
    const pos = new Float32Array(totalParticles * 3);
    const risks = new Float32Array(totalParticles);
    const ph = new Float32Array(totalParticles);

    const safeBins =
      bins.length > 0
        ? bins
        : Array.from({ length: 10 }, (_, idx) => ({
            bin_start: idx * 0.1,
            bin_end: (idx + 1) * 0.1,
            count: 1,
            allow: 0,
            challenge: 0,
            deny: 0,
          }));

    const weights = safeBins.map((b, idx) => {
      // Blend live bin volume with a baseline density floor so empty/small windows still show manifold geometry
      const baseline = idx <= 1 ? 14 : idx >= 8 ? 7 : 4;
      return Math.max(baseline, b.count);
    });
    const weightSum = weights.reduce((a, b) => a + b, 0);

    let cursor = 0;
    for (let bIdx = 0; bIdx < safeBins.length; bIdx += 1) {
      const bin = safeBins[bIdx];
      if (!bin) continue;
      const share =
        bIdx === safeBins.length - 1
          ? totalParticles - cursor
          : Math.max(12, Math.round(((weights[bIdx] ?? 1) / weightSum) * totalParticles));

      for (let j = 0; j < share && cursor < totalParticles; j += 1) {
        const s1 = seededVal(cursor * 3 + 1);
        const s2 = seededVal(cursor * 3 + 2);
        const s3 = seededVal(cursor * 3 + 3);
        const s4 = seededVal(cursor * 5 + 7);

        const score = bin.bin_start + s1 * (bin.bin_end - bin.bin_start);
        const wx = scoreToWorldX(score);

        // Structured double-helix / bimodal manifold spread in Y (keyboard) & Z (mouse/rules)
        const angle = score * Math.PI * 2.4 + s2 * Math.PI * 2.0;
        const radialSpread = 0.24 + 0.62 * Math.pow(s3, 0.65);
        const wy = Math.sin(angle) * radialSpread * 0.82;
        const wz = Math.cos(angle) * radialSpread * 0.95;

        pos[cursor * 3] = wx;
        pos[cursor * 3 + 1] = wy;
        pos[cursor * 3 + 2] = wz;
        risks[cursor] = score;
        ph[cursor] = s4;
        cursor += 1;
      }
    }

    return { positions: pos, riskScores: risks, phases: ph };
  }, [bins]);

  const particleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector3(99, 99, 99) },
      uPointerActive: { value: 0 },
      uAllowCutoff: { value: 0.15 },
      uDenyCutoff: { value: 0.7 },
      uAllowColor: { value: new THREE.Color('#22b583') },
      uChallengeColor: { value: new THREE.Color('#e29d30') },
      uDenyColor: { value: new THREE.Color('#e05260') },
    }),
    [],
  );

  const allowPlaneUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#22b583') },
    }),
    [],
  );

  const denyPlaneUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#e05260') },
    }),
    [],
  );

  useEffect(() => {
    const allowHex = isDark ? '#34d399' : '#0d8a64';
    const chalHex = isDark ? '#f2ab3c' : '#c97a0e';
    const denyHex = isDark ? '#f0606e' : '#c82838';
    particleUniforms.uAllowColor.value.set(allowHex);
    particleUniforms.uChallengeColor.value.set(chalHex);
    particleUniforms.uDenyColor.value.set(denyHex);
    allowPlaneUniforms.uColor.value.set(allowHex);
    denyPlaneUniforms.uColor.value.set(denyHex);
  }, [allowPlaneUniforms, denyPlaneUniforms, isDark, particleUniforms]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (rootRef.current) {
      const targetYaw = orbitRef.current.yaw + Math.sin(t * 0.22) * 0.08;
      const targetPitch = orbitRef.current.pitch + (orbitRef.current.scrollProgress - 0.3) * 0.28;
      rootRef.current.rotation.y += (targetYaw - rootRef.current.rotation.y) * (dt * 5.0);
      rootRef.current.rotation.x += (targetPitch - rootRef.current.rotation.x) * (dt * 5.0);
    }

    if (particleMatRef.current && rootRef.current) {
      const u = particleMatRef.current.uniforms;
      if (u.uTime) u.uTime.value = t;
      if (u.uAllowCutoff) {
        u.uAllowCutoff.value += (allowCutoff - Number(u.uAllowCutoff.value)) * (dt * 9.0);
      }
      if (u.uDenyCutoff) {
        u.uDenyCutoff.value += (denyCutoff - Number(u.uDenyCutoff.value)) * (dt * 9.0);
      }

      // Raycast normalized pointer into the manifold chamber's local coordinate space
      camera.getWorldDirection(camDir).negate();
      hitPlane.normal.copy(camDir);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.ray.intersectPlane(hitPlane, worldHit);
      const pointerInside =
        Math.abs(pointer.x) <= 0.99 && Math.abs(pointer.y) <= 0.99 && hit !== null;

      if (u.uPointerActive) {
        const targetAct = pointerInside ? 1.0 : 0.0;
        u.uPointerActive.value += (targetAct - Number(u.uPointerActive.value)) * (dt * 6.0);
      }
      if (pointerInside && u.uPointer) {
        localHit.copy(worldHit);
        rootRef.current.worldToLocal(localHit);
        (u.uPointer.value as THREE.Vector3).lerp(localHit, 0.24);
      }
    }

    // Glide the two decision boundary hyperplanes smoothly along the X risk axis
    if (allowPlaneRef.current) {
      const targetX = scoreToWorldX(allowCutoff);
      allowPlaneRef.current.position.x += (targetX - allowPlaneRef.current.position.x) * (dt * 9.5);
    }
    if (denyPlaneRef.current) {
      const targetX = scoreToWorldX(denyCutoff);
      denyPlaneRef.current.position.x += (targetX - denyPlaneRef.current.position.x) * (dt * 9.5);
    }
    if (allowPlaneMatRef.current?.uniforms.uTime) {
      allowPlaneMatRef.current.uniforms.uTime.value = t;
    }
    if (denyPlaneMatRef.current?.uniforms.uTime) {
      denyPlaneMatRef.current.uniforms.uTime.value = t;
    }

    // Pulse the inspected session beacon
    if (beaconRef.current && selectedScore !== null) {
      const bx = scoreToWorldX(selectedScore);
      beaconRef.current.position.x += (bx - beaconRef.current.position.x) * (dt * 8.0);
      const s = 1.0 + Math.sin(t * 4.2) * 0.16;
      beaconRef.current.scale.setScalar(s);
    }
  });

  const axisColor = isDark ? '#314054' : '#b8c2d1';
  const beaconColor =
    selectedScore === null
      ? '#34d399'
      : selectedScore >= denyCutoff
        ? '#f0606e'
        : selectedScore >= allowCutoff
          ? '#f2ab3c'
          : '#34d399';

  return (
    <group ref={rootRef} rotation={[0.24, -0.34, 0]}>
      {/* Architectural Bounding Chamber Floor Grid */}
      <gridHelper args={[4.6, 12, axisColor, axisColor]} position={[0, -0.92, 0]} />

      {/* GPU Custom GLSL Risk Distribution Point-Cloud */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aRiskScore" args={[riskScores, 1]} />
          <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={particleMatRef}
          vertexShader={PARTICLE_VERTEX_SHADER}
          fragmentShader={PARTICLE_FRAGMENT_SHADER}
          uniforms={particleUniforms}
          transparent
          depthWrite={false}
        />
      </points>

      {/* Allow Threshold Decision Hyperplane */}
      <mesh
        ref={allowPlaneRef}
        position={[scoreToWorldX(allowCutoff), 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[1.85, 1.75]} />
        <shaderMaterial
          ref={allowPlaneMatRef}
          vertexShader={PLANE_VERTEX_SHADER}
          fragmentShader={PLANE_FRAGMENT_SHADER}
          uniforms={allowPlaneUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Deny Threshold Decision Hyperplane */}
      <mesh
        ref={denyPlaneRef}
        position={[scoreToWorldX(denyCutoff), 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[1.85, 1.75]} />
        <shaderMaterial
          ref={denyPlaneMatRef}
          vertexShader={PLANE_VERTEX_SHADER}
          fragmentShader={PLANE_FRAGMENT_SHADER}
          uniforms={denyPlaneUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inspected Session Beacon Sphere */}
      {selectedScore !== null && (
        <mesh ref={beaconRef} position={[scoreToWorldX(selectedScore), 0.12, 0]}>
          <octahedronGeometry args={[0.11, 0]} />
          <meshBasicMaterial color={beaconColor} wireframe />
        </mesh>
      )}
    </group>
  );
}

export default function ThreatManifold3D(props: ThreatManifold3DProps): ReactNode {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 4.75], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ManifoldChamber {...props} />
    </Canvas>
  );
}
