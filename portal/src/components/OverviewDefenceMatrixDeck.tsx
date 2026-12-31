/**
 * Sticky 4-Tab Capability Rail + Split-Screen Interactive Defence Suite
 * (`OverviewDefenceMatrixDeck.tsx`).
 *
 * Recreates the sticky 4-column horizontal capability rail and emerald-backlit split-screen
 * interactive modules from the reference landing video, tailored to SIH1672 Passive BotGuard:
 *  1. `3D Kinematic Field` — Real-time 3D custom GLSL 5,184-vertex cursor-ripple wavefield.
 *  2. `Adversarial Rule Query` — Interactive 4-tier threat & WCAG vector gate router (`L1` to `L4`).
 *  3. `Modality Foundation` — Oversized `10.0s` Ring-Buffer metric + interactive `Signals by Modality`
 *     horizontal bar breakdown.
 *  4. `Zero-PII Gate Matrix` — Interactive 3x5 cell-level `TOKEN GRANTED` / `STEP-UP 0.9S` /
 *     `BOT BLOCKED` access grid over a fluted emerald glow.
 */
import { useRef, useState, type ReactNode } from 'react';
import type { PortalPageId } from '../pages/LandingPage.js';
import { OverviewWaveShaderStage } from './OverviewWaveShaderStage.js';

