/**
 * Monumental Cursor-Reactive Emerald ASCII / Halftone Wordmark (`OverviewAsciiMonument.tsx`).
 *
 * Inspired directly by the full-width glowing emerald ASCII dither wordmark (`00:16.6`–`00:19.0`
 * in `Antigravity3.mp4`), rendering `"BotGuard"` across an interactive character grid (`@`, `#`,
 * `%`, `*`, `+`, `=`, `-`, `:`, `.`) on `<canvas>`:
 *  - Rasterizes crisp bold `"BotGuard"` vector typography onto an offscreen luminance buffer.
 *  - Maps background wave field + glyph interior + glyph bevel rim to multi-tone Signal Jade
 *    ASCII characters.
 *  - Moving your cursor across the canvas propagates a live radial dither ripple that shifts
 *    ASCII character density and emerald brightness at 60fps with zero React re-renders.
 */
import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';

const BG_CHARS = '.:-+*#%@';
const GLYPH_CHARS = '+*#%@';

export function OverviewAsciiMonument({ isDark }: { isDark: boolean }): ReactNode {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean; pulse: number }>({
    x: -999,
    y: -999,
    active: false,
    pulse: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    // Skip animation loop in headless unit tests lacking 2D/WebGL context
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return undefined;

    const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    let cols = 108;
    let rows = 26;
    let cellW = 10;
    let cellH = 14;
    let mask = new Float32Array(cols * rows);
    let edgeMask = new Float32Array(cols * rows);

    const rebuildMask = (): void => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(320, Math.floor(rect.width || 1120));
      const height = Math.max(210, Math.min(320, Math.floor(width * 0.25)));
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);

      cellW = width < 640 ? 7.5 : 9.4;
      cellH = width < 640 ? 11.5 : 13.5;
      cols = Math.max(44, Math.floor(width / cellW));
      rows = Math.max(16, Math.floor(height / cellH));

      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const octx = off.getContext('2d');
      mask = new Float32Array(cols * rows);
      edgeMask = new Float32Array(cols * rows);
      if (!octx) return;

      octx.clearRect(0, 0, cols, rows);
      octx.fillStyle = '#ffffff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      const fontSize = Math.floor(Math.min(rows * 0.78, cols * 0.195));
      octx.font = `900 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      octx.fillText('BotGuard', cols * 0.5, rows * 0.53);

      const img = octx.getImageData(0, 0, cols, rows).data;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const alpha = (img[(r * cols + c) * 4 + 3] ?? 0) / 255;
          mask[r * cols + c] = alpha;
        }
      }

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const cur = mask[r * cols + c] ?? 0;
          if (cur <= 0.15) continue;
          const up = r > 0 ? (mask[(r - 1) * cols + c] ?? 0) : 0;
          const dn = r < rows - 1 ? (mask[(r + 1) * cols + c] ?? 0) : 0;
          const lf = c > 0 ? (mask[r * cols + (c - 1)] ?? 0) : 0;
          const rt = c < cols - 1 ? (mask[r * cols + (c + 1)] ?? 0) : 0;
          const minNeighbor = Math.min(up, dn, lf, rt);
          edgeMask[r * cols + c] = cur - minNeighbor > 0.35 ? 1 : 0;
        }
      }
    };

    rebuildMask();

    let rafId = 0;
    const renderFrame = (nowMs: number): void => {
      if (!ctx) return;
      const t = nowMs * 0.0014;
      const width = cols * cellW;
      const height = rows * cellH;

      ctx.clearRect(0, 0, width + 40, height + 40);
      ctx.font = `700 ${Math.round(cellH * 0.82)}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'top';

      const pt = pointerRef.current;
      const pCol = pt.x / cellW;
      const pRow = pt.y / cellH;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const idx = r * cols + c;
          const inside = (mask[idx] ?? 0) > 0.32;
          const isEdge = (edgeMask[idx] ?? 0) > 0.5;

          const wave =
            Math.sin(c * 0.14 + t * 1.4) * 0.5 +
            Math.cos(r * 0.28 - t * 1.1) * 0.5 +
            Math.sin((c + r) * 0.11 + t * 0.8) * 0.35;

          let cursorBoost = 0;
          if (pt.active) {
            const dx = c - pCol;
            const dy = (r - pRow) * 1.45;
            const d = Math.hypot(dx, dy);
            cursorBoost = Math.exp(-d * 0.18) * (0.85 + 0.35 * Math.sin(d * 0.9 - nowMs * 0.012));
          }

          if (inside) {
            const level = Math.min(
              1,
              Math.max(0, 0.62 + wave * 0.22 + cursorBoost * 0.5 + (isEdge ? -0.18 : 0.14)),
            );
            const charIdx = Math.min(
              GLYPH_CHARS.length - 1,
              Math.max(0, Math.floor(level * GLYPH_CHARS.length)),
            );
            const ch = GLYPH_CHARS[charIdx] ?? '@';

            if (isDark) {
              if (cursorBoost > 0.28) {
                ctx.fillStyle = '#b9ffe0';
              } else if (isEdge) {
                ctx.fillStyle = '#18a86b';
              } else {
                ctx.fillStyle = level > 0.72 ? '#29ec92' : '#1ed17f';
              }
            } else if (cursorBoost > 0.28) {
              ctx.fillStyle = '#063d2c';
            } else {
              ctx.fillStyle = isEdge ? '#15845e' : '#0a5440';
            }

            ctx.fillText(ch, c * cellW, r * cellH);
          } else {
            const bgField = Math.min(1, Math.max(0, (wave + 1.35) / 2.7 + cursorBoost * 0.55));
            const charIdx = Math.min(
              BG_CHARS.length - 1,
              Math.max(0, Math.floor(bgField * (BG_CHARS.length - 2))),
            );
            const ch = BG_CHARS[charIdx] ?? '.';

            if (isDark) {
              ctx.fillStyle =
                cursorBoost > 0.2
                  ? 'rgba(46, 232, 150, 0.62)'
                  : bgField > 0.56
                    ? 'rgba(28, 156, 102, 0.34)'
                    : 'rgba(24, 118, 80, 0.18)';
            } else {
              ctx.fillStyle =
                cursorBoost > 0.2
                  ? 'rgba(10, 84, 64, 0.58)'
                  : bgField > 0.56
                    ? 'rgba(10, 84, 64, 0.26)'
                    : 'rgba(10, 84, 64, 0.13)';
            }

            ctx.fillText(ch, c * cellW, r * cellH);
          }
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(performance.now());
    window.addEventListener('resize', rebuildMask);
    return () => {
      window.removeEventListener('resize', rebuildMask);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isDark]);

  const handleMove = (e: ReactPointerEvent<HTMLCanvasElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = e.clientX - rect.left;
    pointerRef.current.y = e.clientY - rect.top;
    pointerRef.current.active = true;
  };

  const handleLeave = (): void => {
    pointerRef.current.active = false;
  };

  return (
    <div className="sw-ascii-monument" aria-hidden="true">
      <div className="sw-ascii-meta">
        <span>SIH1672 // BotGuard Passive Verification</span>
        <span>Zero-puzzle kinematics in the browser</span>
      </div>
      <canvas
        ref={canvasRef}
        className="sw-ascii-canvas"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      />
    </div>
  );
}
