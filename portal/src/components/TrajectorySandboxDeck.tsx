/**
 * Interactive Hooke's-Law Spring-Spline Trajectory Physics Lab (`TrajectorySandboxDeck.tsx`).
 *
 * Embeds directly inside Sticky Stack Card 1 (or renders standalone) to trace a 60fps
 * spring-damped human cursor spline (`F = -kx - cv`) against 3 synthetic bot path overlays.
 */
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

type BotOverlayId = 'linear' | 'bezier' | 'jitter';

const BOT_ARCHETYPES: ReadonlyArray<{
  id: BotOverlayId;
  label: string;
  tokenPreview: string;
  svgPath: string;
  bandVerdict: string;
  diagnosis: string;
}> = [
  {
    id: 'linear',
    label: 'Tier 1: Linear script',
    tokenPreview: 'bg1.otp_request.7c4f9e2a1b8d3f60e5a97c12d4b8f3e6',
    svgPath: 'M 54 176 L 586 52',
    bandVerdict: 'band: high | decision: deny',
    diagnosis:
      'Zero lateral curvature and constant frame-to-frame dt intervals fail biomechanical variance checks immediately.',
  },
  {
    id: 'bezier',
    label: 'Tier 3: Single Bezier',
    tokenPreview: 'bg1.details_update.9a2e14d7c0b84f19e3a65d82c410b9f4',
    svgPath: 'M 54 176 C 210 38, 410 192, 586 52',
    bandVerdict: 'band: medium | decision: challenge',
    diagnosis:
      'Smooth analytical arc lacks human Fitts-law deceleration submovements near the target endpoint.',
  },
  {
    id: 'jitter',
    label: 'Tier 4: White-noise jitter',
    tokenPreview: 'bg1.centre_search.3f8b61c2e9d047a5b1c83e72f094a6d1',
    svgPath:
      'M 54 176 L 112 152 L 166 160 L 224 128 L 282 134 L 342 102 L 404 108 L 466 76 L 526 80 L 586 52',
    bandVerdict: 'band: high | decision: deny',
    diagnosis:
      'Uncorrelated white-noise offsets produce unnatural third-derivative jerk spikes absent from human motor control.',
  },
];

