/**
 * Interactive 3D Shader Manifold Stage (`ThreatManifoldStage.tsx`).
 *
 * Wraps the lazy-loaded Three.js / GLSL `ThreatManifold3D` scene with:
 *  - Pointer-capture 1:1 drag-to-orbit gesture physics (with double-click / button reset)
 *  - Scroll-linked camera pitch sync
 *  - WebGL error boundary + crisp static isometric SVG manifold fallback for `happy-dom`
 *    tests, headless environments, or `prefers-reduced-motion: reduce`.
 */
import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import type { ThreatManifoldBin } from './ThreatManifold3D.js';

const LazyThreatManifold3D = lazy(() => import('./ThreatManifold3D.js'));

function detectWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

class ManifoldErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function StaticManifoldSvg({
  allowCutoff,
  denyCutoff,
}: {
  allowCutoff: number;
  denyCutoff: number;
}): ReactNode {
  const allowX = 60 + allowCutoff * 440;
  const denyX = 60 + denyCutoff * 440;
  return (
    <div className="bench-manifold-fallback" aria-hidden="true">
      <svg viewBox="0 0 560 220" width="100%" height="100%" fill="none">
        <polygon
          points="44,176 516,176 476,136 84,136"
          stroke="var(--border-strong)"
          strokeOpacity="0.45"
          fill="var(--bg-surface)"
          fillOpacity="0.5"
        />
        <line
          x1={allowX}
          y1="32"
          x2={allowX}
          y2="176"
          stroke="var(--status-allow-chart)"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <line
          x1={denyX}
          y1="32"
          x2={denyX}
          y2="176"
          stroke="var(--status-deny-chart)"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <circle cx="118" cy="108" r="4" fill="var(--status-allow-chart)" />
        <circle cx="146" cy="96" r="3.5" fill="var(--status-allow-chart)" />
        <circle cx="268" cy="112" r="3.5" fill="var(--status-challenge-chart)" />
        <circle cx="312" cy="92" r="4" fill="var(--status-challenge-chart)" />
        <circle cx="446" cy="86" r="4.5" fill="var(--status-deny-chart)" />
        <circle cx="472" cy="104" r="3.5" fill="var(--status-deny-chart)" />
      </svg>
    </div>
  );
}

export interface ThreatManifoldStageProps {
  allowCutoff: number;
  denyCutoff: number;
  selectedScore: number | null;
  selectedId: string | null;
  bins: ReadonlyArray<ThreatManifoldBin>;
  totalScored: number;
}

export function ThreatManifoldStage({
  allowCutoff,
  denyCutoff,
  selectedScore,
  selectedId,
  bins,
  totalScored,
}: ThreatManifoldStageProps): ReactNode {
  const [webglReady, setWebglReady] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const orbitRef = useRef({ yaw: -0.34, pitch: 0.24, scrollProgress: 0 });
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    baseYaw: number;
    basePitch: number;
  } | null>(null);

  useEffect(() => {
    const ok = detectWebGL();
    setWebglReady(ok);
    setIsDark(document.documentElement.dataset.theme === 'dark');

    if (!ok) return undefined;

    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.dataset.theme === 'dark');
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const onScroll = (): void => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      orbitRef.current.scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      obs.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (!webglReady) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseYaw: orbitRef.current.yaw,
      basePitch: orbitRef.current.pitch,
    };
    setIsDragging(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const st = dragStateRef.current;
    if (!st || !st.active || st.pointerId !== e.pointerId) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    orbitRef.current.yaw = st.baseYaw + dx * 0.0065;
    orbitRef.current.pitch = Math.max(-0.55, Math.min(0.75, st.basePitch + dy * 0.005));
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (dragStateRef.current?.pointerId === e.pointerId) {
      dragStateRef.current = null;
      setIsDragging(false);
    }
  };

  const resetCamera = (): void => {
    orbitRef.current.yaw = -0.34;
    orbitRef.current.pitch = 0.24;
  };

  const fallback = <StaticManifoldSvg allowCutoff={allowCutoff} denyCutoff={denyCutoff} />;

  return (
    <section
      aria-labelledby="view-manifold-heading"
      data-scroll-deck="manifold"
      className="bench-panel bench-spotlight-surface"
    >
      <div className="bench-section-head">
        <div>
          <h3 id="view-manifold-heading" className="bench-section-title">
            3D Behavioural Fusion Manifold &amp; GLSL Decision Hyperplanes
          </h3>
          <p className="bench-section-caption">
            Move cursor across the chamber to perturb the GPU particle field; drag to orbit the 3D
            risk axes (<code>mouse</code>, <code>keyboard</code>, <code>13-rule</code>). Translucent
            shader planes track active policy cutoffs live.
          </p>
        </div>

        <div className="bench-controls-inline">
          <span className="bench-pill" data-tone="allow">
            allow &lt; {allowCutoff.toFixed(2)}
          </span>
          <span className="bench-pill" data-tone="deny">
            deny &gt;= {denyCutoff.toFixed(2)}
          </span>
          <button type="button" onClick={resetCamera} className="bench-btn-secondary">
            Reset Orbit
          </button>
        </div>
      </div>

      <div
        className="bench-manifold-viewport"
        data-dragging={isDragging}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {webglReady ? (
          <ManifoldErrorBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <LazyThreatManifold3D
                isDark={isDark}
                allowCutoff={allowCutoff}
                denyCutoff={denyCutoff}
                selectedScore={selectedScore}
                bins={bins}
                orbitRef={orbitRef}
              />
            </Suspense>
          </ManifoldErrorBoundary>
        ) : (
          fallback
        )}

        <div className="bench-manifold-hud" aria-hidden="true">
          <span>GLSL ES 3.00 // 1,080 KINEMATIC VECTORS ({totalScored} LIVE SCORED)</span>
          <span>
            {selectedId && selectedScore !== null
              ? `BEACON: ${selectedId.slice(0, 8)} (score ${selectedScore.toFixed(3)})`
              : 'DRAG TO ORBIT // HOVER TO PROBE FIELD'}
          </span>
        </div>
      </div>
    </section>
  );
}
