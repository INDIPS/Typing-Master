import React, { useMemo } from 'react';
import { Play, RefreshCw } from 'lucide-react';
import { analyzeWeaknesses } from '../engine/adaptiveGenerator';
import type { BigramTelemetry, CharTelemetry } from '../engine/types';

interface SmartDrillPanelProps {
  charStats: Record<string, CharTelemetry>;
  bigramStats: Record<string, BigramTelemetry>;
  drillStyle: 'prose' | 'code';
  onChangeDrillStyle: (style: 'prose' | 'code') => void;
  onStartDrill: () => void;
  targetChars: string[];
  targetBigrams: string[];
  isActiveTyping: boolean;
}

export const SmartDrillPanel: React.FC<SmartDrillPanelProps> = ({
  charStats,
  bigramStats,
  drillStyle,
  onChangeDrillStyle,
  onStartDrill,
  targetChars,
  targetBigrams,
  isActiveTyping,
}) => {
  const profile = useMemo(
    () => analyzeWeaknesses(charStats, bigramStats),
    [charStats, bigramStats]
  );

  return (
    <section
      aria-label="Adaptive Weakness Trainer"
      className={`mx-auto w-full max-w-5xl transition-opacity duration-200 ${
        isActiveTyping ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'
      }`}
    >
      <div
        className="rounded-lg border p-5"
        style={{
          backgroundColor: 'var(--kc-bg-elevated)',
          borderColor: 'var(--kc-border)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1
              className="text-base font-semibold tracking-tight"
              style={{ color: 'var(--kc-text-strong)' }}
            >
              Smart Drill — Adaptive Weakness Trainer
            </h1>
            <p className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
              {profile.hasEnoughData
                ? 'Generated dynamically from your real per-key error rates and bigram transition latencies across sessions.'
                : 'Complete a practice session to collect real keystroke telemetry. Baseline calibration targets are active below.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div
              role="group"
              aria-label="Drill vocabulary style"
              className="flex items-center rounded-md p-0.5 text-xs"
              style={{ backgroundColor: 'var(--kc-surface)' }}
            >
              {(['prose', 'code'] as const).map((style) => {
                const active = drillStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => onChangeDrillStyle(style)}
                    className="rounded px-3 py-1 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--kc-accent)' : 'transparent',
                      color: active ? 'var(--kc-accent-fg)' : 'var(--kc-text-muted)',
                    }}
                  >
                    {style === 'prose' ? 'Words' : 'Code & Symbols'}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onStartDrill}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--kc-surface)',
                borderColor: 'var(--kc-border)',
                color: 'var(--kc-text-strong)',
              }}
            >
              {profile.hasEnoughData ? (
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Regenerate Drill
            </button>
          </div>
        </div>

        {/* Two-column breakdown of Top 5 Most-Missed Keys & Top 5 Slowest Bigrams */}
        <div
          className="mt-4 grid grid-cols-1 gap-6 border-t pt-4 md:grid-cols-2"
          style={{ borderColor: 'var(--kc-border)' }}
        >
          <div>
            <div
              className="mb-2 flex items-center justify-between text-xs"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              <span className="font-medium" style={{ color: 'var(--kc-text-strong)' }}>
                Top 5 Targeted Characters
              </span>
              <span>
                {profile.topWeakChars.length > 0 ? 'Measured error & latency' : 'Calibration set'}
              </span>
            </div>

            {profile.topWeakChars.length > 0 ? (
              <div className="divide-y" style={{ borderColor: 'var(--kc-border)' }}>
                {profile.topWeakChars.map((item) => (
                  <div
                    key={item.char}
                    className="flex items-center justify-between py-1.5 text-xs"
                    style={{ borderColor: 'var(--kc-border)' }}
                  >
                    <span
                      className="font-mono-code text-sm font-semibold"
                      style={{ color: 'var(--kc-text-strong)' }}
                    >
                      {item.char}
                    </span>
                    <span
                      className="font-mono-code tabular-nums"
                      style={{ color: 'var(--kc-text-muted)' }}
                    >
                      <span style={{ color: item.errorRate > 0 ? 'var(--kc-error)' : 'var(--kc-text)' }}>
                        {item.errorRate}% err
                      </span>{' '}
                      · {item.avgLatencyMs}ms avg · {item.attempts} hits
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="flex items-center gap-4 py-2 font-mono-code text-sm"
                style={{ color: 'var(--kc-accent)' }}
              >
                {targetChars.map((ch) => (
                  <span key={ch}>{ch}</span>
                ))}
              </div>
            )}
          </div>

          <div>
            <div
              className="mb-2 flex items-center justify-between text-xs"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              <span className="font-medium" style={{ color: 'var(--kc-text-strong)' }}>
                Top 5 Slowest Bigram Transitions
              </span>
              <span>
                {profile.topSlowBigrams.length > 0 ? 'Measured transition ms' : 'Calibration set'}
              </span>
            </div>

            {profile.topSlowBigrams.length > 0 ? (
              <div className="divide-y" style={{ borderColor: 'var(--kc-border)' }}>
                {profile.topSlowBigrams.map((item) => (
                  <div
                    key={item.bigram}
                    className="flex items-center justify-between py-1.5 text-xs"
                    style={{ borderColor: 'var(--kc-border)' }}
                  >
                    <span
                      className="font-mono-code text-sm font-semibold"
                      style={{ color: 'var(--kc-accent)' }}
                    >
                      {item.bigram}
                    </span>
                    <span
                      className="font-mono-code tabular-nums"
                      style={{ color: 'var(--kc-text-muted)' }}
                    >
                      <span style={{ color: 'var(--kc-warning)' }}>{item.avgLatencyMs}ms</span> ·{' '}
                      {item.errorRate}% err · {item.attempts}x
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="flex items-center gap-4 py-2 font-mono-code text-sm"
                style={{ color: 'var(--kc-accent)' }}
              >
                {targetBigrams.map((bg) => (
                  <span key={bg}>{bg}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