function buildRibbonPath(pts: ReadonlyArray<{ x: number; y: number }>): string {
  const first = pts[0];
  if (!first) return '';
  if (pts.length < 3) {
    return pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
  }
  let d = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p1 = pts[i] ?? first;
    const p2 = pts[i + 1] ?? p1;
    const p0 = pts[Math.max(0, i - 1)] ?? p1;
    const p3 = pts[Math.min(pts.length - 1, i + 2)] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

const DEFAULT_HUMAN_PATH =
  'M 54 176 C 138 168, 196 112, 278 104 C 362 96, 448 66, 536 56 C 558 53, 574 52, 586 52';

export function TrajectorySandboxDeck({
  embedded = false,
}: {
  embedded?: boolean;
} = {}): ReactNode {
  const [activeBot, setActiveBot] = useState<BotOverlayId>('linear');

  const svgRef = useRef<SVGSVGElement>(null);
  const humanSplineRef = useRef<SVGPathElement>(null);
  const elasticTetherRef = useRef<SVGPathElement>(null);
  const springOrbRef = useRef<SVGCircleElement>(null);
  const curvatureReadoutRef = useRef<HTMLDivElement>(null);
  const speedVarReadoutRef = useRef<HTMLDivElement>(null);
  const submoveReadoutRef = useRef<HTMLDivElement>(null);

  const physicsRef = useRef({
    active: false,
    targetX: 320,
    targetY: 114,
    x: 320,
    y: 114,
    vx: 0,
    vy: 0,
    trail: [] as Array<{ x: number; y: number; v: number }>,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    try {
      const c = document.createElement('canvas');
      if (!(c.getContext('webgl2') ?? c.getContext('webgl'))) return undefined;
    } catch {
      return undefined;
    }

    let rafId = 0;
    const stiffness = 0.16;
    const damping = 0.76;

    const step = (): void => {
      const st = physicsRef.current;
      const fx = (st.targetX - st.x) * stiffness;
      const fy = (st.targetY - st.y) * stiffness;
      st.vx = (st.vx + fx) * damping;
      st.vy = (st.vy + fy) * damping;
      st.x += st.vx;
      st.y += st.vy;

      const speed = Math.hypot(st.vx, st.vy);

      if (springOrbRef.current) {
        springOrbRef.current.setAttribute('cx', st.x.toFixed(1));
        springOrbRef.current.setAttribute('cy', st.y.toFixed(1));
      }

      if (elasticTetherRef.current) {
        const midX = (st.x + st.targetX) / 2;
        const midY = (st.y + st.targetY) / 2 - Math.min(28, speed * 1.4);
        elasticTetherRef.current.setAttribute(
          'd',
          `M ${st.x.toFixed(1)} ${st.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${st.targetX.toFixed(1)} ${st.targetY.toFixed(1)}`,
        );
      }

      if (st.active && speed > 0.35) {
        const last = st.trail[st.trail.length - 1];
        if (!last || Math.hypot(st.x - last.x, st.y - last.y) > 7) {
          st.trail.push({ x: st.x, y: st.y, v: speed });
          if (st.trail.length > 36) st.trail.shift();

          if (humanSplineRef.current && st.trail.length >= 2) {
            humanSplineRef.current.setAttribute('d', buildRibbonPath(st.trail));
          }

          if (st.trail.length >= 4) {
            const firstPt = st.trail[0];
            const lastPt = st.trail[st.trail.length - 1];
            if (firstPt && lastPt) {
              let arcLen = 0;
              let inflections = 0;
              for (let i = 1; i < st.trail.length; i += 1) {
                const a = st.trail[i - 1];
                const b = st.trail[i];
                if (!a || !b) continue;
                arcLen += Math.hypot(b.x - a.x, b.y - a.y);
                if (i >= 2) {
                  const prev = st.trail[i - 2];
                  if (prev) {
                    const cross = (a.x - prev.x) * (b.y - a.y) - (a.y - prev.y) * (b.x - a.x);
                    if (Math.abs(cross) > 22) inflections += 1;
                  }
                }
              }
              const chord = Math.max(1, Math.hypot(lastPt.x - firstPt.x, lastPt.y - firstPt.y));
              const straightness = Math.min(1, chord / Math.max(chord, arcLen));
              const speeds = st.trail.map((p) => p.v * 60);
              const meanV = speeds.reduce((acc, v) => acc + v, 0) / speeds.length;
              const variance =
                speeds.reduce((acc, v) => acc + Math.pow(v - meanV, 2), 0) / speeds.length;

              if (curvatureReadoutRef.current) {
                curvatureReadoutRef.current.textContent = straightness.toFixed(3);
              }
              if (speedVarReadoutRef.current) {
                speedVarReadoutRef.current.textContent = `${Math.round(Math.sqrt(variance))} px/s`;
              }
              if (submoveReadoutRef.current) {
                submoveReadoutRef.current.textContent = `${inflections} micro-turns`;
              }
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const updatePointerTarget = (e: ReactPointerEvent<SVGSVGElement>): void => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const sx = ((e.clientX - rect.left) / rect.width) * 640;
    const sy = ((e.clientY - rect.top) / rect.height) * 210;
    physicsRef.current.targetX = Math.max(20, Math.min(620, sx));
    physicsRef.current.targetY = Math.max(20, Math.min(192, sy));
    physicsRef.current.active = true;
  };

  const clearTrail = (): void => {
    physicsRef.current.trail = [];
    if (humanSplineRef.current) {
      humanSplineRef.current.setAttribute('d', DEFAULT_HUMAN_PATH);
    }
    if (curvatureReadoutRef.current) curvatureReadoutRef.current.textContent = '0.842';
    if (speedVarReadoutRef.current) speedVarReadoutRef.current.textContent = '214 px/s';
    if (submoveReadoutRef.current) submoveReadoutRef.current.textContent = '9 micro-turns';
  };

  const currentBot = BOT_ARCHETYPES.find((b) => b.id === activeBot) ?? BOT_ARCHETYPES[0];

  const windowCard = (
    <div className="enlighten-console-window">
      <div className="enlighten-window-chrome" aria-hidden="true">
        <div className="enlighten-window-dots">
          <span />
          <span />
          <span />
        </div>
        <span className="enlighten-window-title">BOTGUARD // SPRING-SPLINE KINEMATICS</span>
        <span className="enlighten-window-title">PII: 0 CHARS</span>
      </div>

      <div className="enlighten-window-body">
        <div className="enlighten-token-bar">
          <span className="enlighten-token-hash">{currentBot?.tokenPreview}</span>
          <span className="bench-pill" data-tone="allow">
            X-Human-Token
          </span>
        </div>

        <div className="enlighten-arena-toolbar">
          <div className="bench-segmented" role="group" aria-label="Adversarial bot path overlay">
            {BOT_ARCHETYPES.map((b) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={activeBot === b.id}
                onClick={() => setActiveBot(b.id)}
                className="bench-seg-btn"
              >
                {b.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={clearTrail}
            className="bench-btn-secondary overview-magnetic-btn"
          >
            Reset Trace
          </button>
        </div>

        <div className="overview-sandbox-grid">
          <div className="overview-arena-wrap">
            <svg
              ref={svgRef}
              role="img"
              viewBox="0 0 640 210"
              className="overview-arena-svg"
              aria-label="Interactive pointer kinematics comparison canvas"
              onPointerMove={updatePointerTarget}
              onPointerDown={updatePointerTarget}
              onPointerLeave={() => {
                physicsRef.current.active = false;
              }}
            >
              {[56, 105, 154].map((gy) => (
                <line
                  key={gy}
                  x1="24"
                  y1={gy}
                  x2="616"
                  y2={gy}
                  stroke="var(--chart-grid)"
                  strokeDasharray="2 3"
                />
              ))}

              <circle
                cx="54"
                cy="174"
                r="6"
                fill="var(--bg-surface)"
                stroke="var(--border-strong)"
                strokeWidth="1.6"
              />
              <circle
                cx="586"
                cy="52"
                r="8"
                fill="var(--signal-tint-bg)"
                stroke="var(--signal-jade)"
                strokeWidth="1.8"
              />

              <path
                d={currentBot?.svgPath ?? ''}
                fill="none"
                stroke="var(--status-deny-chart)"
                strokeWidth="2"
                strokeDasharray="6 5"
              />

              <path
                ref={humanSplineRef}
                d={DEFAULT_HUMAN_PATH}
                fill="none"
                stroke="var(--signal-jade)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <path
                ref={elasticTetherRef}
                d="M 320 112 Q 320 112 320 112"
                fill="none"
                stroke="var(--ink-muted)"
                strokeOpacity="0.55"
                strokeWidth="1.2"
                strokeDasharray="2 2"
              />
              <circle
                ref={springOrbRef}
                cx="320"
                cy="112"
                r="6"
                fill="var(--signal-jade)"
                stroke="var(--bg-surface)"
                strokeWidth="2"
              />
            </svg>

            <div className="overview-arena-legend" aria-hidden="true">
              <span className="bench-chart-legend-item">
                <span
                  className="bench-chart-swatch"
                  style={{ backgroundColor: 'var(--signal-jade)' }}
                />
                Human spline (band: low)
              </span>
              <span className="bench-chart-legend-item">
                <span
                  className="bench-chart-swatch"
                  style={{ backgroundColor: 'var(--status-deny-chart)' }}
                />
                {currentBot?.label} ({currentBot?.bandVerdict})
              </span>
            </div>
          </div>

          <div className="overview-sandbox-metrics">
            <div className="bench-ledger-box">
              <div className="bench-ledger-header">
                <strong>Live Kinematic Readout</strong>
                <span className="bench-pill" data-tone="allow">
                  band: low
                </span>
              </div>
              <div className="bench-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                <div className="bench-kv-row" style={{ borderRight: 'none' }}>
                  <span className="bench-kv-key">Straightness</span>
                  <div ref={curvatureReadoutRef} className="bench-kv-val">
                    0.842
                  </div>
                </div>
                <div className="bench-kv-row" style={{ borderRight: 'none' }}>
                  <span className="bench-kv-key">Velocity std</span>
                  <div ref={speedVarReadoutRef} className="bench-kv-val">
                    214 px/s
                  </div>
                </div>
                <div className="bench-kv-row" style={{ borderRight: 'none', borderBottom: 'none' }}>
                  <span className="bench-kv-key">Submovements</span>
                  <div ref={submoveReadoutRef} className="bench-kv-val">
                    9 micro-turns
                  </div>
                </div>
              </div>
            </div>

            <div className="bench-ledger-box" style={{ padding: '10px 12px' }}>
              <div className="bench-kpi-label">Failure Mode</div>
              <p className="bench-section-caption" style={{ marginTop: '4px' }}>
                {currentBot?.diagnosis}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (embedded) return windowCard;
  return <section className="enlighten-showcase-section">{windowCard}</section>;
}
