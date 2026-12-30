/**
 * Gesture-Driven Policy Threshold What-If Simulator (`PolicySimulatorDeck.tsx`).
 *
 * Implements direct manipulation (`setPointerCapture` 1:1 drag handles on an interactive
 * Catmull-Rom SVG spline density curve) + synchronized accessible `<input type="range">`
 * sliders so analysts can test how shifting `allow_below` and `deny_at_or_above` reshapes
 * projected Allow, Step-Up Challenge, and Deny volumes across the live `scores.bins` data.
 */
import {
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import type { ThreatManifoldBin } from './ThreatManifold3D.js';

export interface PolicySimulatorDeckProps {
  bins: ReadonlyArray<ThreatManifoldBin>;
  canonicalAllow: number;
  canonicalDeny: number;
  simAllow: number;
  simDeny: number;
  onChangeThresholds: (allow: number, deny: number) => void;
  onResetCanonical: () => void;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Build a smooth cubic Bezier SVG path through (x, y) points. */
function buildSmoothCurvePath(pts: ReadonlyArray<{ x: number; y: number }>): string {
  const first = pts[0];
  if (!first) return '';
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

export function PolicySimulatorDeck({
  bins,
  canonicalAllow,
  canonicalDeny,
  simAllow,
  simDeny,
  onChangeThresholds,
  onResetCanonical,
}: PolicySimulatorDeckProps): ReactNode {
  const svgRef = useRef<SVGSVGElement>(null);
  const [draggingHandle, setDraggingHandle] = useState<'allow' | 'deny' | null>(null);

  const padL = 36;
  const padR = 20;
  const padT = 24;
  const padB = 30;
  const svgW = 680;
  const svgH = 178;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const baseY = padT + plotH;

  const { curvePath, areaPath, projected } = useMemo(() => {
    const safeBins =
      bins.length > 0
        ? bins
        : Array.from({ length: 10 }, (_, idx) => ({
            bin_start: idx * 0.1,
            bin_end: (idx + 1) * 0.1,
            count: 0,
            allow: 0,
            challenge: 0,
            deny: 0,
          }));

    const totalEvents = safeBins.reduce((acc, b) => acc + b.count, 0);
    // When live count is 0, show a reference bimodal telemetry envelope labeled clearly as 0 events
    const densities = safeBins.map((b, idx) =>
      totalEvents > 0 ? b.count : ([18, 12, 5, 3, 2, 2, 3, 4, 7, 11][idx] ?? 3),
    );
    const maxD = Math.max(1, ...densities);

    const pts = densities.map((val, idx) => {
      const centerScore = (idx + 0.5) / safeBins.length;
      return {
        x: padL + centerScore * plotW,
        y: baseY - (val / maxD) * (plotH - 14),
      };
    });
    const anchoredPts = [
      { x: padL, y: pts[0]?.y ?? baseY },
      ...pts,
      { x: padL + plotW, y: pts[pts.length - 1]?.y ?? baseY },
    ];

    const cPath = buildSmoothCurvePath(anchoredPts);
    const aPath = `${cPath} L ${(padL + plotW).toFixed(1)} ${baseY} L ${padL} ${baseY} Z`;

    // Interpolate projected counts across the 10 bins against simAllow & simDeny
    let projAllow = 0;
    let projChallenge = 0;
    let projDeny = 0;

    for (const b of safeBins) {
      if (b.count <= 0) continue;
      const span = Math.max(0.0001, b.bin_end - b.bin_start);
      const allowOverlap = clamp((Math.min(b.bin_end, simAllow) - b.bin_start) / span, 0, 1);
      const denyOverlap = clamp((b.bin_end - Math.max(b.bin_start, simDeny)) / span, 0, 1);
      const challengeOverlap = Math.max(0, 1 - allowOverlap - denyOverlap);

      projAllow += b.count * allowOverlap;
      projChallenge += b.count * challengeOverlap;
      projDeny += b.count * denyOverlap;
    }

    const denom = Math.max(1, totalEvents);
    return {
      curvePath: cPath,
      areaPath: aPath,
      projected: {
        totalEvents,
        allowCount: Math.round(projAllow),
        challengeCount: Math.round(projChallenge),
        denyCount: Math.round(projDeny),
        allowPct: totalEvents > 0 ? (projAllow / denom) * 100 : simAllow * 100,
        challengePct: totalEvents > 0 ? (projChallenge / denom) * 100 : (simDeny - simAllow) * 100,
        denyPct: totalEvents > 0 ? (projDeny / denom) * 100 : (1 - simDeny) * 100,
      },
    };
  }, [baseY, bins, plotH, plotW, simAllow, simDeny]);

  const clientXToScore = (clientX: number): number => {
    const svg = svgRef.current;
    if (!svg) return 0.5;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return 0.5;
    const svgX = ((clientX - rect.left) / rect.width) * svgW;
    return clamp((svgX - padL) / plotW, 0.02, 0.98);
  };

  const startDrag =
    (which: 'allow' | 'deny') =>
    (e: ReactPointerEvent<SVGGElement>): void => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      setDraggingHandle(which);
    };

  const moveDrag =
    (which: 'allow' | 'deny') =>
    (e: ReactPointerEvent<SVGGElement>): void => {
      if (draggingHandle !== which) return;
      const raw = Number(clientXToScore(e.clientX).toFixed(2));
      if (which === 'allow') {
        onChangeThresholds(clamp(raw, 0.04, Number((simDeny - 0.06).toFixed(2))), simDeny);
      } else {
        onChangeThresholds(simAllow, clamp(raw, Number((simAllow + 0.06).toFixed(2)), 0.96));
      }
    };

  const endDrag = (e: ReactPointerEvent<SVGGElement>): void => {
    if (draggingHandle !== null) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore release errors */
      }
      setDraggingHandle(null);
    }
  };

  const allowX = padL + simAllow * plotW;
  const denyX = padL + simDeny * plotW;
  const isModified =
    Math.abs(simAllow - canonicalAllow) > 0.004 || Math.abs(simDeny - canonicalDeny) > 0.004;

  return (
    <section
      aria-labelledby="view-policy-sim-heading"
      data-scroll-deck="policy-sim"
      className="bench-panel bench-spotlight-surface"
    >
      <div className="bench-section-head">
        <div>
          <h3 id="view-policy-sim-heading" className="bench-section-title">
            Interactive Policy Threshold What-If Simulator (Gesture &amp; Vector Physics)
          </h3>
          <p className="bench-section-caption">
            Drag the vertical vector cutoffs directly on the density curve (or adjust the sliders)
            to preview projected Allow, Step-Up Challenge, and Deny splits and move the 3D shader
            hyperplanes in real time.
          </p>
        </div>

        <div className="bench-controls-inline">
          {isModified && (
            <span className="bench-pill" data-tone="challenge">
              what-if sandbox active
            </span>
          )}
          <button type="button" onClick={onResetCanonical} className="bench-btn-secondary">
            Snap to Active Preset ({canonicalAllow.toFixed(2)} / {canonicalDeny.toFixed(2)})
          </button>
        </div>
      </div>

      <div className="bench-policy-grid">
        {/* Draggable Vector Spline Density Canvas */}
        <div className="bench-policy-canvas-wrap">
          <svg
            ref={svgRef}
            role="img"
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="bench-policy-svg"
            aria-label="Interactive risk density curve with draggable allow and deny threshold handles"
          >
            <defs>
              <clipPath id="sim-clip-allow">
                <rect x={padL} y={padT} width={Math.max(0, allowX - padL)} height={plotH} />
              </clipPath>
              <clipPath id="sim-clip-challenge">
                <rect x={allowX} y={padT} width={Math.max(0, denyX - allowX)} height={plotH} />
              </clipPath>
              <clipPath id="sim-clip-deny">
                <rect x={denyX} y={padT} width={Math.max(0, padL + plotW - denyX)} height={plotH} />
              </clipPath>
            </defs>

            {/* Baseline & Subtle Quarter Ticks */}
            {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
              const tx = padL + tick * plotW;
              return (
                <g key={tick}>
                  <line
                    x1={tx}
                    y1={padT}
                    x2={tx}
                    y2={baseY}
                    stroke="var(--chart-grid)"
                    strokeDasharray="2 3"
                  />
                  <text
                    x={tx}
                    y={baseY + 18}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill="var(--chart-axis)"
                    fontFamily="var(--p-font-mono)"
                  >
                    {tick.toFixed(2)}
                  </text>
                </g>
              );
            })}
            <line
              x1={padL}
              y1={baseY}
              x2={padL + plotW}
              y2={baseY}
              stroke="var(--border-strong)"
              strokeWidth="1.2"
            />

            {/* Tri-Zone Clipped Spline Area Fills */}
            <path
              d={areaPath}
              clipPath="url(#sim-clip-allow)"
              fill="var(--status-allow-chart)"
              fillOpacity="0.22"
            />
            <path
              d={areaPath}
              clipPath="url(#sim-clip-challenge)"
              fill="var(--status-challenge-chart)"
              fillOpacity="0.2"
            />
            <path
              d={areaPath}
              clipPath="url(#sim-clip-deny)"
              fill="var(--status-deny-chart)"
              fillOpacity="0.24"
            />

            {/* Smooth Spline Stroke */}
            <path
              d={curvePath}
              fill="none"
              stroke="var(--ink-primary)"
              strokeOpacity="0.72"
              strokeWidth="2"
            />

            {/* Draggable Allow Handle */}
            <g
              className="bench-drag-handle"
              onPointerDown={startDrag('allow')}
              onPointerMove={moveDrag('allow')}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <rect
                x={allowX - 14}
                y={padT - 8}
                width={28}
                height={plotH + 14}
                fill="transparent"
              />
              <line
                x1={allowX}
                y1={padT - 4}
                x2={allowX}
                y2={baseY}
                stroke="var(--status-allow-chart)"
                strokeWidth="2.4"
              />
              <rect
                x={allowX - 24}
                y={padT - 14}
                width={48}
                height={18}
                rx={4}
                fill="var(--status-allow-chart)"
              />
              <text
                x={allowX}
                y={padT - 2}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#ffffff"
                fontFamily="var(--p-font-mono)"
              >
                {simAllow.toFixed(2)}
              </text>
            </g>

            {/* Draggable Deny Handle */}
            <g
              className="bench-drag-handle"
              onPointerDown={startDrag('deny')}
              onPointerMove={moveDrag('deny')}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <rect x={denyX - 14} y={padT - 8} width={28} height={plotH + 14} fill="transparent" />
              <line
                x1={denyX}
                y1={padT - 4}
                x2={denyX}
                y2={baseY}
                stroke="var(--status-deny-chart)"
                strokeWidth="2.4"
              />
              <rect
                x={denyX - 24}
                y={padT - 14}
                width={48}
                height={18}
                rx={4}
                fill="var(--status-deny-chart)"
              />
              <text
                x={denyX}
                y={padT - 2}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#ffffff"
                fontFamily="var(--p-font-mono)"
              >
                {simDeny.toFixed(2)}
              </text>
            </g>
          </svg>
        </div>

        {/* Accessible Range Controls + Live Projected Impact Readout */}
        <div className="bench-policy-readout">
          <div className="bench-slider-field">
            <div className="bench-slider-row">
              <label htmlFor="sim-allow-range" className="bench-label">
                Frictionless Allow Cutoff
              </label>
              <span className="bench-mono">{simAllow.toFixed(2)}</span>
            </div>
            <input
              id="sim-allow-range"
              type="range"
              min="0.04"
              max="0.90"
              step="0.01"
              value={simAllow}
              onChange={(e) => {
                const v = Number(e.target.value);
                onChangeThresholds(clamp(v, 0.04, Number((simDeny - 0.06).toFixed(2))), simDeny);
              }}
              className="bench-range-input"
            />
          </div>

          <div className="bench-slider-field">
            <div className="bench-slider-row">
              <label htmlFor="sim-deny-range" className="bench-label">
                Automated Deny Cutoff
              </label>
              <span className="bench-mono">{simDeny.toFixed(2)}</span>
            </div>
            <input
              id="sim-deny-range"
              type="range"
              min="0.10"
              max="0.96"
              step="0.01"
              value={simDeny}
              onChange={(e) => {
                const v = Number(e.target.value);
                onChangeThresholds(simAllow, clamp(v, Number((simAllow + 0.06).toFixed(2)), 0.96));
              }}
              className="bench-range-input"
            />
          </div>

          <div className="bench-projected-strip">
            <div className="bench-projected-cell">
              <span className="bench-kpi-label">Projected Allow</span>
              <strong className="bench-split-allow bench-mono">
                {projected.totalEvents > 0
                  ? `${projected.allowCount} (${projected.allowPct.toFixed(1)}%)`
                  : `${projected.allowPct.toFixed(0)}% band`}
              </strong>
            </div>
            <div className="bench-projected-cell">
              <span className="bench-kpi-label">Step-Up Band</span>
              <strong className="bench-split-challenge bench-mono">
                {projected.totalEvents > 0
                  ? `${projected.challengeCount} (${projected.challengePct.toFixed(1)}%)`
                  : `${projected.challengePct.toFixed(0)}% band`}
              </strong>
            </div>
            <div className="bench-projected-cell">
              <span className="bench-kpi-label">Projected Deny</span>
              <strong className="bench-split-deny bench-mono">
                {projected.totalEvents > 0
                  ? `${projected.denyCount} (${projected.denyPct.toFixed(1)}%)`
                  : `${projected.denyPct.toFixed(0)}% band`}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
