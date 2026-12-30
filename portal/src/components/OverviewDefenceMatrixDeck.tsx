/**
 * Interactive 4-Tier Adversarial Defence Vector Matrix & Privacy Comparator
 * (`OverviewDefenceMatrixDeck.tsx`).
 *
 * Adds two scroll-choreographed interactive sections to the Resident Portal "Overview" tab:
 *  1. Interactive 4-Tier Adversarial Threat & Accessibility Defence Matrix with an animated
 *     multi-layer SVG vector schematic that routes pulses to the active defence layer.
 *  2. Zero-PII Architectural Comparison Ledger (Visual Puzzle CAPTCHA vs. Passive BotGuard)
 *     with direct launch actions into the Security Console and Resident Login flows.
 */
import { useState, type ReactNode } from 'react';
import type { PortalPageId } from '../pages/LandingPage.js';

interface ThreatTierSpec {
  id: string;
  tierTag: string;
  gateBadge: string;
  title: string;
  activeLayerIndex: number;
  defenceLayer: string;
  verdictBand: string;
  tone: 'allow' | 'challenge' | 'deny';
  mechanism: string;
}

const DEFAULT_THREAT_TIER: ThreatTierSpec = {
  id: 'tier3',
  tierTag: 'Tier 03',
  gateBadge: 'L3 // ONNX FUSION',
  title: 'Parametric Bezier & Macro Bot Solvers',
  activeLayerIndex: 2,
  defenceLayer: '120-Feature Mouse LightGBM + 31-Feature Keyboard LogReg',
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
    title: 'Direct HTTP & cURL Replay Scripts',
    activeLayerIndex: 0,
    defenceLayer: 'Single-Use Nonce & Action-Bound HMAC Gate',
    verdictBand: 'HTTP 401 rejected at API edge',
    tone: 'deny',
    mechanism:
      'Requests lacking a fresh /v1/nonce handshake and action-scoped X-Human-Token are rejected before reaching protected portal logic.',
  },
  {
    id: 'tier2',
    tierTag: 'Tier 02',
    gateBadge: 'L2 // 13 RULES',
    title: 'Headless Browser & WebDriver Automation',
    activeLayerIndex: 1,
    defenceLayer: '13 Deterministic Integrity Rules (R01 to R13)',
    verdictBand: 'band: high | decision: deny',
    tone: 'deny',
    mechanism:
      'Detects navigator.webdriver flags, synthetic untrusted DOM events, impossible zero-dwell clicks, and missing viewport telemetry.',
  },
  DEFAULT_THREAT_TIER,
  {
    id: 'keyboard-a11y',
    tierTag: 'WCAG AA',
    gateBadge: 'L4 // STEP-UP',
    title: 'Assistive & Keyboard-Only Human Sessions',
    activeLayerIndex: 3,
    defenceLayer: 'Non-Punitive Keyboard Policy + Single-Key Step-Up',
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

export function OverviewDefenceMatrixDeck({
  onNavigate,
}: {
  onNavigate: (page: PortalPageId) => void;
}): ReactNode {
  const [selectedId, setSelectedId] = useState<string>('tier3');
  const activeSpec = THREAT_TIERS.find((t) => t.id === selectedId) ?? DEFAULT_THREAT_TIER;

  return (
    <>
      {/* Interactive 4-Tier Adversarial & Accessibility Vector Schematic */}
      <section
        aria-labelledby="overview-defence-heading"
        data-overview-deck="defence"
        className="overview-deck bench-spotlight-surface"
      >
        <div className="portal-section-bar">
          <div>
            <h3 id="overview-defence-heading" className="portal-section-title">
              Multi-layer defence topology across bot tiers
            </h3>
            <p className="portal-section-subtitle">
              Select an adversarial bot tier or assistive human profile to trace which verification
              layer intercepts or clears the session.
            </p>
          </div>
          <span className="bench-pill" data-tone={activeSpec.tone}>
            {activeSpec.verdictBand}
          </span>
        </div>

        <div className="overview-defence-grid">
          {/* Left: Interactive Tier Selector Cards */}
          <div className="overview-tier-list" role="group" aria-label="Traffic profile selector">
            {THREAT_TIERS.map((tier) => {
              const isSelected = tier.id === activeSpec.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(tier.id)}
                  className="overview-tier-btn"
                  data-active={isSelected}
                >
                  <div className="overview-tier-btn-top">
                    <span className="portal-matrix-index">{tier.tierTag}</span>
                    <span className="bench-mono">{tier.gateBadge}</span>
                  </div>
                  <strong>{tier.title}</strong>
                </button>
              );
            })}
          </div>

          {/* Right: Animated SVG Concentric Layer Vector Diagram */}
          <div className="overview-vector-panel">
            <svg
              role="img"
              viewBox="0 0 560 226"
              className="overview-defence-svg"
              aria-label="Four-layer passive verification vector schematic"
            >
              {DEFENCE_LAYERS.map((layer, idx) => {
                const y = 20 + idx * 48;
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
                    {/* Incoming Animated Signal Conduit */}
                    <path
                      d={`M 26 113 C 76 113, 82 ${y + 19}, 134 ${y + 19}`}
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
                      width="396"
                      height="38"
                      rx="6"
                      fill={isTarget ? 'var(--signal-tint-bg)' : 'var(--bg-surface)'}
                      stroke={strokeColor}
                      strokeWidth={isTarget ? '1.9' : '1.1'}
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
                      x="514"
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
              <circle cx="24" cy="113" r="7" fill="var(--signal-jade)" />
            </svg>

            <div className="bench-vector-readout">{activeSpec.mechanism}</div>
          </div>
        </div>
      </section>

      {/* Architectural Privacy & UX Comparison Matrix + Console Launchpad */}
      <section
        aria-labelledby="overview-comparison-heading"
        data-overview-deck="comparison"
        className="overview-deck bench-spotlight-surface"
      >
        <div className="portal-section-bar">
          <div>
            <h3 id="overview-comparison-heading" className="portal-section-title">
              Why passive kinematics replace visual CAPTCHAs
            </h3>
            <p className="portal-section-subtitle">
              Architectural comparison across user friction, screen-reader accessibility, and data
              minimization.
            </p>
          </div>

          <div className="bench-controls-inline">
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="portal-button overview-magnetic-btn"
            >
              Inspect Live Security Console
            </button>
          </div>
        </div>

        <div className="bench-table-scroll">
          <table className="bench-table overview-compare-table">
            <thead>
              <tr>
                <th scope="col">Architectural Dimension</th>
                <th scope="col">Legacy Image / Text CAPTCHA</th>
                <th scope="col">Passive BotGuard (SIH1672)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Routine Human Friction</strong>
                </td>
                <td>Mandatory multi-tile visual puzzle interrupting task completion</td>
                <td>
                  <span className="bench-pill" data-tone="allow">
                    Zero puzzle (invisible background token)
                  </span>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Keyboard &amp; Screen-Reader Access</strong>
                </td>
                <td>Degrades to distorted audio digits or inaccessible pointer grids</td>
                <td>
                  <span className="bench-pill" data-tone="allow">
                    Full Tab/Enter parity + single-key verify
                  </span>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Keystroke &amp; Form Privacy</strong>
                </td>
                <td>Third-party scripts often track cross-site cookies and identifiers</td>
                <td>
                  <span className="bench-pill" data-tone="allow">
                    Timing + coarse key class only (0 chars stored)
                  </span>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Ambiguous Session Step-Up</strong>
                </td>
                <td>Repeated puzzle loops on false positives</td>
                <td>
                  <span className="bench-pill" data-tone="challenge">
                    0.8s to 1.5s tactile hold or Spacebar press
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
