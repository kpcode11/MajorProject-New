/**
 * Swash-Inspired 3D Helical Poster Ribbon Hero Stage (`OverviewHelixHeroStage.tsx`).
 *
 * Combines:
 *  - The orbiting 3D helical cylinder of kinetic & photographic studio posters behind the hero.
 *  - Centered bold geometric sans + glowing Signal Jade vector selection bounding box with 4
 *    corner square resize handles around the italic/scanline kinetic word `"flows"`.
 *  - Zero focusable elements (`aria-hidden` decorative pills) so keyboard Tab #8 lands directly
 *    on `[data-testid="goto-login"]` in the Protected Resident Workflows cards right below.
 */
import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from 'react';

const LazyOverviewHelixCarousel3D = lazy(() => import('./OverviewHelixCarousel3D.js'));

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

class HelixErrorBoundary extends Component<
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

function StaticHelixFallback(): ReactNode {
  return (
    <div className="sw-helix-fallback" aria-hidden="true">
      <svg viewBox="0 0 860 440" width="100%" height="100%" fill="none">
        <ellipse
          cx="430"
          cy="220"
          rx="290"
          ry="148"
          stroke="var(--signal-jade)"
          strokeOpacity="0.26"
          strokeWidth="1.4"
          strokeDasharray="4 6"
        />
        <ellipse
          cx="430"
          cy="220"
          rx="220"
          ry="108"
          stroke="var(--signal-jade)"
          strokeOpacity="0.18"
          strokeWidth="1.2"
          strokeDasharray="3 5"
        />
      </svg>
    </div>
  );
}

export function OverviewHelixHeroStage({
  scrollProgressRef,
}: {
  scrollProgressRef: { current: number };
}): ReactNode {
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    setWebglReady(canRenderWebGL());
  }, []);

  const fallback = <StaticHelixFallback />;

  return (
    <section className="sw-hero-theatre" aria-labelledby="portal-welcome-heading">
      {/* 3D Helical Poster Ribbon Backdrop */}
      <div className="sw-helix-canvas-layer" aria-hidden="true">
        {webglReady ? (
          <HelixErrorBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <LazyOverviewHelixCarousel3D scrollProgressRef={scrollProgressRef} />
            </Suspense>
          </HelixErrorBoundary>
        ) : (
          fallback
        )}
      </div>

      {/* Radial Vignette Veil for Crisp Center Typography Contrast */}
      <div className="sw-hero-vignette" aria-hidden="true" />

      {/* Centered Kinetic Bounding-Box Headline */}
      <div className="sw-hero-center">
        <h2 id="portal-welcome-heading" className="sw-hero-title">
          <span className="sw-hero-line-top">Proof that</span>
          <span className="sw-hero-bbox">
            <span className="sw-bbox-handle is-tl" aria-hidden="true" />
            <span className="sw-bbox-handle is-tr" aria-hidden="true" />
            <span className="sw-bbox-handle is-bl" aria-hidden="true" />
            <span className="sw-bbox-handle is-br" aria-hidden="true" />
            <em className="sw-hero-word">flows</em>
          </span>
        </h2>

        <p className="sw-hero-sub">
          Verify real residents in under 5 ms, not five CAPTCHA puzzles.
        </p>

        {/* Visual Status Pill Pair (Non-focusable to preserve Tab #8 = goto-login) */}
        <div className="sw-hero-pills" aria-hidden="true">
          <span className="sw-pill-emerald">Passive BotGuard</span>
          <span className="sw-pill-outline">0 Typed Chars // WCAG AA</span>
        </div>
      </div>
    </section>
  );
}
