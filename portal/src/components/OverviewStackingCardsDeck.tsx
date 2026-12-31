/**
 * Sticky 3-Card Overlapping Color-Blocked Stack (`OverviewStackingCardsDeck.tsx`).
 *
 * Inspired directly by the sticky stacking card deck (`[1]`, `[2]`, `[3]`) in `Antigravity2.mp4`
 * (`00:07`–`00:11`):
 *  - Three full-width dark studio cards (`position: sticky`) physically slide up and stack over
 *    each other on scroll, each pairing a numbered badge + bold title + bottom-anchored copy on
 *    the left with a bold color-blocked stage framing a live interactive window on the right:
 *      1. Signal Jade stage (`#2AC393`) -> Live Hooke's-Law Spring-Spline Trajectory Lab.
 *      2. Warm Ochre stage (`#E59A28`) -> Real-Time 3D Custom GLSL 5,184-Vertex Wavefield.
 *      3. Botanical Teal stage (`#178CA8`) -> Interactive 4-Tier Threat & WCAG Vector Router.
 */
import { useState, type ReactNode } from 'react';
import { OverviewWaveShaderStage } from './OverviewWaveShaderStage.js';
import { TrajectorySandboxDeck } from './TrajectorySandboxDeck.js';

interface ThreatTierSpec {
  id: string;
  tierTag: string;
  gateBadge: string;
  activeLayerIndex: number;
  verdictBand: string;
  tone: 'allow' | 'challenge' | 'deny';
  mechanism: string;
}

const DEFAULT_TIER: ThreatTierSpec = {
  id: 'tier3',
  tierTag: 'Tier 03',
  gateBadge: 'L3 // ONNX FUSION',
  activeLayerIndex: 2,
  verdictBand: 'band: high | decision: deny',
  tone: 'deny',
  mechanism:
    'Evaluates submovement velocity profiles, third-derivative jerk smoothness, and key-class flight/dwell variance in under 5 ms.',
};

