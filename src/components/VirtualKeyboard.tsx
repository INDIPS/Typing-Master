import React, { useMemo, useState } from 'react';
import {
  KEYBOARD_ROWS,
  getKeyAllChars,
  lookupKeyForChar,
  type FingerGroup,
  type KeyDef,
} from '../data/keyboardLayout';
import type { CharTelemetry } from '../engine/types';

interface VirtualKeyboardProps {
  mode: 'live' | 'heatmap';
  nextChar?: string | null;
  lastPressedKey?: string | null;
  showFingerZones?: boolean;
  onToggleFingerZones?: () => void;
  charStats?: Record<string, CharTelemetry>;
}

interface KeyHeatMetric {
  attempts: number;
  errors: number;
  errorRate: number; // 0..100
  avgLatencyMs: number;
  heat: number; // 0 (fast/accurate green) .. 1 (slow/error red)
}

function computeKeyHeat(
  key: KeyDef,
  charStats: Record<string, CharTelemetry>
): KeyHeatMetric | null {
  const chars = getKeyAllChars(key);
  let attempts = 0;
  let errors = 0;
  let totalLatencyMs = 0;
  let latencyCount = 0;

  for (const ch of chars) {
    const stat = charStats[ch];
    if (!stat) continue;
    attempts += stat.attempts;
    errors += stat.errors;
    totalLatencyMs += stat.totalLatencyMs;
    latencyCount += stat.latencyCount;
  }

  if (attempts === 0) return null;

  const errorRate = (errors / attempts) * 100;
  const avgLatencyMs = latencyCount > 0 ? totalLatencyMs / latencyCount : 0;

  // Normalize heat: 0% error & <=120ms -> 0.0 (green); >=25% error or >=380ms -> 1.0 (red)
  const errorComponent = Math.min(1, errorRate / 25);
  const latencyComponent =
    latencyCount > 0 ? Math.min(1, Math.max(0, (avgLatencyMs - 110) / 270)) : 0;
  const heat = Math.min(1, Math.max(errorComponent * 0.75 + latencyComponent * 0.45, errorComponent));

  return {
    attempts,
    errors,
    errorRate: Math.round(errorRate * 10) / 10,
    avgLatencyMs: Math.round(avgLatencyMs),
    heat,
  };
}

function heatToColor(heat: number): { bg: string; border: string } {
  // Smooth HSL interpolation from emerald green (142) -> amber (38) -> crimson (0)
  const hue = Math.round((1 - heat) * 140);
  return {
    bg: `hsla(${hue}, 72%, 44%, 0.28)`,
    border: `hsla(${hue}, 72%, 52%, 0.65)`,
  };
}

const FINGER_VAR: Record<FingerGroup, string> = {
  pinky: 'var(--finger-pinky)',
  ring: 'var(--finger-ring)',
  middle: 'var(--finger-middle)',
  index: 'var(--finger-index)',
  thumb: 'var(--finger-thumb)',
};

