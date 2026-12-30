/**
 * Interactive Vector Signal Topology & Per-Session 6-Axis Biomechanical Radar
 * (`InteractiveVectorDeck.tsx`).
 *
 * Left: Multi-modality inference pipeline DAG with animated SVG vector pulse packets and
 *       cursor-interactive node inspection (live ONNX versions, p50/p95 latency, decision rates).
 * Right: Polar hexagonal 6-axis vector radar polygon for the currently selected session
 *        (`selectedDetail`), morphing smoothly when switching sessions and highlighting
 *        individual derived feature axes on pointer hover.
 */
import { useState, type ReactNode } from 'react';
import type { AdminOverviewData, AssessmentDetailData } from '../adminApi.js';

export interface InteractiveVectorDeckProps {
  overview: AdminOverviewData;
  selectedDetail: AssessmentDetailData | null;
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0.08, Math.min(1, v));
}

interface PipelineNodeInfo {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  detail: string;
}

export function InteractiveVectorDeck({
  overview,
  selectedDetail,
}: InteractiveVectorDeckProps): ReactNode {
  const [hoveredNodeId, setHoveredNodeId] = useState<string>('fusion');
  const [hoveredAxisIdx, setHoveredAxisIdx] = useState<number | null>(null);

  const sdkNode: PipelineNodeInfo = {
    id: 'sdk',
    label: 'SDK Ring Buffer',
    sub: '10s bounded RAM',
    x: 68,
    y: 108,
    detail: `Throughput: ${overview.requests_per_minute.toFixed(1)} req/min (${overview.total_assessments} total assessments, 0 chars PII).`,
  };
  const mouseNode: PipelineNodeInfo = {
    id: 'mouse',
    label: 'Mouse LightGBM',
    sub: overview.model_versions.mouse ?? 'offline',
    x: 228,
    y: 44,
    detail: `120 trajectory velocity/curvature/jerk features (${overview.model_versions.mouse ?? 'not loaded'}).`,
  };
  const keyboardNode: PipelineNodeInfo = {
    id: 'keyboard',
    label: 'Keyboard LogReg',
    sub: overview.model_versions.keyboard ?? 'offline',
    x: 228,
    y: 108,
    detail: `31 key-class dwell/flight/rollover features (${overview.model_versions.keyboard ?? 'not loaded'}).`,
  };
  const rulesNode: PipelineNodeInfo = {
    id: 'rules',
    label: '13 Integrity Rules',
    sub: 'R01 to R13',
    x: 228,
    y: 172,
    detail: 'Deterministic WebDriver, untrusted-event, and replay nonce checks.',
  };
  const fusionNode: PipelineNodeInfo = {
    id: 'fusion',
    label: 'Fusion Calibrator',
    sub: `${overview.latency_ms.p50.toFixed(2)} ms p50`,
    x: 392,
    y: 108,
    detail: `Stacked meta-scorer (${overview.model_versions.fusion ?? 'v1'}) | mean ${overview.latency_ms.mean.toFixed(2)} ms, p95 ${overview.latency_ms.p95.toFixed(2)} ms.`,
  };
  const verdictNode: PipelineNodeInfo = {
    id: 'verdict',
    label: 'Token Verdict Gate',
    sub: `${(overview.decision_rates.allow * 100).toFixed(0)}%A / ${(overview.decision_rates.deny * 100).toFixed(0)}%D`,
    x: 534,
    y: 108,
    detail: `Allow ${overview.decisions.allow} | Challenge ${overview.decisions.challenge} | Deny ${overview.decisions.deny}.`,
  };

  const nodes: ReadonlyArray<PipelineNodeInfo> = [
    sdkNode,
    mouseNode,
    keyboardNode,
    rulesNode,
    fusionNode,
    verdictNode,
  ];

  const edges: ReadonlyArray<{ from: PipelineNodeInfo; to: PipelineNodeInfo }> = [
    { from: sdkNode, to: mouseNode },
    { from: sdkNode, to: keyboardNode },
    { from: sdkNode, to: rulesNode },
    { from: mouseNode, to: fusionNode },
    { from: keyboardNode, to: fusionNode },
    { from: rulesNode, to: fusionNode },
    { from: fusionNode, to: verdictNode },
  ];

  const activeNode = nodes.find((n) => n.id === hoveredNodeId) ?? fusionNode;

  // Derive 6 normalized [0..1] radar axes from the currently inspected session
  const featMap: Record<string, number> = {
    ...(selectedDetail?.mouse_kinematics ?? {}),
    ...(selectedDetail?.keyboard_kinematics ?? {}),
  };
  if (selectedDetail?.features) {
    for (const [k, v] of Object.entries(selectedDetail.features)) {
      if (typeof v === 'number') {
        const stripped = k.replace(/^(mouse:|keyboard:)/, '');
        featMap[stripped] = v;
      }
    }
  }

  const rulesPenalty = selectedDetail ? Math.min(1, selectedDetail.rules_fired.length * 0.35) : 0;
  const mouseRisk = selectedDetail?.sub_scores?.mouse_score ?? selectedDetail?.score ?? 0.12;
  const kbRisk = selectedDetail?.sub_scores?.keyboard_score ?? selectedDetail?.score ?? 0.12;

  const radarAxes = [
    {
      label: 'Path Organicism',
      norm: clamp01(
        featMap.straightness_mean !== undefined
          ? 1.12 - Math.abs(featMap.straightness_mean - 0.82) * 2.2
          : 1 - mouseRisk * 0.85,
      ),
      raw:
        featMap.straightness_mean !== undefined
          ? featMap.straightness_mean.toFixed(3)
          : `${((1 - mouseRisk) * 100).toFixed(0)}%`,
    },
    {
      label: 'Speed Variance',
      norm: clamp01(
        featMap.speed_std_mean !== undefined
          ? Math.min(1, featMap.speed_std_mean / 320)
          : 0.85 - mouseRisk * 0.65,
      ),
      raw:
        featMap.speed_std_mean !== undefined
          ? `${featMap.speed_std_mean.toFixed(1)} px/s`
          : 'derived',
    },
    {
      label: 'Micro-Curvature',
      norm: clamp01(
        featMap.curvature_mean_abs_mean !== undefined
          ? Math.min(1, featMap.curvature_mean_abs_mean * 18)
          : 0.82 - mouseRisk * 0.7,
      ),
      raw:
        featMap.curvature_mean_abs_mean !== undefined
          ? featMap.curvature_mean_abs_mean.toFixed(4)
          : 'derived',
    },
    {
      label: 'Dwell Naturalness',
      norm: clamp01(
        featMap.dwell_std !== undefined
          ? Math.min(1, featMap.dwell_std / 32)
          : 0.88 - kbRisk * 0.72,
      ),
      raw: featMap.dwell_std !== undefined ? `${featMap.dwell_std.toFixed(1)} ms` : 'derived',
    },
    {
      label: 'Flight Cadence',
      norm: clamp01(
        featMap.flight_std !== undefined
          ? Math.min(1, featMap.flight_std / 55)
          : 0.84 - kbRisk * 0.68,
      ),
      raw: featMap.flight_std !== undefined ? `${featMap.flight_std.toFixed(1)} ms` : 'derived',
    },
    {
      label: 'Env Integrity',
      norm: clamp01(1 - rulesPenalty),
      raw: selectedDetail ? `${13 - selectedDetail.rules_fired.length}/13 pass` : '13/13 pass',
    },
  ];

  const cx = 164;
  const cy = 114;
  const maxR = 68;

  const polarPoint = (idx: number, radiusFrac: number): { x: number; y: number } => {
    const angle = -Math.PI / 2 + (idx * Math.PI * 2) / radarAxes.length;
    return {
      x: cx + Math.cos(angle) * maxR * radiusFrac,
      y: cy + Math.sin(angle) * maxR * radiusFrac,
    };
  };

  const polygonPoints = radarAxes
    .map((ax, idx) => {
      const p = polarPoint(idx, ax.norm);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const radarColor =
    selectedDetail?.decision === 'deny'
      ? 'var(--status-deny-chart)'
      : selectedDetail?.decision === 'challenge'
        ? 'var(--status-challenge-chart)'
        : 'var(--status-allow-chart)';

  return (
    <div className="bench-two-col" data-scroll-deck="vectors">
      {/* Left: Interactive Multi-Modality Signal Pipeline Vector Topology */}
      <section
        aria-labelledby="view-signal-topology-heading"
        className="bench-panel bench-spotlight-surface"
      >
        <div className="bench-section-head">
          <div>
            <h3 id="view-signal-topology-heading" className="bench-section-title">
              Live Signal Pipeline Topology (Interactive Vector Graph)
            </h3>
            <p className="bench-section-caption">
              Hover any stage node to inspect real-time ONNX inference telemetry and conduit flow.
            </p>
          </div>
          <span className="bench-pill" data-tone="allow">
            {activeNode.label}
          </span>
        </div>

        <div className="bench-vector-stage">
          <svg
            role="img"
            viewBox="0 0 604 216"
            className="bench-topology-svg"
            aria-label="BotGuard multi-modality inference pipeline vector graph"
          >
            {/* Cubic Bezier Signal Conduits + Animated Pulse Stream */}
            {edges.map((edge, idx) => {
              const x1 = edge.from.x + 48;
              const y1 = edge.from.y;
              const x2 = edge.to.x - 48;
              const y2 = edge.to.y;
              const midX = (x1 + x2) / 2;
              const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
              const isHighlighted = hoveredNodeId === edge.from.id || hoveredNodeId === edge.to.id;
              return (
                <g key={idx}>
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeOpacity={isHighlighted ? '0.85' : '0.38'}
                    strokeWidth={isHighlighted ? '2' : '1.3'}
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--status-allow-chart)"
                    strokeWidth={isHighlighted ? '2.2' : '1.5'}
                    strokeDasharray="6 18"
                    className="bench-vector-pulse-line"
                  />
                </g>
              );
            })}

            {/* Interactive Vector Stage Nodes */}
            {nodes.map((node) => {
              const isActive = hoveredNodeId === node.id;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x - 48}, ${node.y - 21})`}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  className="bench-vector-node"
                >
                  <rect
                    width="96"
                    height="42"
                    rx="6"
                    fill={isActive ? 'var(--signal-tint-bg)' : 'var(--bg-surface)'}
                    stroke={isActive ? 'var(--status-allow-chart)' : 'var(--border-strong)'}
                    strokeWidth={isActive ? '1.8' : '1.1'}
                  />
                  <text
                    x="48"
                    y="18"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="var(--ink-primary)"
                    fontFamily="var(--p-font-sans)"
                  >
                    {node.label}
                  </text>
                  <text
                    x="48"
                    y="32"
                    textAnchor="middle"
                    fontSize="8.8"
                    fill="var(--ink-muted)"
                    fontFamily="var(--p-font-mono)"
                  >
                    {node.sub}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="bench-vector-readout bench-mono">{activeNode.detail}</div>
      </section>

      {/* Right: Interactive 6-Axis Biomechanical Session Vector Radar */}
      <section aria-labelledby="view-radar-heading" className="bench-panel bench-spotlight-surface">
        <div className="bench-section-head">
          <div>
            <h3 id="view-radar-heading" className="bench-section-title">
              Biomechanical Signature Radar (6-Axis Polar Vector)
            </h3>
            <p className="bench-section-caption">
              Normalized human-consistency profile for{' '}
              {selectedDetail ? (
                <code>{selectedDetail.id.slice(0, 8)}</code>
              ) : (
                'baseline human reference'
              )}
              . Hover vertices for exact derived kinematics.
            </p>
          </div>
          {selectedDetail && (
            <span
              className="bench-pill"
              data-tone={
                selectedDetail.decision === 'allow'
                  ? 'allow'
                  : selectedDetail.decision === 'challenge'
                    ? 'challenge'
                    : 'deny'
              }
            >
              {selectedDetail.decision} ({selectedDetail.band})
            </span>
          )}
        </div>

        <div className="bench-radar-layout">
          <svg
            role="img"
            viewBox="0 0 328 228"
            className="bench-radar-svg"
            aria-label="Six-axis biomechanical session signature radar"
            onMouseLeave={() => setHoveredAxisIdx(null)}
          >
            {/* Concentric Hexagonal Reference Rings */}
            {[0.33, 0.66, 1.0].map((ring) => {
              const pts = radarAxes
                .map((_, idx) => {
                  const p = polarPoint(idx, ring);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={ring}
                  points={pts}
                  fill="none"
                  stroke="var(--chart-grid)"
                  strokeWidth="1"
                />
              );
            })}

            {/* Radial Spokes & Labels */}
            {radarAxes.map((ax, idx) => {
              const outer = polarPoint(idx, 1.0);
              const labelPt = polarPoint(idx, idx === 0 || idx === 3 ? 1.22 : 1.14);
              const anchor =
                idx === 1 || idx === 2 ? 'start' : idx === 4 || idx === 5 ? 'end' : 'middle';
              return (
                <g key={ax.label}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={outer.x}
                    y2={outer.y}
                    stroke="var(--chart-grid)"
                    strokeWidth="1"
                  />
                  <text
                    x={labelPt.x}
                    y={labelPt.y + 3}
                    textAnchor={anchor}
                    fontSize="8.5"
                    fontWeight={hoveredAxisIdx === idx ? '700' : '500'}
                    fill={hoveredAxisIdx === idx ? 'var(--ink-primary)' : 'var(--chart-axis)'}
                    fontFamily="var(--p-font-mono)"
                  >
                    {ax.label}
                  </text>
                </g>
              );
            })}

            {/* Morphing Session Signature Polygon */}
            <polygon
              points={polygonPoints}
              fill={radarColor}
              fillOpacity="0.2"
              stroke={radarColor}
              strokeWidth="2"
              className="bench-radar-polygon"
            />

            {/* Interactive Vertex Handles */}
            {radarAxes.map((ax, idx) => {
              const p = polarPoint(idx, ax.norm);
              const isHov = hoveredAxisIdx === idx;
              return (
                <g key={ax.label} onMouseEnter={() => setHoveredAxisIdx(idx)}>
                  <circle cx={p.x} cy={p.y} r="11" fill="transparent" />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isHov ? '5' : '3.5'}
                    fill={radarColor}
                    stroke="var(--bg-surface)"
                    strokeWidth="1.4"
                  />
                </g>
              );
            })}
          </svg>

          <div className="bench-radar-legend">
            {radarAxes.map((ax, idx) => (
              <div
                key={ax.label}
                className="bench-radar-row"
                data-active={hoveredAxisIdx === idx}
                onMouseEnter={() => setHoveredAxisIdx(idx)}
                onMouseLeave={() => setHoveredAxisIdx(null)}
              >
                <span className="bench-kv-key">{ax.label}</span>
                <span className="bench-kv-val">{ax.raw}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