const THREAT_TIERS: ReadonlyArray<ThreatTierSpec> = [
  {
    id: 'tier1',
    tierTag: 'Tier 01',
    gateBadge: 'L1 // NONCE GATE',
    activeLayerIndex: 0,
    verdictBand: 'HTTP 401 rejected at API edge',
    tone: 'deny',
    mechanism:
      'Requests lacking a fresh /v1/nonce handshake and action-scoped X-Human-Token are rejected before reaching protected portal logic.',
  },
  {
    id: 'tier2',
    tierTag: 'Tier 02',
    gateBadge: 'L2 // 13 RULES',
    activeLayerIndex: 1,
    verdictBand: 'band: high | decision: deny',
    tone: 'deny',
    mechanism:
      'Detects navigator.webdriver flags, synthetic untrusted DOM events, impossible zero-dwell clicks, and missing viewport telemetry.',
  },
  DEFAULT_TIER,
  {
    id: 'keyboard-a11y',
    tierTag: 'WCAG AA',
    gateBadge: 'L4 // STEP-UP',
    activeLayerIndex: 3,
    verdictBand: 'band: low/medium | decision: allow',
    tone: 'allow',
    mechanism:
      'Zero pointer points never trigger an automatic deny; keyboard users verify directly via keystroke cadence or a single Space/Enter press.',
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

export function OverviewStackingCardsDeck({ isDark }: { isDark: boolean }): ReactNode {
  const [selectedTierId, setSelectedTierId] = useState<string>('tier3');
  const activeSpec = THREAT_TIERS.find((t) => t.id === selectedTierId) ?? DEFAULT_TIER;

  return (
    <section aria-labelledby="tw-stack-heading" className="tw-stack-section">
      <div className="tw-editorial-head">
        <h3 id="tw-stack-heading" className="tw-two-tone-h3">
          Normally CAPTCHAs interrupt every citizen.
          <br />
          With BotGuard, <span data-highlight-reveal>verification takes under 5 ms.</span>
        </h3>
      </div>

      <div className="tw-stack-deck">
        {/* Sticky Stack Card 1: Signal Jade Stage + Spring-Spline Trajectory Physics */}
        <article className="tw-stack-card" data-stack-card="0" data-tone="jade">
          <div className="tw-stack-copy">
            <div>
              <span className="tw-step-badge" data-tone="jade">
                1
              </span>
              <h4>Sample bounded pointer &amp; key kinematics</h4>
            </div>
            <p>
              While a resident fills out a form naturally, a 10-second in-memory ring buffer tracks
              pointer curvature, acceleration, jerk, and coarse key-class intervals without reading
              typed characters.
            </p>
          </div>

          <div className="tw-stack-stage" data-tone="jade">
            <TrajectorySandboxDeck embedded />
          </div>
        </article>

        {/* Sticky Stack Card 2: Warm Ochre Stage + Real-Time 3D GLSL Kinematic Wavefield */}
        <article className="tw-stack-card" data-stack-card="1" data-tone="ochre">
          <div className="tw-stack-copy">
            <div>
              <span className="tw-step-badge" data-tone="ochre">
                2
              </span>
              <h4>Score 151 derived features on the 3D decision field</h4>
            </div>
            <p>
              Sweep your cursor across the 5,184-vertex custom GLSL shader mesh, drag to tilt the 3D
              topography, and switch bands to see how organic motion separates from automation.
            </p>
          </div>

          <div className="tw-stack-stage" data-tone="ochre">
            <div className="enlighten-console-window">
              <div className="enlighten-window-chrome" aria-hidden="true">
                <div className="enlighten-window-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="enlighten-window-title">BOTGUARD // 3D GLSL DECISION FIELD</span>
                <span className="enlighten-window-title">ONNX RUNTIME</span>
              </div>
              <div className="enlighten-window-body">
                <OverviewWaveShaderStage isDark={isDark} embedded />
              </div>
            </div>
          </div>
        </article>

        {/* Sticky Stack Card 3: Botanical Teal Stage + 4-Tier Adversarial Vector Router */}
        <article className="tw-stack-card" data-stack-card="2" data-tone="teal">
          <div className="tw-stack-copy">
            <div>
              <span className="tw-step-badge" data-tone="teal">
                3
              </span>
              <h4>Issue an action-bound token or tactile step-up</h4>
            </div>
            <p>
              Legitimate traffic receives an HMAC-signed X-Human-Token immediately, headless bots
              are blocked at L1 to L3, and keyboard-only sessions verify with a 0.9s press-and-hold.
            </p>
          </div>

          <div className="tw-stack-stage" data-tone="teal">
            <div className="enlighten-console-window">
              <div className="enlighten-window-chrome" aria-hidden="true">
                <div className="enlighten-window-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="enlighten-window-title">BOTGUARD // 4-LAYER VECTOR GATE</span>
                <span className="enlighten-window-title">{activeSpec.verdictBand}</span>
              </div>
              <div className="enlighten-window-body">
                <div
                  className="enlighten-tier-chips"
                  role="group"
                  aria-label="Traffic profile selector"
                >
                  {THREAT_TIERS.map((tier) => {
                    const isSelected = tier.id === activeSpec.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedTierId(tier.id)}
                        className="enlighten-tier-chip"
                        data-active={isSelected}
                      >
                        <span>{tier.tierTag}</span>
                        <strong>{tier.gateBadge}</strong>
                      </button>
                    );
                  })}
                </div>

                <svg
                  role="img"
                  viewBox="0 0 560 218"
                  className="overview-defence-svg"
                  aria-label="Four-layer passive verification vector schematic"
                >
                  {DEFENCE_LAYERS.map((layer, idx) => {
                    const y = 14 + idx * 48;
                    const isTarget = idx === activeSpec.activeLayerIndex;
                    const isPassed = idx < activeSpec.activeLayerIndex;
                    const strokeColor = isTarget
                      ? activeSpec.tone === 'allow'
                        ? 'var(--signal-jade)'
                        : 'var(--status-deny-chart)'
                      : isPassed
                        ? 'var(--signal-jade)'
                        : 'var(--border-strong)';

                    return (
                      <g key={layer.label} data-defence-layer={idx}>
                        <path
                          d={`M 26 109 C 76 109, 82 ${y + 19}, 134 ${y + 19}`}
                          fill="none"
                          stroke={strokeColor}
                          strokeOpacity={isTarget ? '0.95' : '0.28'}
                          strokeWidth={isTarget ? '2.2' : '1.2'}
                          strokeDasharray={isTarget ? '6 14' : undefined}
                          className={isTarget ? 'bench-vector-pulse-line' : undefined}
                        />
                        <rect
                          x="134"
                          y={y}
                          width="400"
                          height="38"
                          rx="5"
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
                        <text
                          x="518"
                          y={y + 23}
                          textAnchor="end"
                          fontSize="9.5"
                          fontWeight="700"
                          fill={strokeColor}
                          fontFamily="var(--p-font-mono)"
                        >
                          {isTarget ? 'ACTIVE GATE' : isPassed ? 'TRAVERSED' : 'STANDBY'}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="24" cy="109" r="6.5" fill="var(--signal-jade)" />
                </svg>

                <div className="bench-vector-readout">{activeSpec.mechanism}</div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
