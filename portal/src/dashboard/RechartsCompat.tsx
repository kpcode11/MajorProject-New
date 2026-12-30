/**
 * High-Craft Observability SVG Chart Engine (`RechartsCompat.tsx`).
 *
 * Designed after Datadog Distribution Widgets, Stripe Radar Threshold Histograms,
 * and Linear Analytics:
 *  - Guaranteed unique integer Y-axis ticks (never duplicates `0, 0, 1, 1, 1`).
 *  - Shaded background Policy Threshold Zones (`ALLOW ZONE` / `STEP-UP ZONE` / `DENY ZONE`)
 *    whenever policy `ReferenceLine` cutoffs are supplied, so even low/zero-event states
 *    render as a clear, authoritative risk policy instrument.
 *  - Vertical gradient bar fills with crisp 1.5px specular top caps and resting baseline slots.
 *  - Interactive vertical crosshair + dynamically positioned floating telemetry tooltip card
 *    with per-series counts and percentage shares (`tabular-nums`).
 */
import {
  Children,
  isValidElement,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';

export interface ResponsiveContainerProps {
  width?: string | number;
  height?: number;
  children: ReactNode;
}

export function ResponsiveContainer({
  width = '100%',
  children,
}: ResponsiveContainerProps): ReactNode {
  return (
    <div
      className="bench-chart-wrap"
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
      }}
    >
      {children}
    </div>
  );
}

export interface BarProps {
  dataKey: string;
  name?: string;
  fill?: string;
  stackId?: string;
}

export function Bar(_props: BarProps): ReactNode {
  void _props;
  return null;
}

export interface XAxisProps {
  dataKey: string;
}

export function XAxis(_props: XAxisProps): ReactNode {
  void _props;
  return null;
}

export interface YAxisProps {
  allowDecimals?: boolean;
}

export function YAxis(_props: YAxisProps): ReactNode {
  void _props;
  return null;
}

export interface CartesianGridProps {
  strokeDasharray?: string;
}

export function CartesianGrid(_props: CartesianGridProps): ReactNode {
  void _props;
  return null;
}

export function Tooltip(): ReactNode {
  return null;
}

export function Legend(): ReactNode {
  return null;
}

export interface ReferenceLineProps {
  x?: number | string;
  label?: string;
  stroke?: string;
  strokeDasharray?: string;
}

export function ReferenceLine(_props: ReferenceLineProps): ReactNode {
  void _props;
  return null;
}

export interface BarChartProps {
  data: ReadonlyArray<Record<string, unknown>>;
  width?: number;
  height?: number;
  ariaLabel?: string;
  testId?: string;
  children?: ReactNode;
}

/**
 * Compute clean, strictly increasing integer axis ticks (e.g. [0, 1, 2, 3, 4] or [0, 5, 10, 15, 20]).
 */
function computeNiceIntegerTicks(rawMax: number): { ceiling: number; ticks: number[] } {
  if (rawMax <= 4) {
    return { ceiling: 4, ticks: [0, 1, 2, 3, 4] };
  }
  const roughStep = rawMax / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const norm = roughStep / mag;
  let niceStep = mag;
  if (norm > 5) niceStep = 10 * mag;
  else if (norm > 2) niceStep = 5 * mag;
  else if (norm > 1) niceStep = 2 * mag;
  niceStep = Math.max(1, Math.round(niceStep));
  const ceiling = niceStep * 4;
  return {
    ceiling,
    ticks: [0, niceStep, niceStep * 2, niceStep * 3, ceiling],
  };
}

