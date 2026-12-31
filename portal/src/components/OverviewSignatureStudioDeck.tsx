/**
 * Swash-Inspired Full-Width Dot-Grid Signature Studio & Dual-Track Timeline
 * (`OverviewSignatureStudioDeck.tsx`).
 *
 * Inspired directly by `"Every move makes a *sound*"` (`00:07.3`–`00:08.6` in `Antigravity3.mp4`),
 * reimagined for SIH1672 Passive BotGuard as `"Every move leaves a *signature*"`:
 *  - Top 5-mode pill switcher: `Aurora Spline` | `3D GLSL Field` | `13-Rule Vector` | `Wire Contract`
 *  - Bright crisp Northern-Lights Aurora stage with bold centered kinetic typography
 *    (`"It started with motion."`) + live Hooke's-law spring-spline cursor ribbon!
 *  - Right-hand `PARAMETERS` inspector panel (`Organic / Linear / Bezier / Jitter` bot comparison,
 *    policy sensitivity, and live kinematic readouts).
 *  - Interactive bottom dual-track timeline (`Kinematics` green track + `Token Gate` amber
 *    5-segment track with click/drag scrubbable vertical emerald playhead).
 */
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { OverviewWaveShaderStage } from './OverviewWaveShaderStage.js';

type StudioTabId = 'spline' | 'field3d' | 'rules' | 'wire';
type BotPresetId = 'organic' | 'linear' | 'bezier' | 'jitter';

const DEFAULT_BOT_PRESET = {
  id: 'organic' as BotPresetId,
  label: 'Organic human',
  headline: 'It started with motion.',
  verdict: 'band: low // allow',
  tone: 'allow' as const,
  svgOverlay: 'M 64 214 C 166 198, 240 124, 344 114 C 456 102, 540 72, 656 64',
  straightness: '0.842',
  speedStd: '214 px/s',
  submoves: '9 micro-turns',
};

const BOT_PRESETS: ReadonlyArray<{
  id: BotPresetId;
  label: string;
  headline: string;
  verdict: string;
  tone: 'allow' | 'challenge' | 'deny';
  svgOverlay: string;
  straightness: string;
  speedStd: string;
  submoves: string;
}> = [
  DEFAULT_BOT_PRESET,
  {
    id: 'linear',
    label: 'Linear script',
    headline: 'Caught on zero curvature.',
    verdict: 'band: high // deny',
    tone: 'deny',
    svgOverlay: 'M 64 214 L 656 64',
    straightness: '1.000',
    speedStd: '0 px/s',
    submoves: '0 micro-turns',
  },
  {
    id: 'bezier',
    label: 'Single Bezier',
    headline: 'Caught on missing deceleration.',
    verdict: 'band: medium // hold',
    tone: 'challenge',
    svgOverlay: 'M 64 214 C 240 42, 460 232, 656 64',
    straightness: '0.914',
    speedStd: '48 px/s',
    submoves: '1 arc only',
  },
  {
    id: 'jitter',
    label: 'White-noise bot',
    headline: 'Caught on synthetic jerk spikes.',
    verdict: 'band: high // deny',
    tone: 'deny',
    svgOverlay:
      'M 64 214 L 130 186 L 194 198 L 262 162 L 330 172 L 400 134 L 468 142 L 538 98 L 602 104 L 656 64',
    straightness: '0.731',
    speedStd: '612 px/s',
    submoves: 'uncorrelated noise',
  },
];

const DEFENCE_LAYERS = [
  { label: 'L1 // Cryptographic Nonce & Replay Gate', sub: 'Single-use TTL + payload schema cap' },
  { label: 'L2 // 13 Browser Integrity Rules', sub: 'WebDriver, isTrusted, timing invariants' },
  {
    label: 'L3 // Dual-Modality ONNX Kinematics',
    sub: '120 mouse + 31 key-class statistical features',
  },
  { label: 'L4 // Tactile & Single-Key Step-Up', sub: '0.8s to 1.5s hold, zero visual puzzles' },
] as const;