const FINGER_LEGEND: { group: FingerGroup; label: string }[] = [
  { group: 'pinky', label: 'Pinky' },
  { group: 'ring', label: 'Ring' },
  { group: 'middle', label: 'Middle' },
  { group: 'index', label: 'Index' },
  { group: 'thumb', label: 'Thumb' },
];

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  mode,
  nextChar = null,
  lastPressedKey = null,
  showFingerZones = true,
  onToggleFingerZones,
  charStats = {},
}) => {
  const [hoveredKey, setHoveredKey] = useState<{ key: KeyDef; metric: KeyHeatMetric | null } | null>(
    null
  );

  const nextLookup = useMemo(
    () => (mode === 'live' ? lookupKeyForChar(nextChar) : null),
    [mode, nextChar]
  );

  const heatMap = useMemo(() => {
    if (mode !== 'heatmap') return new Map<string, KeyHeatMetric | null>();
    const map = new Map<string, KeyHeatMetric | null>();
    for (const row of KEYBOARD_ROWS) {
      for (const key of row) {
        map.set(key.id, computeKeyHeat(key, charStats));
      }
    }
    return map;
  }, [mode, charStats]);

  return (
    <div
      className="mx-auto w-full max-w-4xl rounded-lg border p-4"
      style={{
        backgroundColor: 'var(--kc-bg-elevated)',
        borderColor: 'var(--kc-border)',
      }}
      data-testid={mode === 'heatmap' ? 'keyboard-heatmap' : 'virtual-keyboard'}
    >
      {/* Header row with legend or heatmap hover readout */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        {mode === 'live' ? (
          <>
            <div className="flex flex-wrap items-center gap-4">
              {showFingerZones &&
                FINGER_LEGEND.map((item) => (
                  <span
                    key={item.group}
                    className="flex items-center gap-1.5"
                    style={{ color: 'var(--kc-text-muted)' }}
                  >
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-sm border"
                      style={{
                        backgroundColor: FINGER_VAR[item.group],
                        borderColor: 'var(--kc-border)',
                      }}
                    />
                    {item.label}
                  </span>
                ))}
              {nextLookup && (
                <span style={{ color: 'var(--kc-text-strong)' }}>
                  Next:{' '}
                  <strong className="font-mono-code" style={{ color: 'var(--kc-accent)' }}>
                    {nextChar === ' ' ? 'Space' : nextChar === '\n' ? 'Enter ↵' : nextChar}
                  </strong>
                  {nextLookup.needsShift && (
                    <span style={{ color: 'var(--kc-warning)' }}>
                      {' '}
                      + {nextLookup.shiftSide === 'ShiftLeft' ? 'Left Shift' : 'Right Shift'}
                    </span>
                  )}
                </span>
              )}
            </div>
            {onToggleFingerZones && (
              <button
                type="button"
                onClick={onToggleFingerZones}
                className="font-medium transition-colors cursor-pointer whitespace-nowrap"
                style={{ color: 'var(--kc-text-muted)' }}
              >
                {showFingerZones ? 'Hide finger zones' : 'Show finger zones'}
              </button>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center gap-3" style={{ color: 'var(--kc-text-muted)' }}>
              <span className="font-medium" style={{ color: 'var(--kc-text-strong)' }}>
                Keystroke Heatmap
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <span>Fast &amp; accurate</span>
                <span
                  className="inline-block h-2 w-16 rounded-sm"
                  style={{
                    background:
                      'linear-gradient(90deg, hsla(140,72%,44%,0.65), hsla(42,80%,48%,0.65), hsla(0,72%,48%,0.75))',
                  }}
                />
                <span>Slow / error-prone</span>
              </span>
            </div>
            <div
              className="font-mono-code tabular-nums min-h-[1rem]"
              style={{ color: 'var(--kc-text-strong)' }}
              data-testid="heatmap-tooltip"
            >
              {hoveredKey ? (
                hoveredKey.metric ? (
                  <span>
                    Key {hoveredKey.key.label}
                    {hoveredKey.key.shiftLabel ? ` / ${hoveredKey.key.shiftLabel}` : ''}:{' '}
                    <span style={{ color: 'var(--kc-error)' }}>
                      {hoveredKey.metric.errorRate}% err
                    </span>{' '}
                    · {hoveredKey.metric.avgLatencyMs}ms avg · {hoveredKey.metric.attempts} hits
                  </span>
                ) : (
                  <span style={{ color: 'var(--kc-text-muted)' }}>
                    Key {hoveredKey.key.label}: no keystrokes recorded
                  </span>
                )
              ) : (
                <span style={{ color: 'var(--kc-text-muted)' }}>
                  Hover any key for exact error rate and latency
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {/* QWERTY Rows */}
      <div className="flex flex-col gap-1.5 select-none">
        {KEYBOARD_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex justify-center gap-1.5">
            {row.map((key) => {
              const isTargetKey = mode === 'live' && nextLookup?.keyId === key.id;
              const isTargetShift =
                mode === 'live' && nextLookup?.needsShift && nextLookup.shiftSide === key.id;
              const isJustPressed =
                mode === 'live' &&
                lastPressedKey !== null &&
                (lastPressedKey.toLowerCase() === key.id.toLowerCase() ||
                  (lastPressedKey === ' ' && key.id === 'Space') ||
                  (lastPressedKey === 'Enter' && key.id === 'Enter'));

              const heatMetric = mode === 'heatmap' ? (heatMap.get(key.id) ?? null) : null;
              const heatColors = heatMetric ? heatToColor(heatMetric.heat) : null;

              let bg = 'var(--kc-surface)';
              let border = 'var(--kc-border)';
              let textColor = 'var(--kc-text)';

              if (mode === 'live') {
                if (showFingerZones) {
                  bg = FINGER_VAR[key.group];
                }
                if (isTargetKey) {
                  bg = 'var(--kc-accent)';
                  border = 'var(--kc-accent)';
                  textColor = 'var(--kc-accent-fg)';
                } else if (isTargetShift) {
                  bg = 'var(--kc-warning)';
                  border = 'var(--kc-warning)';
                  textColor = 'var(--kc-accent-fg)';
                } else if (isJustPressed) {
                  bg = 'var(--kc-surface-hover)';
                  border = 'var(--kc-text-muted)';
                }
              } else if (heatColors) {
                bg = heatColors.bg;
                border = heatColors.border;
                textColor = 'var(--kc-text-strong)';
              }

              const flexBasis = `${(key.width ?? 1) * 44}px`;

              return (
                <button
                  key={key.id}
                  type="button"
                  tabIndex={mode === 'heatmap' ? 0 : -1}
                  onMouseEnter={() =>
                    mode === 'heatmap' && setHoveredKey({ key, metric: heatMetric })
                  }
                  onFocus={() =>
                    mode === 'heatmap' && setHoveredKey({ key, metric: heatMetric })
                  }
                  onMouseLeave={() => mode === 'heatmap' && setHoveredKey(null)}
                  onBlur={() => mode === 'heatmap' && setHoveredKey(null)}
                  aria-label={
                    mode === 'heatmap' && heatMetric
                      ? `Key ${key.label}: ${heatMetric.errorRate}% error, ${heatMetric.avgLatencyMs}ms average`
                      : `Key ${key.label}`
                  }
                  className="relative flex h-10 flex-col items-center justify-center rounded border font-mono-code text-xs transition-colors duration-100"
                  style={{
                    flexGrow: key.width ?? 1,
                    flexBasis,
                    maxWidth: key.id === 'Space' ? '340px' : undefined,
                    backgroundColor: bg,
                    borderColor: border,
                    color: textColor,
                  }}
                >
                  {key.shiftLabel && (
                    <span className="absolute top-0.5 left-1.5 text-[9px] opacity-65">
                      {key.shiftLabel}
                    </span>
                  )}
                  <span className="font-medium leading-none">{key.label}</span>
                  {mode === 'heatmap' && heatMetric && (
                    <span className="mt-0.5 text-[9px] tabular-nums opacity-80">
                      {heatMetric.errorRate > 0
                        ? `${Math.round(heatMetric.errorRate)}%`
                        : `${heatMetric.avgLatencyMs}ms`}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
