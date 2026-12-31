/**
 * Stage wrapper for the Overview 3D GLSL Kinematic Wavefield (`OverviewWaveShaderStage.tsx`).
 *
 * Provides:
 *  - Band-state switcher (`low` -> frictionless allow, `medium` -> step-up hold, `high` -> bot block)
 *    without exposing any raw numerical risk scores on the resident portal.
 *  - Pointer-capture 1:1 drag-to-tilt gesture physics + live cursor ripple waves.
 *  - Lazy loading + WebGL error boundary + architectural SVG contour fallback for `happy-dom`
 *    tests and `prefers-reduced-motion: reduce`.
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
import type { WaveBandMode } from './OverviewWaveShader3D.js';

const LazyOverviewWaveShader3D = lazy(() => import('./OverviewWaveShader3D.js'));

function canRenderWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

class WaveShaderErrorBoundary extends Component<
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

function StaticWaveContourFallback({ bandMode }: { bandMode: WaveBandMode }): ReactNode {
  const stroke =
    bandMode === 'high'
      ? 'var(--status-deny-chart)'
      : bandMode === 'medium'
        ? 'var(--status-challenge-chart)'
        : 'var(--signal-jade)';

  return (
    <div className="overview-shader-fallback" aria-hidden="true">
      <svg viewBox="0 0 640 220" width="100%" height="100%" fill="none">
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const y = 52 + idx * 26;
          return (
            <path
              key={idx}
              d={`M 32 ${y} Q 180 ${y - 24 + idx * 4}, 320 ${y} T 608 ${y}`}
              stroke={stroke}
              strokeOpacity={0.28 + idx * 0.1}
              strokeWidth="1.4"
            />
          );
        })}
        <polygon
          points="320,66 346,98 320,130 294,98"
          stroke={stroke}
          strokeWidth="1.8"
          fill="var(--signal-tint-bg)"
          fillOpacity="0.55"
        />
      </svg>
    </div>
  );
}

const BAND_MODES: ReadonlyArray<{
  id: WaveBandMode;
  label: string;
  decision: string;
  summary: string;
}> = [
  {
    id: 'low',
    label: 'Band: low (organic)',
    decision: 'decision: allow',
    summary:
      'Smooth multi-submovement trajectories and natural flight/dwell cadence maintain calm harmonic equilibrium and issue an immediate X-Human-Token.',
  },
  {
    id: 'medium',
    label: 'Band: medium (ambiguous)',
    decision: 'decision: challenge',
    summary:
      'Keyboard-only navigation or unusually sparse telemetry elevates surface cadence and invokes the 0.9s tactile press-and-hold or single-key check.',
  },
  {
    id: 'high',
    label: 'Band: high (automated)',
    decision: 'decision: deny',
    summary:
      'WebDriver automation flags, untrusted synthetic DOM events, or rigid machine-timed intervals trigger high-frequency turbulence and block token issuance.',
  },
];

export function OverviewWaveShaderStage({
  isDark,
  embedded = false,
}: {
  isDark: boolean;
  embedded?: boolean;
}): ReactNode {
  const [webglReady, setWebglReady] = useState(false);
  const [bandMode, setBandMode] = useState<WaveBandMode>('low');
  const [dragging, setDragging] = useState(false);

  const tiltRef = useRef({ yaw: 0.18, pitch: 0, scrollProgress: 0 });
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    baseYaw: number;
    basePitch: number;
  } | null>(null);

  useEffect(() => {
    const ok = canRenderWebGL();
    setWebglReady(ok);
    if (!ok) return undefined;

    const onScroll = (): void => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      tiltRef.current.scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (!webglReady) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseYaw: tiltRef.current.yaw,
      basePitch: tiltRef.current.pitch,
    };
    setDragging(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const st = dragRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    tiltRef.current.yaw = st.baseYaw + (e.clientX - st.startX) * 0.0055;
    tiltRef.current.pitch = Math.max(
      -0.32,
      Math.min(0.42, st.basePitch + (e.clientY - st.startY) * 0.0045),
    );
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null;
      setDragging(false);
    }
  };

  const activeInfo = BAND_MODES.find((m) => m.id === bandMode) ?? BAND_MODES[0];
  const fallback = <StaticWaveContourFallback bandMode={bandMode} />;

  const innerContent = (
    <>
      <div className="enlighten-shader-controls">
        <div className="bench-segmented" role="group" aria-label="Simulated verification band">
          {BAND_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={bandMode === m.id}
              onClick={() => setBandMode(m.id)}
              className="bench-seg-btn"
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="overview-shader-viewport"
        data-dragging={dragging}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {webglReady ? (
          <WaveShaderErrorBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <LazyOverviewWaveShader3D isDark={isDark} bandMode={bandMode} tiltRef={tiltRef} />
            </Suspense>
          </WaveShaderErrorBoundary>
        ) : (
          fallback
        )}

        <div className="overview-shader-hud" aria-hidden="true">
          <span>GLSL ES 3.00 // 5,184 VERTEX RIPPLE MESH</span>
          <span>{activeInfo?.decision.toUpperCase()}</span>
        </div>
      </div>

      <p className="overview-deck-note">{activeInfo?.summary}</p>
    </>
  );

  if (embedded) {
    return <div className="enlighten-embedded-shader">{innerContent}</div>;
  }

  return (
    <section
      aria-labelledby="overview-shader-heading"
      data-overview-deck="shader"
      className="overview-deck bench-spotlight-surface"
    >
      <div className="portal-section-bar">
        <div>
          <h3 id="overview-shader-heading" className="portal-section-title">
            Real-time 3D kinematic field &amp; decision topography
          </h3>
          <p className="portal-section-subtitle">
            Sweep your cursor across the GLSL shader mesh to propagate concentric kinematic ripples,
            drag to tilt the 3D terrain, or switch risk bands below.
          </p>
        </div>
      </div>
      {innerContent}
    </section>
  );
}
