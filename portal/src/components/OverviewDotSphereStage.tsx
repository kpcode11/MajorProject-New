/**
 * Hero Dot-Matrix Sphere Stage + Drifting Packet Bars + Live Telemetry HUDs
 * (`OverviewDotSphereStage.tsx`).
 *
 * Recreates the dramatic centered globe + drifting horizontal data-packet bars +
 * floating dark telemetry callouts from the reference landing video, tailored 100%
 * to BotGuard's sub-5 ms zero-PII passive behavioural verification engine.
 *
 * Accessibility & Test Safety:
 *  - Contains ZERO focusable controls (`<button>`, `<a>`, `[tabindex="0"]`), preserving
 *    the strict keyboard E2E invariant where Tab #8 lands directly on `[data-testid="goto-login"]`.
 *  - Gracefully falls back to a crisp architectural dot-matrix SVG blueprint in headless
 *    unit tests (`happy-dom`) and under `prefers-reduced-motion: reduce`.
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
      <svg viewBox="0 0 520 340" width="100%" height="100%" fill="none">
        <circle
          cx="260"
          cy="230"
          r="176"
          stroke="var(--signal-jade)"
          strokeOpacity="0.38"
          strokeWidth="1.4"
          strokeDasharray="3 5"
        />
        <ellipse
          cx="260"
          cy="230"
          rx="128"
          ry="176"
          stroke="var(--signal-jade)"
          strokeOpacity="0.28"
          strokeWidth="1.2"
          strokeDasharray="2 5"
        />
        <ellipse
          cx="260"
          cy="230"
          rx="64"
          ry="176"
          stroke="var(--signal-jade)"
          strokeOpacity="0.22"
          strokeWidth="1.1"
          strokeDasharray="2 5"
        />
        <ellipse
          cx="260"
          cy="176"
          rx="166"
          ry="34"
          stroke="var(--signal-jade)"
          strokeOpacity="0.3"
          strokeWidth="1.2"
          strokeDasharray="3 4"
        />
      </svg>
    </div>
  );
}

const LEFT_PACKETS: ReadonlyArray<{ top: string; left: string; width: string; bright?: boolean }> =
  [
    { top: '16%', left: '2%', width: '28px' },
    { top: '24%', left: '5%', width: '34px', bright: true },
    { top: '33%', left: '1%', width: '24px' },
    { top: '41%', left: '9%', width: '42px', bright: true },
    { top: '47%', left: '4%', width: '58px', bright: true },
    { top: '53%', left: '12%', width: '46px' },
    { top: '61%', left: '6%', width: '30px', bright: true },
    { top: '70%', left: '3%', width: '26px' },
    { top: '78%', left: '10%', width: '36px' },
  ];

const RIGHT_PACKETS: ReadonlyArray<{
  top: string;
  right: string;
  width: string;
  bright?: boolean;
}> = [
  { top: '14%', right: '3%', width: '30px' },
  { top: '23%', right: '7%', width: '38px', bright: true },
  { top: '32%', right: '2%', width: '26px' },
  { top: '42%', right: '10%', width: '44px', bright: true },
  { top: '48%', right: '4%', width: '62px', bright: true },
  { top: '54%', right: '13%', width: '40px' },
  { top: '63%', right: '6%', width: '32px', bright: true },
  { top: '72%', right: '2%', width: '28px' },
  { top: '80%', right: '9%', width: '34px' },
];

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
  const velocityReadoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ok = canRenderWebGL();
    setWebglReady(ok);
    if (!ok) return undefined;

    let rafId = 0;
    const samples = new Array<number>(28).fill(0);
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
        const w = 156;
        const h = 24;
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
    <div className="enlighten-globe-stage" aria-hidden="true">
      {/* Left & Right Drifting Data-Packet Pixel Clusters */}
      <div className="enlighten-packets enlighten-packets-left">
        {LEFT_PACKETS.map((pkt, idx) => (
          <span
            key={idx}
            className="enlighten-packet-bar"
            data-bright={pkt.bright ? 'true' : 'false'}
            style={{ top: pkt.top, left: pkt.left, width: pkt.width }}
          />
        ))}
      </div>

      <div className="enlighten-packets enlighten-packets-right">
        {RIGHT_PACKETS.map((pkt, idx) => (
          <span
            key={idx}
            className="enlighten-packet-bar"
            data-bright={pkt.bright ? 'true' : 'false'}
            style={{ top: pkt.top, right: pkt.right, width: pkt.width }}
          />
        ))}
      </div>

      {/* Central Rising 3D GLSL Dot-Matrix Verification Globe */}
      <div className="enlighten-globe-canvas-wrap">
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

      {/* Floating Telemetry Callout HUD 1: Top-Left Latency & Live Velocity Sparkline */}
      <div className="enlighten-hud enlighten-hud-top-left" data-hero-hud="1">
        <div className="enlighten-hud-kicker">ONNX + 13-RULE SCORING</div>
        <div className="enlighten-hud-big" ref={velocityReadoutRef}>
          &lt; 5.0 ms
        </div>
        <svg className="enlighten-hud-spark" viewBox="0 0 156 24" fill="none">
          <path
            ref={wavePathRef}
            d="M 0 19 L 156 19"
            stroke="var(--signal-jade)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <div className="enlighten-hud-sub">TARGET: /PORTAL-API/*</div>
      </div>

      {/* Floating Telemetry Callout HUD 2: Bottom-Left Signals by Modality Meter */}
      <div className="enlighten-hud enlighten-hud-bottom-left" data-hero-hud="2">
        <div className="enlighten-hud-card-title">Signals by Modality</div>
        <div className="enlighten-hud-bars">
          <div className="enlighten-hud-bar-row">
            <span>POINTER</span>
            <div className="enlighten-hud-bar-track">
              <div className="enlighten-hud-bar-fill is-active" style={{ width: '88%' }} />
            </div>
          </div>
          <div className="enlighten-hud-bar-row">
            <span>KEY TIMING</span>
            <div className="enlighten-hud-bar-track">
              <div className="enlighten-hud-bar-fill" style={{ width: '72%' }} />
            </div>
          </div>
          <div className="enlighten-hud-bar-row">
            <span>13 RULES</span>
            <div className="enlighten-hud-bar-track">
              <div className="enlighten-hud-bar-fill" style={{ width: '64%' }} />
            </div>
          </div>
          <div className="enlighten-hud-bar-row">
            <span>HMAC NONCE</span>
            <div className="enlighten-hud-bar-track">
              <div className="enlighten-hud-bar-fill" style={{ width: '94%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Telemetry Callout HUD 3: Right Zero-PII Verification Channels */}
      <div className="enlighten-hud enlighten-hud-bottom-right" data-hero-hud="3">
        <div className="enlighten-hud-kicker">VERIFY WITH</div>
        <div className="enlighten-hud-list">
          <div className="enlighten-hud-list-item is-highlight">
            <strong>Pointer Kinematics</strong>
            <span>120 CURVATURE &amp; JERK FEATURES</span>
          </div>
          <div className="enlighten-hud-list-item">
            <strong>Key-Class Timing</strong>
            <span>31 FLIGHT/DWELL // 0 CHARS</span>
          </div>
          <div className="enlighten-hud-list-item">
            <strong>Tactile Step-Up</strong>
            <span>0.9S HOLD OR SINGLE KEY</span>
          </div>
        </div>
      </div>
    </div>
  );
}
