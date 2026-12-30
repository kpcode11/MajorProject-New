/**
 * Declarative Recharts-compatible SVG chart primitives for the Operational Telemetry Bench (P9-02).
 *
 * Provides `ResponsiveContainer`, `BarChart`, `Bar`, `XAxis`, `YAxis`, `CartesianGrid`,
 * `Tooltip`, `ReferenceLine`, and `Legend` components that render deterministic,
 * theme-aware `<svg>` charts in both browsers and `happy-dom` Vitest environments,
 * complete with custom interactive crosshair tooltips and clamped policy reference lines.
 */
import { Children, isValidElement, useState, type ReactElement, type ReactNode } from 'react';

export interface ResponsiveContainerProps {
  width?: string | number;
  height?: number;
  children: ReactNode;
}

export function ResponsiveContainer({
  width = '100%',
  height = 260,
  children,
}: ResponsiveContainerProps): ReactNode {
  return (
    <div
      className="bench-chart-wrap"
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        minHeight: `${height}px`,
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

export function BarChart({
  data,
  width = 780,
  height = 244,
  ariaLabel = 'Bar chart',
  testId,
  children,
}: BarChartProps): ReactNode {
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

  const padLeft = 46;
  const padRight = 26;
  const padTop = 30;
  const padBottom = 42;
  const plotW = Math.max(100, width - padLeft - padRight);
  const plotH = Math.max(80, height - padTop - padBottom);

  const maxTotal = Math.max(
    1,
    ...data.map((row) => {
      if (bars.some((b) => b.stackId)) {
        return bars.reduce((acc, b) => acc + Number(row[b.dataKey] ?? 0), 0);
      }
      return Math.max(0, ...bars.map((b) => Number(row[b.dataKey] ?? 0)));
    }),
  );

  const slotW = data.length > 0 ? plotW / data.length : plotW;
  const barW = Math.max(8, Math.min(44, slotW * 0.62));
  const hoveredRow =
    hoveredIndex !== null && hoveredIndex >= 0 && hoveredIndex < data.length
      ? data[hoveredIndex]
      : undefined;

  return (
    <figure style={{ margin: 0, position: 'relative' }}>
      {hasTooltip && hoveredRow && (
        <div className="bench-chart-tooltip" aria-hidden="true">
          <div className="bench-chart-tooltip-title">
            Bin / Tier: {String(hoveredRow[xKey] ?? '')}
          </div>
          {bars.map((b) => {
            const val = Math.max(0, Number(hoveredRow[b.dataKey] ?? 0));
            return (
              <div key={b.dataKey} className="bench-chart-tooltip-row">
                <span>{b.name ?? b.dataKey}</span>
                <strong>{val}</strong>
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
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padTop + plotH * (1 - frac);
          const val = Math.round(maxTotal * frac);
          return (
            <g key={frac}>
              <line
                x1={padLeft}
                y1={y}
                x2={padLeft + plotW}
                y2={y}
                stroke="var(--chart-grid)"
                strokeDasharray={frac === 0 ? undefined : '3 3'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--chart-axis)"
                fontFamily="var(--p-font-mono)"
              >
                {val}
              </text>
            </g>
          );
        })}

        {data.map((row, idx) => {
          const slotX = padLeft + idx * slotW;
          const cx = slotX + slotW / 2;
          const xStart = cx - barW / 2;
          const labelStr = String(row[xKey] ?? idx);
          let stackedHeight = 0;
          const isHovered = hoveredIndex === idx;

          return (
            <g key={labelStr} onMouseEnter={() => setHoveredIndex(idx)}>
              <rect
                x={slotX + 1}
                y={padTop}
                width={Math.max(4, slotW - 2)}
                height={plotH}
                fill={isHovered ? 'var(--bg-well)' : 'transparent'}
                rx={3}
              />
              {bars.map((bar, bIdx) => {
                const rawVal = Math.max(0, Number(row[bar.dataKey] ?? 0));
                const h = (rawVal / maxTotal) * plotH;
                const fill = bar.fill ?? 'var(--status-allow-chart)';
                if (bar.stackId) {
                  const y = padTop + plotH - stackedHeight - h;
                  stackedHeight += h;
                  return (
                    <rect
                      key={bar.dataKey}
                      x={xStart}
                      y={y}
                      width={barW}
                      height={Math.max(0, h)}
                      fill={fill}
                      rx={2}
                    >
                      <title>{`${labelStr} | ${bar.name ?? bar.dataKey}: ${rawVal}`}</title>
                    </rect>
                  );
                }
                const singleW = barW / Math.max(1, bars.length);
                const y = padTop + plotH - h;
                return (
                  <rect
                    key={bar.dataKey}
                    x={xStart + bIdx * singleW}
                    y={y}
                    width={Math.max(4, singleW - 2)}
                    height={Math.max(0, h)}
                    fill={fill}
                    rx={2}
                  >
                    <title>{`${labelStr} | ${bar.name ?? bar.dataKey}: ${rawVal}`}</title>
                  </rect>
                );
              })}
              <text
                x={cx}
                y={padTop + plotH + 18}
                textAnchor="middle"
                fontSize="11"
                fill="var(--chart-axis)"
                fontFamily="var(--p-font-mono)"
              >
                {labelStr}
              </text>
            </g>
          );
        })}

        {refLines.map((rl, idx) => {
          const numX = typeof rl.x === 'number' ? rl.x : Number(rl.x);
          const clampedX = Number.isFinite(numX) ? Math.max(0, Math.min(1, numX)) : 0.5;
          const xCoord = padLeft + clampedX * plotW;
          const stroke = rl.stroke ?? 'var(--ink-primary)';
          const alignLeftOfLine = clampedX >= 0.72;
          return (
            <g key={`${rl.label ?? 'ref'}-${idx}`} data-testid={`threshold-line-${idx}`}>
              <line
                x1={xCoord}
                y1={padTop - 8}
                x2={xCoord}
                y2={padTop + plotH}
                stroke={stroke}
                strokeWidth={1.75}
                strokeDasharray={rl.strokeDasharray ?? '4 3'}
              />
              {rl.label && (
                <text
                  x={alignLeftOfLine ? xCoord - 6 : xCoord + 6}
                  y={padTop + 10 + idx * 14}
                  textAnchor={alignLeftOfLine ? 'end' : 'start'}
                  fontSize="11"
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
