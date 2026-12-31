/**
 * 3D Helical Orbiting Poster Ribbon (`OverviewHelixCarousel3D.tsx`).
 *
 * Inspired directly by the 3D helical spiral of graphic posters orbiting behind `"Type that [moves]"`
 * in `Antigravity3.mp4` (`00:00`–`00:02.6`):
 *  - Builds 14 curved cylinder-arc poster panels arranged along a 3D vertical helix.
 *  - Generates crisp high-DPI Swiss kinetic-poster `CanvasTexture` art for every panel immediately,
 *    and progressively composites studio photography / 3D render assets from `/overview/*.png`
 *    onto alternating panels once loaded.
 *  - Rotates smoothly at 60fps with scroll-velocity acceleration and subtle cursor parallax tilt.
 */
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';

export interface OverviewHelixCarousel3DProps {
  scrollProgressRef: { current: number };
}

interface PosterRecipe {
  bg: string;
  fg: string;
  accent: string;
  kind: 'stripes' | 'rings' | 'grid' | 'aurora' | 'matrix' | 'split';
  titleTop: string;
  titleBot: string;
  imageUrl?: string;
}

const POSTER_RECIPES: ReadonlyArray<PosterRecipe> = [
  {
    bg: '#163bff',
    fg: '#f6f9ff',
    accent: '#28ef9a',
    kind: 'rings',
    titleTop: 'SUB-5MS',
    titleBot: 'KINEMATICS',
  },
  {
    bg: '#f2c938',
    fg: '#121316',
    accent: '#e02f75',
    kind: 'stripes',
    titleTop: 'ZERO',
    titleBot: 'PUZZLES',
    imageUrl: '/overview/editorial-citizen.jpg',
  },
  {
    bg: '#e85d9e',
    fg: '#120b12',
    accent: '#fff5d6',
    kind: 'grid',
    titleTop: '120 MOUSE',
    titleBot: 'SPLINES',
  },
  {
    bg: '#0c231c',
    fg: '#29ec92',
    accent: '#ffffff',
    kind: 'aurora',
    titleTop: 'X-HUMAN',
    titleBot: 'TOKEN',
    imageUrl: '/overview/emerald-aurora.jpg',
  },
  {
    bg: '#d92b1e',
    fg: '#fff3eb',
    accent: '#111317',
    kind: 'matrix',
    titleTop: '13 RULES',
    titleBot: 'ACTIVE',
  },
  {
    bg: '#f4f2ec',
    fg: '#101418',
    accent: '#18a86b',
    kind: 'split',
    titleTop: '0 CHARS',
    titleBot: 'STORED',
    imageUrl: '/overview/glass-sculpture.jpg',
  },
  {
    bg: '#101726',
    fg: '#8db5ff',
    accent: '#29ec92',
    kind: 'stripes',
    titleTop: 'WCAG AA',
    titleBot: 'PARITY',
    imageUrl: '/overview/halftone-wave.jpg',
  },
];

function paintPosterCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  r: PosterRecipe,
): void {
  ctx.fillStyle = r.bg;
  ctx.fillRect(0, 0, w, h);

  if (r.kind === 'rings') {
    ctx.strokeStyle = r.accent;
    ctx.lineWidth = 10;
    for (let rad = 36; rad <= 170; rad += 34) {
      ctx.beginPath();
      ctx.arc(w * 0.52, h * 0.46, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (r.kind === 'stripes') {
    ctx.fillStyle = r.accent;
    for (let y = 38; y < h - 90; y += 28) {
      ctx.fillRect(26, y, w - 52, 12);
    }
  } else if (r.kind === 'grid') {
    ctx.strokeStyle = r.accent;
    ctx.lineWidth = 3;
    for (let x = 28; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, h - 24);
      ctx.stroke();
    }
    for (let y = 28; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(w - 24, y);
      ctx.stroke();
    }
  } else if (r.kind === 'aurora') {
    const g = ctx.createLinearGradient(0, h, w, 0);
    g.addColorStop(0, '#071510');
    g.addColorStop(0.5, '#19b875');
    g.addColorStop(1, '#d8fff0');
    ctx.fillStyle = g;
    ctx.fillRect(18, 18, w - 36, h - 110);
  } else if (r.kind === 'matrix') {
    ctx.fillStyle = r.fg;
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        if ((row + col) % 2 === 0) {
          ctx.fillRect(30 + col * 52, 34 + row * 42, 34, 24);
        }
      }
    }
  } else {
    ctx.fillStyle = r.accent;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.42, 92, 0, Math.PI * 2);
    ctx.fill();
  }

  // Swiss poster typography footer band
  ctx.fillStyle = r.fg;
  ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'bottom';
  ctx.fillText(r.titleTop, 24, h - 54);
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText(r.titleBot, 24, h - 20);
}

