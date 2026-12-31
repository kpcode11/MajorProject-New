/**
 * Scroll-Expanding Studio Workspace Hero Stage (`OverviewDotSphereStage.tsx`).
 *
 * Inspired by the reference Typewave scroll-expanding studio canvas (`00:04`–`00:06`):
 *  - Peeks up beneath the centered hero typography as a bold saturated Emerald-Jade stage
 *    with a luminous circular halo, then expands smoothly to full container width on scroll.
 *  - Frames a dark 3-pane BotGuard Studio Workspace (left Modality Tree, center floating
 *    3,800-point 3D GLSL Dot-Matrix Globe + live 60fps pointer-velocity oscilloscope, right
 *    Feature Scale Inspector, and bottom dock toolbar).
 *  - Zero focusable elements (`aria-hidden="true"`), keeping Tab #8 locked to `goto-login`.
 */
import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';

const LazyOverviewDotSphere3D = lazy(() => import('./OverviewDotSphere3D.js'));

function canRenderWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

class DotSphereErrorBoundary extends Component<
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

function StaticGlobeBlueprint(): ReactNode {
  return (
    <div className="enlighten-globe-fallback" aria-hidden="true">
      <svg viewBox="0 0 420 250" width="100%" height="100%" fill="none">
        <circle
          cx="210"
          cy="152"
          r="118"
          stroke="var(--signal-jade)"
          strokeOpacity="0.45"
          strokeWidth="1.4"
          strokeDasharray="3 5"
        />
        <ellipse
          cx="210"
          cy="152"
          rx="84"
          ry="118"
          stroke="var(--signal-jade)"
          strokeOpacity="0.3"
          strokeWidth="1.2"
          strokeDasharray="2 5"
        />
        <ellipse
          cx="210"
          cy="128"
          rx="112"
          ry="24"
          stroke="var(--signal-jade)"
          strokeOpacity="0.34"
          strokeWidth="1.2"
          strokeDasharray="3 4"
        />
      </svg>
    </div>
  );
}

const LEFT_CHANNELS = [
  { label: 'Pointer Spline', active: true },
  { label: 'Velocity & Jerk', active: false },
  { label: 'Key-Class Timing', active: false },
  { label: 'Integrity R01-R13', active: false },
  { label: 'Nonce Binding', active: false },
  { label: 'Step-Up Hold', active: false },
] as const;

const RIGHT_SCALES = [
  {
    group: 'mouse // lightgbm',
    rows: ['120 // kinematics', '3.1 ms // median', '10s // ring cap'],
  },
  { group: 'keyboard // logreg', rows: ['31 // intervals', '0 // chars read', 'flight & dwell'] },
  { group: 'policy // bands', rows: ['low // allow', 'med // 0.9s hold', 'high // deny'] },
] as const;

export interface OverviewDotSphereStageProps {
  isDark: boolean;
  scrollProgressRef: { current: number };
}

export function OverviewDotSphereStage({
  isDark,
  scrollProgressRef,
}: OverviewDotSphereStageProps): ReactNode {
  const [webglReady, setWebglReady] = useState(false);
  const wavePathRef = useRef<SVGPathElement>(null);
  const velocityReadoutRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ok = canRenderWebGL();
    setWebglReady(ok);
    if (!ok) return undefined;

    let rafId = 0;
    const samples = new Array<number>(34).fill(0);
    let lastX = 0;
    let lastY = 0;
    let lastT = performance.now();
    let latestSpeed = 0;

    const onMove = (e: PointerEvent): void => {
      const now = performance.now();
      const dt = Math.max(8, now - lastT);
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      latestSpeed = Math.min(2400, (dist / dt) * 1000);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
    };

    const tick = (now: number): void => {
      latestSpeed *= 0.88;
      samples.shift();
      const idleBreath = (Math.sin(now * 0.0042) + 1) * 0.07;
      samples.push(Math.min(1, latestSpeed / 1500 + idleBreath));

      if (wavePathRef.current) {
        const w = 220;
        const h = 26;
        const step = w / (samples.length - 1);
        let d = '';
        for (let i = 0; i < samples.length; i += 1) {
          const x = (i * step).toFixed(1);
          const y = (h - 3 - (samples[i] ?? 0) * (h - 6)).toFixed(1);
          d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
        }
        wavePathRef.current.setAttribute('d', d);
      }

      if (velocityReadoutRef.current) {
        velocityReadoutRef.current.textContent =
          latestSpeed > 22 ? `${Math.round(latestSpeed)} px/s` : '< 5.0 ms';
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const fallback = <StaticGlobeBlueprint />;

  return (
    <div className="tw-hero-stage-shell" aria-hidden="true">
      {/* Left Studio Sidebar */}
      <aside className="tw-studio-rail tw-studio-rail-left">
        <div className="tw-rail-head">
          <span>Telemetry</span>
          <span>v1</span>
        </div>
        <div className="tw-rail-list">
          {LEFT_CHANNELS.map((ch) => (
            <div key={ch.label} className="tw-rail-item" data-active={ch.active ? 'true' : 'false'}>
              {ch.label}
            </div>
          ))}
        </div>
        <div className="tw-rail-foot">PII: 0 CHARS</div>
      </aside>

      {/* Vibrant Color-Blocked Canvas + Circular Halo + Floating Dark 3D Modal */}
      <div className="tw-studio-canvas">
        <div className="tw-studio-halo" />

        <div className="tw-studio-modal">
          <div className="tw-modal-topbar">
            <span className="tw-modal-brand">BotGuard // Passive Engine</span>
            <div className="tw-modal-tabs">
              <span className="is-active">Kinematics</span>
              <span>Rules</span>
              <span>Token</span>
            </div>
            <span className="tw-modal-latency" ref={velocityReadoutRef}>
              &lt; 5.0 ms
            </span>
          </div>

          <div className="tw-modal-globe-wrap">
            {webglReady ? (
              <DotSphereErrorBoundary fallback={fallback}>
                <Suspense fallback={fallback}>
                  <LazyOverviewDotSphere3D isDark={isDark} scrollProgressRef={scrollProgressRef} />
                </Suspense>
              </DotSphereErrorBoundary>
            ) : (
              fallback
            )}
          </div>

          <div className="tw-modal-osc-bar">
            <span>LIVE POINTER VELOCITY WAVE</span>
            <svg className="tw-modal-spark" viewBox="0 0 220 26" fill="none">
              <path
                ref={wavePathRef}
                d="M 0 20 L 220 20"
                stroke="var(--signal-jade)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span>X-Human-Token // READY</span>
          </div>
        </div>

        {/* Floating Studio Dock Pill at Bottom Center */}
        <div className="tw-studio-dock">
          <span className="is-active">120f Mouse</span>
          <span>31f Key</span>
          <span>13 Rules</span>
          <span>HMAC-SHA256</span>
        </div>
      </div>

      {/* Right Studio Inspector Sidebar */}
      <aside className="tw-studio-rail tw-studio-rail-right">
        <div className="tw-rail-head">
          <span>Inspector</span>
          <span>live</span>
        </div>
        {RIGHT_SCALES.map((grp) => (
          <div key={grp.group} className="tw-inspector-group">
            <div className="tw-inspector-title">{grp.group}</div>
            {grp.rows.map((r) => (
              <div key={r} className="tw-inspector-row">
                <span>Bg</span>
                <span>{r}</span>
              </div>
            ))}
          </div>
        ))}
      </aside>
    </div>
  );
}
