/**
 * Stage wrapper for the Landing Page Kinematic Harmonic Prism.
 *
 * Enforces all guardrails:
 *  - `pointer-events: none` and `aria-hidden="true"` so SDK collectors and DOM Tab order
 *    are never affected.
 *  - Lazy-loads React Three Fiber (`KinematicPrismHero`) only when WebGL is available and
 *    `prefers-reduced-motion` is NOT `reduce`.
 *  - Renders a crisp architectural SVG schematic fallback during Suspense load, on headless
 *    browsers (`happy-dom` / CI), on WebGL context errors, and when reduced motion is enabled.
 */
import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from 'react';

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
        viewBox="0 0 320 220"
        width="100%"
        height="100%"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <line
          x1="24"
          y1="110"
          x2="296"
          y2="110"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeDasharray="3 3"
        />
        <line
          x1="160"
          y1="20"
          x2="160"
          y2="200"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeDasharray="3 3"
        />
        <ellipse
          cx="160"
          cy="110"
          rx="102"
          ry="64"
          transform="rotate(-14 160 110)"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <ellipse
          cx="160"
          cy="110"
          rx="76"
          ry="48"
          transform="rotate(24 160 110)"
          stroke="var(--cta-bg)"
          strokeWidth="2"
        />
        <ellipse
          cx="160"
          cy="110"
          rx="52"
          ry="74"
          transform="rotate(-8 160 110)"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.25"
        />
        <polygon
          points="160,76 190,110 160,144 130,110"
          stroke="var(--cta-bg)"
          strokeWidth="1.75"
          fill="var(--accent-tint-bg)"
          fillOpacity="0.55"
        />
        <line x1="130" y1="110" x2="190" y2="110" stroke="var(--cta-bg)" strokeOpacity="0.6" />
        <line x1="160" y1="76" x2="160" y2="144" stroke="var(--cta-bg)" strokeOpacity="0.6" />
      </svg>
    </div>
  );
}

export interface KinematicPrismStageProps {
  isDark?: boolean;
}

export function KinematicPrismStage({ isDark = false }: KinematicPrismStageProps = {}): ReactNode {
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());

    const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotionChange = (): void => {
      setWebglReady(detectWebGLSupport());
    };
    mql?.addEventListener?.('change', onMotionChange);

    return () => {
      mql?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  const fallback = <StaticPrismBlueprint />;

  return (
    <div className="portal-prism-stage" aria-hidden="true">
      {webglReady ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <LazyKinematicPrismHero isDark={isDark} />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        fallback
      )}
      <div className="portal-prism-caption">
        <span>Kinematic cadence instrument</span>
        <span>zero raw trace storage</span>
      </div>
    </div>
  );
}