function createPosterTexture(recipe: PosterRecipe): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    paintPosterCanvas(ctx, canvas.width, canvas.height, recipe);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  if (recipe.imageUrl && typeof Image !== 'undefined') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!ctx) return;
      ctx.save();
      ctx.drawImage(img, 14, 14, canvas.width - 28, canvas.height - 104);
      ctx.restore();
      tex.needsUpdate = true;
    };
    img.src = recipe.imageUrl;
  }

  return tex;
}

function HelicalPosterRibbon({ scrollProgressRef }: OverviewHelixCarousel3DProps): ReactNode {
  const helixRef = useRef<THREE.Group>(null);

  const panels = useMemo(() => {
    const count = 14;
    const radius = 2.65;
    const arcAngle = 0.42;
    const cardHeight = 1.24;

    const textures = POSTER_RECIPES.map((r) => createPosterTexture(r));
    const items: Array<{
      key: number;
      y: number;
      rotY: number;
      texture: THREE.CanvasTexture;
      geom: THREE.CylinderGeometry;
    }> = [];

    for (let i = 0; i < count; i += 1) {
      const t = i - (count - 1) / 2;
      const theta = i * 0.62;
      const y = t * 0.27;
      const geom = new THREE.CylinderGeometry(
        radius,
        radius,
        cardHeight,
        20,
        1,
        true,
        -arcAngle / 2,
        arcAngle,
      );
      const texture = textures[i % textures.length];
      if (!texture) continue;
      items.push({ key: i, y, rotY: theta, texture, geom });
    }
    return { items, textures };
  }, []);

  useEffect(() => {
    return () => {
      for (const item of panels.items) item.geom.dispose();
      for (const tex of panels.textures) tex.dispose();
    };
  }, [panels]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const sp = scrollProgressRef.current;

    if (helixRef.current) {
      helixRef.current.rotation.y = -elapsed * 0.24 - sp * 2.2 + state.pointer.x * 0.25;
      const targetTiltX = 0.09 + state.pointer.y * -0.1 + sp * 0.14;
      helixRef.current.rotation.x += (targetTiltX - helixRef.current.rotation.x) * (dt * 4.0);
      helixRef.current.rotation.z = -0.07;
    }
  });

  return (
    <group ref={helixRef} position={[0, -0.08, -0.35]}>
      {panels.items.map((p) => (
        <mesh key={p.key} geometry={p.geom} position={[0, p.y, 0]} rotation={[0, p.rotY, 0]}>
          <meshStandardMaterial
            map={p.texture}
            roughness={0.38}
            metalness={0.08}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function OverviewHelixCarousel3D(props: OverviewHelixCarousel3DProps): ReactNode {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.05, 5.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={1.35} />
      <directionalLight position={[3, 4, 6]} intensity={1.6} />
      <directionalLight position={[-4, -2, 3]} intensity={0.75} color="#28ef9a" />
      <fog attach="fog" args={['#05070a', 4.8, 9.2]} />
      <HelicalPosterRibbon {...props} />
    </Canvas>
  );
}
