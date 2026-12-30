/**
 * Hero Interactive Kinematic Stage (`KinematicPrismStage.tsx`).
 *
 * Combines:
 *  1. Lazy-loaded React Three Fiber 3D Geodesic Gimbal (`KinematicPrismHero`) with
 *     static architectural SVG blueprint fallback on headless / reduced-motion environments.
 *  2. Live 60fps SVG Pointer-Velocity Waveform Oscilloscope updated directly via DOM refs
 *     (zero React re-renders per frame, zero interference with SDK collectors, and
 *     zero raw trace persistence).
 */
import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';

const LazyKinematicPrismHero = lazy(() => import('./KinematicPrismHero.js'));

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface BoundaryState {
  failed: boolean;
}

class WebGLErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  override state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  override render(): ReactNode {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function StaticPrismBlueprint(): ReactNode {
  return (
    <div className="portal-prism-blueprint">
      <svg
        viewBox="0 0 320 200"
        width="100%"
        height="100%"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <line
          x1="20"
          y1="100"
          x2="300"
          y2="100"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeDasharray="3 3"
        />
        <line
          x1="160"
          y1="16"
          x2="160"
          y2="184"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeDasharray="3 3"
        />
        <ellipse
          cx="160"
          cy="100"
          rx="104"
          ry="62"
          transform="rotate(-14 160 100)"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.4"
        />
        <ellipse
          cx="160"
          cy="100"
          rx="78"
          ry="46"
          transform="rotate(24 160 100)"
          stroke="var(--signal-jade)"
          strokeWidth="1.8"
        />
        <ellipse
          cx="160"
          cy="100"
          rx="50"
          ry="72"
          transform="rotate(-8 160 100)"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <polygon
          points="160,68 190,100 160,132 130,100"
          stroke="var(--signal-jade)"
          strokeWidth="1.6"
          fill="var(--signal-tint-bg)"
          fillOpacity="0.65"
        />
        <circle cx="261" cy="75" r="4" fill="var(--signal-jade)" />
        <circle cx="89" cy="68" r="3.5" fill="var(--signal-jade)" />
      </svg>
    </div>
  );
}

const STATIC_WAVE_PATH =
  'M 0 18 Q 20 18 40 16 T 80 14 T 120 17 T 160 11 T 200 16 T 240 15 T 280 18';

export interface KinematicPrismStageProps {
  isDark?: boolean;
}

export function KinematicPrismStage({ isDark = false }: KinematicPrismStageProps = {}): ReactNode {
  const [webglReady, setWebglReady] = useState(false);
  const wavePathRef = useRef<SVGPathElement>(null);
  const speedTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const supported = detectWebGLSupport();
    setWebglReady(supported);

    const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotionChange = (): void => {
      setWebglReady(detectWebGLSupport());
    };
    mql?.addEventListener?.('change', onMotionChange);

    if (!supported) {
      return () => {
        mql?.removeEventListener?.('change', onMotionChange);
      };
    }

    // Live 60fps ephemeral velocity waveform updated strictly via DOM refs (zero React re-renders)
    const samples = new Array<number>(29).fill(0);
    let pendingSpeed = 0;
    let lastX = 0;
    let lastY = 0;
    let lastTs = performance.now();
    let hasPoint = false;
    let rafId = 0;
    let phase = 0;

    const onPointerMove = (e: MouseEvent): void => {
      const now = performance.now();
      const dt = Math.max(8, now - lastTs);
      if (hasPoint) {
        const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        const pxPerSec = Math.min(2400, (dist / dt) * 1000);
        pendingSpeed = Math.max(pendingSpeed, pxPerSec);
      }
      lastX = e.clientX;
      lastY = e.clientY;
      lastTs = now;
      hasPoint = true;
    };

    const onKeyDown = (): void => {
      pendingSpeed = Math.max(pendingSpeed, 950);
    };

    const tick = (): void => {
      phase += 0.08;
      pendingSpeed *= 0.86;
      const idleRipple = Math.sin(phase) * 1.4 + Math.cos(phase * 1.7) * 0.9;
      const norm = Math.min(1, pendingSpeed / 1600);
      samples.shift();
      samples.push(norm * 13 + idleRipple);

      if (wavePathRef.current) {
        let d = `M 0 ${(16 - (samples[0] ?? 0)).toFixed(1)}`;
        for (let i = 1; i < samples.length; i += 1) {
          const x = i * 10;
          const y = Math.max(2.5, Math.min(25.5, 16 - (samples[i] ?? 0)));
          d += ` L ${x} ${y.toFixed(1)}`;
        }
        wavePathRef.current.setAttribute('d', d);
      }

      if (speedTextRef.current) {
        const shownSpeed = Math.round(pendingSpeed);
        speedTextRef.current.textContent =
          shownSpeed > 12 ? `${shownSpeed} px/s active` : 'idle harmonic';
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      mql?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  const fallback = <StaticPrismBlueprint />;

  return (
    <div className="portal-prism-stage" aria-hidden="true">
      <div className="portal-prism-topbar">
        <span>KINEMATIC INSTRUMENT // RING BUFFER 10s</span>
        <span>PII: NONE</span>
      </div>

      <div className="portal-prism-viewport">
        {webglReady ? (
          <WebGLErrorBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <LazyKinematicPrismHero isDark={isDark} />
            </Suspense>
          </WebGLErrorBoundary>
        ) : (
          fallback
        )}
      </div>

      <div className="portal-prism-oscilloscope">
        <div className="portal-osc-metrics">
          <span>Velocity profile (move cursor)</span>
          <span ref={speedTextRef}>idle harmonic</span>
        </div>
        <svg
          className="portal-osc-wave"
          viewBox="0 0 280 28"
          preserveAspectRatio="none"
          fill="none"
        >
          <line
            x1="0"
            y1="16"
            x2="280"
            y2="16"
            stroke="var(--border-hairline)"
            strokeDasharray="2 2"
          />
          <path
            ref={wavePathRef}
            d={STATIC_WAVE_PATH}
            stroke="var(--signal-jade)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
