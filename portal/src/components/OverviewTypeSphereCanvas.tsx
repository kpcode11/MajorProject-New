/**
 * 3D Kinetic-Typography Wrapped Sphere (`OverviewTypeSphereCanvas.tsx`).
 *
 * Inspired directly by the 3D rotating kinetic-typography globe in Card 3 of `Antigravity3.mp4`
 * (`00:05.3` — `"Type in three dimensions. Wrap it, bend it, ride a path"`):
 *  - Projects bold kinetic typography bands (`"BotGuard • Zero PII • Sub 5ms • WCAG AA •"`)
 *    around a real 3D spherical projection on `<canvas>` with smooth front/back hemisphere
 *    shading and cursor-reactive spin acceleration.
 *  - Lightweight, dependency-free 2D projection math so we don't mount an extra WebGL context
 *    alongside the Hero 3D Helical Ribbon and the 3D GLSL Wavefield!
 */
import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';

const BAND_STRINGS = [
  'PASSIVE TOKEN  //  ZERO PUZZLES  //  ',
  'SUB-5MS ONNX   //  0 TYPED CHARS //  ',
  'BotGuard v1    //  X-Human-Token //  ',
  'WCAG AA HOLD   //  13 INTEGRITY  //  ',
  'RING BUFFER    //  HMAC-SHA256   //  ',
] as const;

export function OverviewTypeSphereCanvas({ isDark }: { isDark: boolean }): ReactNode {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spinRef = useRef({ yaw: 0.4, vel: 0.011, tilt: -0.26, hoverX: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return undefined;

    const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const size = 236;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    const draw = (): void => {
      if (!ctx) return;
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2 + 8;
      const radius = 96;

      // Subtle sphere core silhouette
      const grad = ctx.createRadialGradient(cx - 24, cy - 28, 12, cx, cy, radius);
      if (isDark) {
        grad.addColorStop(0, '#161f28');
        grad.addColorStop(0.72, '#080c10');
        grad.addColorStop(1, '#030507');
      } else {
        grad.addColorStop(0, '#1d2d29');
        grad.addColorStop(0.75, '#0b1614');
        grad.addColorStop(1, '#050a09');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      spinRef.current.yaw += spinRef.current.vel + spinRef.current.hoverX * 0.018;
      const tilt = spinRef.current.tilt;
      const cosTilt = Math.cos(tilt);
      const sinTilt = Math.sin(tilt);

      const glyphs: Array<{
        ch: string;
        sx: number;
        sy: number;
        z: number;
        scale: number;
        band: number;
      }> = [];

      BAND_STRINGS.forEach((str, bandIdx) => {
        const lat = ((bandIdx - 2) / 2.55) * 1.08;
        const ringR = Math.cos(lat) * radius;
        const y0 = Math.sin(lat) * radius;
        const len = str.length;
        const dir = bandIdx % 2 === 0 ? 1 : -0.82;

        for (let i = 0; i < len; i += 1) {
          const ch = str[i] ?? ' ';
          if (ch === ' ') continue;
          const theta = (i / len) * Math.PI * 2 + spinRef.current.yaw * dir;
          const x0 = Math.sin(theta) * ringR;
          const z0 = Math.cos(theta) * ringR;

          // Apply oblique axial tilt matching Swash's diagonal 3D type globe
          const rotZ = -0.34;
          const x1 = x0 * Math.cos(rotZ) - y0 * Math.sin(rotZ);
          const y1 = x0 * Math.sin(rotZ) + y0 * Math.cos(rotZ);

          const y2 = y1 * cosTilt - z0 * sinTilt;
          const z2 = y1 * sinTilt + z0 * cosTilt;

          const normZ = z2 / radius;
          const persp = 1 + normZ * 0.24;
          glyphs.push({
            ch,
            sx: cx + x1 * persp * 0.94,
            sy: cy + y2 * persp * 0.94,
            z: normZ,
            scale: persp,
            band: bandIdx,
          });
        }
      });

      // Painter's algorithm: draw back hemisphere dimmed first, then crisp white/emerald front hemisphere
      glyphs.sort((a, b) => a.z - b.z);

      for (const g of glyphs) {
        if (g.z < -0.58) continue;
        const alpha = g.z < 0 ? Math.max(0.08, (g.z + 0.58) * 0.42) : 0.45 + g.z * 0.55;
        const fontPx = Math.round((g.band === 2 ? 16.5 : 13.5) * g.scale);
        ctx.font = `700 ${fontPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (g.band === 2 && g.z > 0.05) {
          ctx.fillStyle = `rgba(46, 236, 152, ${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(245, 249, 252, ${alpha.toFixed(3)})`;
        }
        ctx.fillText(g.ch, g.sx, g.sy);
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isDark]);

  const onMove = (e: ReactPointerEvent<HTMLCanvasElement>): void => {
    const r = e.currentTarget.getBoundingClientRect();
    if (r.width <= 0) return;
    spinRef.current.hoverX = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  };

  const onLeave = (): void => {
    spinRef.current.hoverX = 0;
  };

  return (
    <div className="sw-type-sphere-wrap" aria-hidden="true">
      <canvas
        ref={canvasRef}
        className="sw-type-sphere-canvas"
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      />
    </div>
  );
}