interface ThreatTierSpec {
  id: string;
  tierTag: string;
  gateBadge: string;
  title: string;
  activeLayerIndex: number;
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

const MODALITY_BARS: ReadonlyArray<{
  id: string;
  key: string;
  pct: number;
  scope: string;
}> = [
  {
    id: 'pointer_spline',
    key: 'POINTER.CURVATURE_SPLINE',
    pct: 92,
    scope: 'Chord/arc straightness, turning angles, and Fitts-law deceleration submovements.',
  },
  {
    id: 'velocity_jerk',
    key: 'KINEMATICS.VELOCITY_JERK',
    pct: 84,
    scope: 'First, second, and third derivative pointer speed, acceleration, and jerk moments.',
  },
  {
    id: 'key_cadence',
    key: 'KEYBOARD.FLIGHT_DWELL',
    pct: 74,
    scope: 'Coarse key-class dwell, flight, and rollover intervals; 0 typed characters read.',
  },
  {
    id: 'dom_trust',
    key: 'BROWSER.INTEGRITY_R01_R13',
    pct: 66,
    scope: 'WebDriver flags, Event.isTrusted checks, and impossible zero-dwell synthetic clicks.',
  },
  {
    id: 'nonce_hmac',
    key: 'TOKEN.ACTION_HMAC_SHA256',
    pct: 96,
    scope: 'Single-use nonce bound to the target action before issuing X-Human-Token.',
  },
];

interface GateCellSpec {
  id: string;
  state: 'granted' | 'stepup' | 'blocked';
  label: string;
  detail: string;
}

const GATE_MATRIX_CELLS: ReadonlyArray<GateCellSpec> = [
  {
    id: 'c1',
    state: 'blocked',
    label: 'BOT BLOCKED',
    detail: 'POST /portal-api/otp/request // Tier 1 cURL replay missing single-use nonce.',
  },
  {
    id: 'c2',
    state: 'granted',
    label: 'TOKEN GRANTED',
    detail: 'POST /portal-api/otp/request // Organic desktop pointer + typing cadence (band: low).',
  },
  {
    id: 'c3',
    state: 'blocked',
    label: 'BOT BLOCKED',
    detail: 'POST /portal-api/details/update // R02 navigator.webdriver headless automation flag.',
  },
  {
    id: 'c4',
    state: 'granted',
    label: 'TOKEN GRANTED',
    detail: 'POST /portal-api/details/update // Multi-field natural flight/dwell variance.',
  },
  {
    id: 'c5',
    state: 'stepup',
    label: 'STEP-UP 0.9S',
    detail:
      'POST /portal-api/otp/request // Keyboard-only Tab/Enter session cleared via Space hold.',
  },
  {
    id: 'c6',
    state: 'granted',
    label: 'TOKEN GRANTED',
    detail:
      'POST /portal-api/centres/search // Smooth submovement deceleration near search button.',
  },
  {
    id: 'c7',
    state: 'blocked',
    label: 'BOT BLOCKED',
    detail: 'POST /portal-api/centres/search // Tier 3 single-arc Bezier macro solver rejected.',
  },
  {
    id: 'c8',
    state: 'granted',
    label: 'TOKEN GRANTED',
    detail: 'POST /portal-api/otp/request // Action-bound HMAC token verified in 2.9 ms.',
  },
  {
    id: 'c9',
    state: 'blocked',
    label: 'BOT BLOCKED',
    detail: 'POST /portal-api/details/update // R11 untrusted synthetic DOM click rejected.',
  },
  {
    id: 'c10',
    state: 'stepup',
    label: 'STEP-UP 0.9S',
    detail: 'POST /portal-api/details/update // Sparse pointer trace confirmed via tactile hold.',
  },
  {
    id: 'c11',
    state: 'granted',
    label: 'TOKEN GRANTED',
    detail: 'POST /portal-api/centres/search // Low-band resident lookup; zero characters logged.',
  },
  {
    id: 'c12',
    state: 'blocked',
    label: 'BOT BLOCKED',
    detail: 'POST /portal-api/otp/request // Tier 4 white-noise jitter bot caught on jerk spikes.',
  },
];

const CAPABILITY_TABS = [
  { id: 'cap-field', label: '3D Kinematic Field' },
  { id: 'cap-query', label: 'Adversarial Rule Query' },
  { id: 'cap-modality', label: 'Modality Foundation' },
  { id: 'cap-matrix', label: 'Zero-PII Gate Matrix' },
] as const;

function ActionArrow(): ReactNode {
  return (
    <svg className="enlighten-inline-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function OverviewDefenceMatrixDeck({
  onNavigate,
  isDark,
  activeCapIdx,
  onSelectCapIdx,
}: {
  onNavigate: (page: PortalPageId) => void;
  isDark: boolean;
  activeCapIdx: number;
  onSelectCapIdx: (idx: number) => void;
}): ReactNode {
  const [selectedTierId, setSelectedTierId] = useState<string>('tier3');
  const [activeModalityId, setActiveModalityId] = useState<string>('velocity_jerk');
  const [activeCellId, setActiveCellId] = useState<string>('c2');

  const panelRefs = useRef<Array<HTMLElement | null>>([null, null, null, null]);

  const activeSpec = THREAT_TIERS.find((t) => t.id === selectedTierId) ?? DEFAULT_THREAT_TIER;
  const activeModality =
    MODALITY_BARS.find((m) => m.id === activeModalityId) ?? MODALITY_BARS[1] ?? MODALITY_BARS[0];
  const activeCell =
    GATE_MATRIX_CELLS.find((c) => c.id === activeCellId) ??
    GATE_MATRIX_CELLS[1] ??
    GATE_MATRIX_CELLS[0];

  const handleTabClick = (idx: number): void => {
    onSelectCapIdx(idx);
    const el = panelRefs.current[idx];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section
      aria-labelledby="overview-capabilities-heading"
      className="enlighten-capabilities-wrap"
    >
      <div className="enlighten-centered-head">
        <span className="enlighten-tag">+ FEATURED CAPABILITIES</span>
        <h3 id="overview-capabilities-heading" className="enlighten-h3">
          The capabilities that make BotGuard a complete defence.
        </h3>
      </div>

      {/* Full-Width Sticky 4-Column Capability Rail */}
      <div className="enlighten-cap-rail" role="group" aria-label="Verification capabilities">
        {CAPABILITY_TABS.map((tab, idx) => (
          <button
            key={tab.id}
            type="button"
            className="enlighten-cap-tab"
            data-active={activeCapIdx === idx}
            aria-pressed={activeCapIdx === idx}
            onClick={() => handleTabClick(idx)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Capability 01: Real-Time 3D Custom GLSL Kinematic Field */}
      <article
        ref={(el) => {
          panelRefs.current[0] = el;
        }}
        data-cap-panel="0"
        data-overview-deck="cap-field"
        className="enlighten-cap-row"
      >
        <div className="enlighten-cap-copy">
          <h4>3D Kinematic Field</h4>
          <p>
            Sweep your cursor across the 5,184-vertex GLSL shader mesh to propagate concentric
            kinematic waves, drag to tilt the 3D decision surface, and preview how low, medium, and
            high bands separate without exposing raw risk scores to bots.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="enlighten-link-btn overview-magnetic-btn"
          >
            <ActionArrow />
            <span>Try on Resident Login</span>
          </button>
        </div>

        <div className="enlighten-cap-visual bench-spotlight-surface">
          <OverviewWaveShaderStage isDark={isDark} embedded />
        </div>
      </article>

      {/* Capability 02: Multi-Layer Adversarial Rule & ONNX Query */}
      <article
        ref={(el) => {
          panelRefs.current[1] = el;
        }}
        data-cap-panel="1"
        data-overview-deck="cap-query"
        className="enlighten-cap-row"
      >
        <div className="enlighten-cap-copy">
          <h4>Adversarial Rule Query</h4>
          <p>
            Select any automated bot tier or assistive keyboard profile to trace which verification
            layer intercepts or clears the request before it touches protected resident endpoints.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="enlighten-link-btn overview-magnetic-btn"
          >
            <ActionArrow />
            <span>Inspect Rules in Console</span>
          </button>
        </div>

        <div className="enlighten-cap-visual bench-spotlight-surface">
          <div className="enlighten-query-card">
            <div className="enlighten-query-top">
              <span className="enlighten-stat-k">TRAFFIC PROFILE</span>
              <span className="bench-pill" data-tone={activeSpec.tone}>
                {activeSpec.verdictBand}
              </span>
            </div>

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
              viewBox="0 0 560 222"
              className="overview-defence-svg"
              aria-label="Four-layer passive verification vector schematic"
            >
              {DEFENCE_LAYERS.map((layer, idx) => {
                const y = 16 + idx * 48;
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
                      d={`M 26 111 C 76 111, 82 ${y + 19}, 134 ${y + 19}`}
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
              <circle cx="24" cy="111" r="6.5" fill="var(--signal-jade)" />
            </svg>

            <div className="bench-vector-readout">{activeSpec.mechanism}</div>
          </div>
        </div>
      </article>

      {/* Capability 03: Modality Foundation (10.0s Ring Buffer + Signals by Modality Card) */}
      <article
        ref={(el) => {
          panelRefs.current[2] = el;
        }}
        data-cap-panel="2"
        data-overview-deck="cap-modality"
        className="enlighten-cap-row"
      >
        <div className="enlighten-cap-copy">
          <h4>Modality Foundation</h4>
          <p>
            Turn ephemeral pointer movements and key-class intervals into a unified feature vector
            inside a bounded 10-second browser ring buffer. Raw coordinates and typed characters
            never leave the DOM boundary.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('update-details')}
            className="enlighten-link-btn overview-magnetic-btn"
          >
            <ActionArrow />
            <span>Exercise Multi-Field Flow</span>
          </button>
        </div>

        <div className="enlighten-cap-visual bench-spotlight-surface">
          <div className="enlighten-modality-stack">
            <div className="enlighten-big-metric-box">
              <div className="enlighten-big-num">
                10.0<sup>s</sup>
              </div>
              <div className="enlighten-stat-k">BOUNDED IN-MEMORY RING BUFFER</div>
            </div>

            <div className="enlighten-matches-card">
              <div className="enlighten-matches-title">Signals by Modality</div>
              <div className="enlighten-matches-list" role="group" aria-label="Signal modalities">
                {MODALITY_BARS.map((m) => {
                  const isActive = m.id === activeModality?.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className="enlighten-match-row"
                      data-active={isActive}
                      aria-pressed={isActive}
                      onMouseEnter={() => setActiveModalityId(m.id)}
                      onFocus={() => setActiveModalityId(m.id)}
                      onClick={() => setActiveModalityId(m.id)}
                    >
                      <span className="enlighten-match-key">{m.key}</span>
                      <span className="enlighten-match-track">
                        <span className="enlighten-match-fill" style={{ width: `${m.pct}%` }} />
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="enlighten-match-caption">{activeModality?.scope}</div>
            </div>
          </div>
        </div>
      </article>

      {/* Capability 04: Zero-PII Gate Matrix (3x4 Interactive Cell-Level Verification Grid) */}
      <article
        ref={(el) => {
          panelRefs.current[3] = el;
        }}
        data-cap-panel="3"
        data-overview-deck="cap-matrix"
        className="enlighten-cap-row"
      >
        <div className="enlighten-cap-copy">
          <h4>Zero-PII Gate Matrix</h4>
          <p>
            Enforce action-scoped human tokens down to each individual endpoint while keeping
            assistive keyboard users unblocked. Hover or select any verification cell to inspect the
            live gate decision.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('centre-search')}
            className="enlighten-link-btn overview-magnetic-btn"
          >
            <ActionArrow />
            <span>Test Scraper Protection</span>
          </button>
        </div>

        <div className="enlighten-cap-visual bench-spotlight-surface">
          <div className="enlighten-access-wrap">
            <div className="enlighten-access-grid" role="group" aria-label="Endpoint gate cells">
              {GATE_MATRIX_CELLS.map((cell) => {
                const isSelected = cell.id === activeCell?.id;
                return (
                  <button
                    key={cell.id}
                    type="button"
                    className="enlighten-access-cell"
                    data-state={cell.state}
                    data-selected={isSelected}
                    aria-pressed={isSelected}
                    onMouseEnter={() => setActiveCellId(cell.id)}
                    onFocus={() => setActiveCellId(cell.id)}
                    onClick={() => setActiveCellId(cell.id)}
                  >
                    <svg
                      className="enlighten-cell-icon"
                      viewBox="0 0 14 14"
                      fill="none"
                      aria-hidden="true"
                    >
                      {cell.state === 'blocked' ? (
                        <>
                          <circle cx="7" cy="7" r="5.2" stroke="currentColor" strokeWidth="1.3" />
                          <line
                            x1="3.4"
                            y1="10.6"
                            x2="10.6"
                            y2="3.4"
                            stroke="currentColor"
                            strokeWidth="1.3"
                          />
                        </>
                      ) : (
                        <>
                          <rect
                            x="2.8"
                            y="6.2"
                            width="8.4"
                            height="5.6"
                            rx="1.2"
                            stroke="currentColor"
                            strokeWidth="1.3"
                          />
                          <path
                            d="M4.6 6.2V4.5C4.6 3.2 5.65 2.2 7 2.2C8.35 2.2 9.4 3.2 9.4 4.5V6.2"
                            stroke="currentColor"
                            strokeWidth="1.3"
                          />
                        </>
                      )}
                    </svg>
                    <span>{cell.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="bench-vector-readout">{activeCell?.detail}</div>
          </div>
        </div>
      </article>
    </section>
  );
}