const WIRE_JSON = `{
  "action": "otp_request",
  "ring_buffer_s": 10.0,
  "typed_characters_collected": 0,
  "derived_kinematics": {
    "mouse:straightness_mean": 0.842,
    "mouse:curvature_mean_abs_mean": 0.034,
    "keyboard:dwell_mean": 88.6,
    "keyboard:flight_std": 39.7
  },
  "token_header": "X-Human-Token: bg1.otp_request.hmac_sha256"
}`;

function buildCatmullSpline(pts: ReadonlyArray<{ x: number; y: number }>): string {
  const first = pts[0];
  if (!first) return '';
  if (pts.length < 3) {
    return pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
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

export function OverviewSignatureStudioDeck({ isDark }: { isDark: boolean }): ReactNode {
  const [activeTab, setActiveTab] = useState<StudioTabId>('spline');
  const [presetId, setPresetId] = useState<BotPresetId>('organic');
  const [policyBand, setPolicyBand] = useState<'high' | 'medium' | 'low'>('high');
  const [playheadPct, setPlayheadPct] = useState<number>(62);

  const stageSvgRef = useRef<SVGSVGElement>(null);
  const liveSplineRef = useRef<SVGPathElement>(null);
  const liveOrbRef = useRef<SVGCircleElement>(null);
  const straightRef = useRef<HTMLSpanElement>(null);
  const speedRef = useRef<HTMLSpanElement>(null);

  const springRef = useRef({
    active: false,
    tx: 360,
    ty: 138,
    x: 360,
    y: 138,
    vx: 0,
    vy: 0,
    trail: [] as Array<{ x: number; y: number; v: number }>,
  });

  useEffect(() => {
    if (activeTab !== 'spline' || typeof window === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    try {
      const c = document.createElement('canvas');
      if (!(c.getContext('webgl2') ?? c.getContext('webgl'))) return undefined;
    } catch {
      return undefined;
    }

    let rafId = 0;
    const step = (): void => {
      const st = springRef.current;
      st.vx = (st.vx + (st.tx - st.x) * 0.16) * 0.76;
      st.vy = (st.vy + (st.ty - st.y) * 0.16) * 0.76;
      st.x += st.vx;
      st.y += st.vy;
      const spd = Math.hypot(st.vx, st.vy);

      if (liveOrbRef.current) {
        liveOrbRef.current.setAttribute('cx', st.x.toFixed(1));
        liveOrbRef.current.setAttribute('cy', st.y.toFixed(1));
      }

      if (st.active && spd > 0.35) {
        const last = st.trail[st.trail.length - 1];
        if (!last || Math.hypot(st.x - last.x, st.y - last.y) > 8) {
          st.trail.push({ x: st.x, y: st.y, v: spd });
          if (st.trail.length > 34) st.trail.shift();
          if (liveSplineRef.current && st.trail.length >= 2) {
            liveSplineRef.current.setAttribute('d', buildCatmullSpline(st.trail));
          }
          const p0 = st.trail[0];
          const pn = st.trail[st.trail.length - 1];
          if (p0 && pn && st.trail.length >= 4) {
            let arc = 0;
            for (let i = 1; i < st.trail.length; i += 1) {
              const a = st.trail[i - 1];
              const b = st.trail[i];
              if (a && b) arc += Math.hypot(b.x - a.x, b.y - a.y);
            }
            const chord = Math.max(1, Math.hypot(pn.x - p0.x, pn.y - p0.y));
            if (straightRef.current) {
              straightRef.current.textContent = Math.min(1, chord / Math.max(chord, arc)).toFixed(
                3,
              );
            }
            if (speedRef.current) {
              speedRef.current.textContent = `${Math.round(spd * 58)} px/s`;
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeTab]);

  const onStageMove = (e: ReactPointerEvent<SVGSVGElement>): void => {
    const svg = stageSvgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    springRef.current.tx = Math.max(24, Math.min(696, ((e.clientX - r.left) / r.width) * 720));
    springRef.current.ty = Math.max(24, Math.min(256, ((e.clientY - r.top) / r.height) * 280));
    springRef.current.active = true;
  };

  const handleTimelineScrub = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const r = e.currentTarget.getBoundingClientRect();
    if (r.width <= 0) return;
    const pct = Math.round(Math.max(4, Math.min(96, ((e.clientX - r.left) / r.width) * 100)));
    setPlayheadPct(pct);
  };

  const activePreset = BOT_PRESETS.find((p) => p.id === presetId) ?? DEFAULT_BOT_PRESET;
  const activeGateIndex = presetId === 'linear' ? 1 : presetId === 'organic' ? 3 : 2;
  const timelinePhase =
    playheadPct < 24
      ? '01 // Nonce issued'
      : playheadPct < 52
        ? '02 // Ring buffer sampling'
        : playheadPct < 78
          ? '03 // ONNX + 13-rule fusion'
          : '04 // X-Human-Token signed';

  return (
    <section
      aria-labelledby="sw-studio-heading"
      className="sw-studio-section"
      data-overview-deck="signature-studio"
    >
      <div className="sw-section-head">
        <h3 id="sw-studio-heading" className="sw-editorial-h3">
          Every move
          <br />
          leaves a <em>signature</em>
        </h3>
        <p className="sw-section-lead">
          Pointers accelerate, curve, and settle onto targets while key-class timings form natural
          cadence. Test live spring-spline physics, the 3D GLSL decision field, and 13 integrity
          rules inside one telemetry timeline.
        </p>
      </div>

      {/* Full-Width Dot-Grid Swash-Style Studio Editor */}
      <div className="sw-editor-shell bench-spotlight-surface">
        <div className="sw-editor-main">
          {/* Top Pill Bar */}
          <div className="sw-editor-tabs-wrap">
            <div className="sw-editor-tabs" role="group" aria-label="Studio inspection mode">
              {(
                [
                  ['spline', 'Spline'],
                  ['field3d', '3D Field'],
                  ['rules', '13 Rules'],
                  ['wire', 'Wire JSON'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="sw-editor-tab"
                  aria-pressed={activeTab === id}
                  onClick={() => setActiveTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Center Stage */}
          {activeTab === 'spline' && (
            <div className="sw-aurora-stage">
              <div className="sw-aurora-headline" aria-hidden="true">
                {activePreset.headline}
              </div>

              <svg
                ref={stageSvgRef}
                role="img"
                viewBox="0 0 720 280"
                className="sw-aurora-svg"
                aria-label="Interactive spring-spline trajectory canvas"
                onPointerMove={onStageMove}
                onPointerDown={onStageMove}
                onPointerLeave={() => {
                  springRef.current.active = false;
                }}
              >
                <path
                  d={activePreset.svgOverlay}
                  fill="none"
                  stroke={presetId === 'organic' ? '#0d7a52' : '#c92539'}
                  strokeWidth="2.2"
                  strokeDasharray={presetId === 'organic' ? undefined : '7 5'}
                  strokeOpacity="0.65"
                />
                <path
                  ref={liveSplineRef}
                  d="M 64 214 C 166 198, 240 124, 344 114 C 456 102, 540 72, 656 64"
                  fill="none"
                  stroke="#07120e"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle
                  ref={liveOrbRef}
                  cx="360"
                  cy="138"
                  r="7"
                  fill="#18c97e"
                  stroke="#07120e"
                  strokeWidth="2.2"
                />
              </svg>

              <div className="sw-stage-corner-pill" aria-hidden="true">
                {activePreset.verdict}
              </div>
            </div>
          )}

          {activeTab === 'field3d' && (
            <div className="sw-dark-stage-pad">
              <OverviewWaveShaderStage isDark={isDark} embedded />
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="sw-dark-stage-pad">
              <svg
                role="img"
                viewBox="0 0 560 218"
                className="overview-defence-svg"
                aria-label="Four-layer passive verification vector schematic"
              >
                {DEFENCE_LAYERS.map((layer, idx) => {
                  const y = 14 + idx * 48;
                  const isTarget = idx === activeGateIndex;
                  const strokeColor = isTarget
                    ? activePreset.tone === 'allow'
                      ? 'var(--signal-jade)'
                      : 'var(--status-deny-chart)'
                    : 'var(--border-strong)';
                  return (
                    <g key={layer.label}>
                      <path
                        d={`M 26 109 C 76 109, 82 ${y + 19}, 134 ${y + 19}`}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={isTarget ? '2.2' : '1.2'}
                        strokeDasharray={isTarget ? '6 14' : undefined}
                        className={isTarget ? 'bench-vector-pulse-line' : undefined}
                      />
                      <rect
                        x="134"
                        y={y}
                        width="400"
                        height="38"
                        rx="6"
                        fill={isTarget ? 'var(--signal-tint-bg)' : 'var(--bg-surface)'}
                        stroke={strokeColor}
                        strokeWidth={isTarget ? '1.8' : '1.1'}
                      />
                      <text
                        x="150"
                        y={y + 16}
                        fontSize="11"
                        fontWeight="700"
                        fill="var(--ink-primary)"
                        fontFamily="var(--p-font-sans)"
                      >
                        {layer.label}
                      </text>
                      <text
                        x="150"
                        y={y + 29}
                        fontSize="9.8"
                        fill="var(--ink-muted)"
                        fontFamily="var(--p-font-mono)"
                      >
                        {layer.sub}
                      </text>
                    </g>
                  );
                })}
                <circle cx="24" cy="109" r="6.5" fill="var(--signal-jade)" />
              </svg>
            </div>
          )}

          {activeTab === 'wire' && (
            <div className="sw-dark-stage-pad">
              <pre className="tw-code-pre">
                <code>{WIRE_JSON}</code>
              </pre>
            </div>
          )}

          {/* Bottom Dual-Track Interactive Timeline Scrubber (`00:08.6` in video) */}
          <div
            className="sw-timeline-bar"
            onPointerDown={handleTimelineScrub}
            onPointerMove={(e) => {
              if (e.buttons === 1) handleTimelineScrub(e);
            }}
          >
            <div className="sw-timeline-labels" aria-hidden="true">
              <span>Motion</span>
              <span>Gate</span>
            </div>
            <div className="sw-timeline-tracks" aria-hidden="true">
              <div className="sw-track-row">
                <div className="sw-track-green" style={{ width: '76%' }} />
              </div>
              <div className="sw-track-row">
                <div className="sw-track-amber-segs">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>
              <div className="sw-playhead" style={{ left: `${playheadPct}%` }} />
            </div>
            <div className="sw-timeline-phase" aria-hidden="true">
              {timelinePhase}
            </div>
          </div>
        </div>

        {/* Right PARAMETERS Inspector Column (`00:08.0` in video) */}
        <aside className="sw-params-panel" aria-label="Telemetry parameters">
          <div className="sw-params-header">PARAMETERS</div>

          <div className="sw-param-block">
            <span className="sw-param-label">Traffic Archetype</span>
            <div className="sw-param-chips" role="group" aria-label="Traffic archetype">
              {BOT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="sw-param-chip"
                  aria-pressed={presetId === p.id}
                  onClick={() => setPresetId(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sw-param-block">
            <span className="sw-param-label">Action Sensitivity</span>
            <div className="sw-param-seg" role="group" aria-label="Action sensitivity">
              {(['high', 'medium', 'low'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className="sw-seg-pill"
                  aria-pressed={policyBand === lvl}
                  onClick={() => setPolicyBand(lvl)}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="sw-param-grid">
            <div className="sw-kv-pill">
              <span>Straightness</span>
              <strong ref={straightRef}>{activePreset.straightness}</strong>
            </div>
            <div className="sw-kv-pill">
              <span>Speed Std</span>
              <strong ref={speedRef}>{activePreset.speedStd}</strong>
            </div>
            <div className="sw-kv-pill">
              <span>Mouse / Key</span>
              <strong>120f / 31f</strong>
            </div>
            <div className="sw-kv-pill">
              <span>Chars Stored</span>
              <strong>0</strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