export function BarChart({
  data,
  width = 620,
  height = 228,
  ariaLabel = 'Bar chart',
  testId,
  children,
}: BarChartProps): ReactNode {
  const chartUid = useId().replace(/:/g, '');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const bars: BarProps[] = [];
  const refLines: ReferenceLineProps[] = [];
  let xKey = 'label';
  let hasTooltip = false;

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<Record<string, unknown>>;
    if (el.type === Bar) {
      bars.push(el.props as unknown as BarProps);
    } else if (el.type === ReferenceLine) {
      refLines.push(el.props as unknown as ReferenceLineProps);
    } else if (el.type === XAxis && typeof el.props.dataKey === 'string') {
      xKey = el.props.dataKey;
    } else if (el.type === Tooltip) {
      hasTooltip = true;
    }
  });

  const padLeft = 42;
  const padRight = 18;
  const padTop = 32;
  const padBottom = 36;
  const plotW = Math.max(120, width - padLeft - padRight);
  const plotH = Math.max(90, height - padTop - padBottom);

  const rowTotals = data.map((row) => {
    if (bars.some((b) => b.stackId)) {
      return bars.reduce((acc, b) => acc + Math.max(0, Number(row[b.dataKey] ?? 0)), 0);
    }
    return Math.max(0, ...bars.map((b) => Math.max(0, Number(row[b.dataKey] ?? 0))));
  });
  const grandTotal = rowTotals.reduce((a, b) => a + b, 0);
  const rawMax = Math.max(0, ...rowTotals);
  const { ceiling: yMax, ticks: yTicks } = computeNiceIntegerTicks(rawMax);

  const slotW = data.length > 0 ? plotW / data.length : plotW;
  const barW = Math.max(10, Math.min(48, slotW * 0.64));

  // Detect pair of [0..1] policy reference cutoffs to shade background threshold zones
  const numericRefs = refLines
    .map((r) => (typeof r.x === 'number' ? r.x : Number(r.x)))
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 1)
    .sort((a, b) => a - b);
  const allowCutoff = numericRefs.length >= 2 ? numericRefs[0] : undefined;
  const denyCutoff = numericRefs.length >= 2 ? numericRefs[1] : undefined;

  const hoveredRow =
    hoveredIndex !== null && hoveredIndex >= 0 && hoveredIndex < data.length
      ? data[hoveredIndex]
      : undefined;
  const hoveredRowTotal =
    hoveredRow !== undefined
      ? bars.reduce((acc, b) => acc + Math.max(0, Number(hoveredRow[b.dataKey] ?? 0)), 0)
      : 0;
  const tooltipAlignLeft = hoveredIndex !== null && hoveredIndex >= data.length / 2;

  return (
    <figure style={{ margin: 0, position: 'relative' }}>
      {hasTooltip && hoveredRow && (
        <div
          className="bench-chart-tooltip"
          style={tooltipAlignLeft ? { left: '14px' } : { right: '14px' }}
          aria-hidden="true"
        >
          <div className="bench-chart-tooltip-title">
            <span>{String(hoveredRow[xKey] ?? '')}</span>
            <span>total: {hoveredRowTotal}</span>
          </div>
          {bars.map((b) => {
            const val = Math.max(0, Number(hoveredRow[b.dataKey] ?? 0));
            const pct =
              hoveredRowTotal > 0 ? `${((val / hoveredRowTotal) * 100).toFixed(0)}%` : '0%';
            return (
              <div key={b.dataKey} className="bench-chart-tooltip-row">
                <span className="bench-chart-tooltip-key">
                  <span
                    className="bench-chart-swatch"
                    style={{
                      width: '8px',
                      height: '8px',
                      backgroundColor: b.fill ?? 'var(--status-allow-chart)',
                    }}
                  />
                  {b.name ?? b.dataKey}
                </span>
                <strong>
                  {val} ({pct})
                </strong>
              </div>
            );
          })}
        </div>
      )}

      <svg
        role="img"
        aria-label={ariaLabel}
        data-testid={testId}
        viewBox={`0 0 ${width} ${height}`}
        onMouseLeave={() => setHoveredIndex(null)}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          fontFamily: 'var(--p-font-sans)',
        }}
      >
        <defs>
          {bars.map((b, idx) => {
            const baseFill = b.fill ?? 'var(--status-allow-chart)';
            return (
              <linearGradient
                key={b.dataKey}
                id={`${chartUid}-bar-${idx}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={baseFill} stopOpacity="0.96" />
                <stop offset="100%" stopColor={baseFill} stopOpacity="0.68" />
              </linearGradient>
            );
          })}
        </defs>

        {/* Datadog / Stripe Radar Background Policy Threshold Zones */}
        {allowCutoff !== undefined && denyCutoff !== undefined && (
          <g aria-hidden="true">
            <rect
              x={padLeft}
              y={padTop}
              width={allowCutoff * plotW}
              height={plotH}
              fill="var(--status-allow-chart)"
              fillOpacity="0.06"
            />
            <rect
              x={padLeft + allowCutoff * plotW}
              y={padTop}
              width={Math.max(0, (denyCutoff - allowCutoff) * plotW)}
              height={plotH}
              fill="var(--status-challenge-chart)"
              fillOpacity="0.05"
            />
            <rect
              x={padLeft + denyCutoff * plotW}
              y={padTop}
              width={Math.max(0, (1 - denyCutoff) * plotW)}
              height={plotH}
              fill="var(--status-deny-chart)"
              fillOpacity="0.06"
            />
          </g>
        )}

        {/* Horizontal Gridlines & Clean Integer Y-Axis Ticks */}
        {yTicks.map((tickVal) => {
          const frac = yMax > 0 ? tickVal / yMax : 0;
          const y = padTop + plotH * (1 - frac);
          const isBaseline = tickVal === 0;
          return (
            <g key={tickVal}>
              <line
                x1={padLeft}
                y1={y}
                x2={padLeft + plotW}
                y2={y}
                stroke={isBaseline ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeWidth={isBaseline ? 1.2 : 1}
                strokeDasharray={isBaseline ? undefined : '2 3'}
              />
              <text
                x={padLeft - 8}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fill="var(--chart-axis)"
                fontFamily="var(--p-font-mono)"
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        {/* Bar Columns, Resting Baseline Tracks & Interactive Crosshair */}
        {data.map((row, idx) => {
          const slotX = padLeft + idx * slotW;
          const cx = slotX + slotW / 2;
          const xStart = cx - barW / 2;
          const labelStr = String(row[xKey] ?? idx);
          let stackedHeight = 0;
          const isHovered = hoveredIndex === idx;

          return (
            <g key={labelStr} onMouseEnter={() => setHoveredIndex(idx)}>
              {/* Interactive Hover Band + Vertical Crosshair */}
              <rect
                x={slotX + 1}
                y={padTop}
                width={Math.max(4, slotW - 2)}
                height={plotH}
                fill={isHovered ? 'var(--chart-slot-hover)' : 'transparent'}
                rx={3}
              />
              {isHovered && (
                <line
                  x1={cx}
                  y1={padTop}
                  x2={cx}
                  y2={padTop + plotH}
                  stroke="var(--border-strong)"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                />
              )}

              {/* Subtle 2px Resting Slot Tick so 0-count bins still read as an engineered scale */}
              <rect
                x={xStart}
                y={padTop + plotH - 2}
                width={barW}
                height={2}
                fill="var(--border-hairline)"
                rx={1}
              />

              <g
                className="bench-svg-bar-col"
                style={{
                  transformOrigin: `${cx}px ${padTop + plotH}px`,
                }}
              >
                {bars.map((bar, bIdx) => {
                  const rawVal = Math.max(0, Number(row[bar.dataKey] ?? 0));
                  if (rawVal <= 0) return null;
                  const h = Math.max(3, (rawVal / yMax) * plotH);
                  const gradFill = `url(#${chartUid}-bar-${bIdx})`;
                  const capStroke = bar.fill ?? 'var(--status-allow-chart)';

                  if (bar.stackId) {
                    const y = padTop + plotH - stackedHeight - h;
                    stackedHeight += h;
                    return (
                      <g key={bar.dataKey}>
                        <rect
                          x={xStart}
                          y={y}
                          width={barW}
                          height={Math.max(0, h)}
                          fill={gradFill}
                          rx={2.5}
                        >
                          <title>{`${labelStr} | ${bar.name ?? bar.dataKey}: ${rawVal}`}</title>
                        </rect>
                        <line
                          x1={xStart + 1}
                          y1={y + 0.75}
                          x2={xStart + barW - 1}
                          y2={y + 0.75}
                          stroke={capStroke}
                          strokeWidth={1.5}
                        />
                      </g>
                    );
                  }

                  const singleW = barW / Math.max(1, bars.length);
                  const y = padTop + plotH - h;
                  const bx = xStart + bIdx * singleW;
                  const bw = Math.max(4, singleW - 2);
                  return (
                    <g key={bar.dataKey}>
                      <rect
                        x={bx}
                        y={y}
                        width={bw}
                        height={Math.max(0, h)}
                        fill={gradFill}
                        rx={2.5}
                      >
                        <title>{`${labelStr} | ${bar.name ?? bar.dataKey}: ${rawVal}`}</title>
                      </rect>
                      <line
                        x1={bx + 1}
                        y1={y + 0.75}
                        x2={bx + bw - 1}
                        y2={y + 0.75}
                        stroke={capStroke}
                        strokeWidth={1.5}
                      />
                    </g>
                  );
                })}
              </g>

              <text
                x={cx}
                y={padTop + plotH + 18}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={isHovered ? '700' : '500'}
                fill={isHovered ? 'var(--ink-primary)' : 'var(--chart-axis)'}
                fontFamily="var(--p-font-mono)"
              >
                {labelStr}
              </text>
            </g>
          );
        })}

        {/* Policy Threshold Reference Lines with Pill Callouts */}
        {refLines.map((rl, idx) => {
          const numX = typeof rl.x === 'number' ? rl.x : Number(rl.x);
          const clampedX = Number.isFinite(numX) ? Math.max(0, Math.min(1, numX)) : 0.5;
          const xCoord = padLeft + clampedX * plotW;
          const stroke = rl.stroke ?? 'var(--ink-primary)';
          const alignLeftOfLine = clampedX >= 0.68;
          const badgeY = padTop - 22 + idx * 2;
          return (
            <g key={`${rl.label ?? 'ref'}-${idx}`} data-testid={`threshold-line-${idx}`}>
              <line
                x1={xCoord}
                y1={padTop - 6}
                x2={xCoord}
                y2={padTop + plotH}
                stroke={stroke}
                strokeWidth={1.75}
                strokeDasharray={rl.strokeDasharray ?? '4 3'}
              />
              <polygon
                points={`${xCoord - 3.5},${padTop - 6} ${xCoord + 3.5},${padTop - 6} ${xCoord},${padTop}`}
                fill={stroke}
              />
              {rl.label && (
                <text
                  x={alignLeftOfLine ? xCoord - 6 : xCoord + 6}
                  y={badgeY + 12}
                  textAnchor={alignLeftOfLine ? 'end' : 'start'}
                  fontSize="10.5"
                  fontWeight="600"
                  fill={stroke}
                  fontFamily="var(--p-font-mono)"
                >
                  {rl.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Clean Zero-Event Telemetry Watermark when dataset is empty */}
        {grandTotal === 0 && (
          <g aria-hidden="true">
            <rect
              x={padLeft + plotW / 2 - 148}
              y={padTop + plotH / 2 - 15}
              width={296}
              height={30}
              rx={5}
              fill="var(--bg-surface)"
              stroke="var(--border-hairline)"
            />
            <text
              x={padLeft + plotW / 2}
              y={padTop + plotH / 2 + 4}
              textAnchor="middle"
              fontSize="11"
              fill="var(--ink-muted)"
              fontFamily="var(--p-font-mono)"
            >
              0 events in window (awaiting live traffic)
            </text>
          </g>
        )}
      </svg>

      {bars.length > 0 && (
        <div className="bench-chart-legend">
          {bars.map((b) => (
            <span key={b.dataKey} className="bench-chart-legend-item">
              <span
                className="bench-chart-swatch"
                style={{ backgroundColor: b.fill ?? 'var(--status-allow-chart)' }}
                aria-hidden="true"
              />
              <span>{b.name ?? b.dataKey}</span>
            </span>
          ))}
        </div>
      )}
    </figure>
  );
}
