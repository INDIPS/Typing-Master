import React, { useMemo, useState } from 'react';
import type { SecondBucket } from '../engine/types';

interface PerformanceChartProps {
  buckets: SecondBucket[];
}

export const PerformanceChart: React.FC<PerformanceChartProps> = ({ buckets }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 760;
  const height = 220;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { maxWpm, netPath, rawPath, areaPath, points, yTicks } = useMemo(() => {
    const safeBuckets =
      buckets.length > 0
        ? buckets
        : [{ second: 1, netWpm: 0, rawWpm: 0, errors: 0, charsTyped: 0 }];

    const peak = Math.max(
      40,
      ...safeBuckets.map((b) => Math.max(b.rawWpm, b.netWpm))
    );
    const maxVal = Math.ceil(peak / 20) * 20;

    const pts = safeBuckets.map((b, i) => {
      const x =
        safeBuckets.length === 1
          ? padLeft + plotW / 2
          : padLeft + (i / (safeBuckets.length - 1)) * plotW;
      const yNet = padTop + plotH - (b.netWpm / maxVal) * plotH;
      const yRaw = padTop + plotH - (b.rawWpm / maxVal) * plotH;
      return { x, yNet, yRaw, bucket: b };
    });

    const buildLine = (coords: { x: number; y: number }[]) => {
      if (coords.length === 0) return '';
      if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
      return coords
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
    };

    const netD = buildLine(pts.map((p) => ({ x: p.x, y: p.yNet })));
    const rawD = buildLine(pts.map((p) => ({ x: p.x, y: p.yRaw })));
    const areaD =
      pts.length > 1
        ? `${netD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
        : '';

    const ticks = [0, Math.round(maxVal * 0.25), Math.round(maxVal * 0.5), Math.round(maxVal * 0.75), maxVal];

    return {
      maxWpm: maxVal,
      netPath: netD,
      rawPath: rawD,
      areaPath: areaD,
      points: pts,
      yTicks: ticks,
    };
  }, [buckets, plotH, plotW]);

  const hovered = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div
      className="w-full rounded-lg border p-4"
      style={{
        backgroundColor: 'var(--kc-bg-elevated)',
        borderColor: 'var(--kc-border)',
      }}
      data-testid="performance-chart"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="font-medium" style={{ color: 'var(--kc-text-strong)' }}>
            WPM &amp; Error Timeline
          </span>
          <span className="flex items-center gap-1.5" style={{ color: 'var(--kc-text-muted)' }}>
            <span
              className="inline-block h-0.5 w-4"
              style={{ backgroundColor: 'var(--kc-accent)' }}
            />
            Net WPM
          </span>
          <span className="flex items-center gap-1.5" style={{ color: 'var(--kc-text-muted)' }}>
            <span
              className="inline-block h-0.5 w-4 border-t border-dashed"
              style={{ borderColor: 'var(--kc-text-muted)' }}
            />
            Raw WPM
          </span>
          <span className="flex items-center gap-1.5" style={{ color: 'var(--kc-text-muted)' }}>
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--kc-error)' }}
            />
            Errors
          </span>
        </div>

        <div
          className="font-mono-code tabular-nums min-h-[1rem]"
          style={{ color: 'var(--kc-text-strong)' }}
        >
          {hovered ? (
            <span>
              {hovered.bucket.second}s · Net{' '}
              <strong style={{ color: 'var(--kc-accent)' }}>{hovered.bucket.netWpm}</strong> · Raw{' '}
              {hovered.bucket.rawWpm} ·{' '}
              <span
                style={{
                  color: hovered.bucket.errors > 0 ? 'var(--kc-error)' : 'var(--kc-text-muted)',
                }}
              >
                {hovered.bucket.errors} err
              </span>
            </span>
          ) : (
            <span style={{ color: 'var(--kc-text-muted)' }}>Hover chart for per-second metrics</span>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Per-second Net WPM, Raw WPM, and error scatter chart"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id="kcNetFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--kc-accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--kc-accent)" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines & Y-axis labels */}
        {yTicks.map((tick) => {
          const y = padTop + plotH - (tick / maxWpm) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={padLeft + plotW}
                y1={y}
                y2={y}
                stroke="var(--kc-border)"
                strokeOpacity="0.6"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                className="font-mono-code tabular-nums"
                fill="var(--kc-text-muted)"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Area under Net WPM */}
        {areaPath && <path d={areaPath} fill="url(#kcNetFill)" />}

        {/* Raw WPM dashed line */}
        {rawPath && (
          <path
            d={rawPath}
            fill="none"
            stroke="var(--kc-text-muted)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        )}

        {/* Net WPM solid line */}
        {netPath && (
          <path
            d={netPath}
            fill="none"
            stroke="var(--kc-accent)"
            strokeWidth="2.25"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* X-axis second markers */}
        {points.map((pt, idx) => {
          const step = Math.max(1, Math.ceil(points.length / 10));
          const showLabel = idx === 0 || idx === points.length - 1 || (idx + 1) % step === 0;
          return (
            <g key={pt.bucket.second}>
              {showLabel && (
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10"
                  className="font-mono-code tabular-nums"
                  fill="var(--kc-text-muted)"
                >
                  {pt.bucket.second}s
                </text>
              )}

              {/* Error scatter markers */}
              {pt.bucket.errors > 0 && (
                <g>
                  <circle
                    cx={pt.x}
                    cy={pt.yNet}
                    r={Math.min(7, 3.5 + pt.bucket.errors * 0.7)}
                    fill="var(--kc-error)"
                    stroke="var(--kc-bg-elevated)"
                    strokeWidth="1.5"
                  />
                </g>
              )}

              {/* Invisible wide hover target column */}
              <rect
                x={pt.x - Math.max(8, plotW / Math.max(1, points.length) / 2)}
                y={padTop}
                width={Math.max(16, plotW / Math.max(1, points.length))}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(idx)}
              />
            </g>
          );
        })}

        {/* Active hover crosshair & highlight dots */}
        {hovered && (
          <g className="pointer-events-none">
            <line
              x1={hovered.x}
              x2={hovered.x}
              y1={padTop}
              y2={padTop + plotH}
              stroke="var(--kc-text-dim)"
              strokeDasharray="2 2"
              strokeWidth="1"
            />
            <circle cx={hovered.x} cy={hovered.yRaw} r="3.5" fill="var(--kc-text-muted)" />
            <circle
              cx={hovered.x}
              cy={hovered.yNet}
              r="4.5"
              fill="var(--kc-accent)"
              stroke="var(--kc-bg-elevated)"
              strokeWidth="1.5"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
