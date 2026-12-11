import React, { useMemo } from 'react';
import { ArrowRight, RotateCcw, Target, Award } from 'lucide-react';
import { analyzeWeaknesses } from '../engine/adaptiveGenerator';
import type { SessionSummary } from '../engine/types';
import { PerformanceChart } from './PerformanceChart';
import { VirtualKeyboard } from './VirtualKeyboard';

interface ResultsDashboardProps {
  session: SessionSummary;
  onNextTest: () => void;
  onRetrySame: () => void;
  onLaunchSmartDrill: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  session,
  onNextTest,
  onRetrySame,
  onLaunchSmartDrill,
}) => {
  const sessionWeakness = useMemo(
    () => analyzeWeaknesses(session.charStats, session.bigramStats),
    [session.charStats, session.bigramStats]
  );

  const durationSec = (session.elapsedMs / 1000).toFixed(1);

  return (
    <section
      aria-label="Session results"
      data-testid="results-dashboard"
      className="mx-auto flex w-full max-w-5xl flex-col gap-6"
    >
      {/* Top Header & Metadata Row (clean unboxed text, zero pills) */}
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <h1
              className="text-xl font-semibold tracking-tight"
              style={{ color: 'var(--kc-text-strong)' }}
            >
              Session Complete
            </h1>
            {session.isPersonalBest && (
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: 'var(--kc-success)' }}
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                New Personal Best
              </span>
            )}
          </div>
          <div
            className="flex flex-wrap items-center gap-2 text-xs"
            style={{ color: 'var(--kc-text-muted)' }}
          >
            <span className="capitalize">{session.track}</span>
            <span aria-hidden="true">·</span>
            <span>{session.languageLabel}</span>
            {session.snippetTitle && (
              <>
                <span aria-hidden="true">·</span>
                <span>{session.snippetTitle}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="capitalize">{session.practiceMode} mode</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-code tabular-nums">{durationSec}s</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onRetrySame}
            className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--kc-surface)',
              borderColor: 'var(--kc-border)',
              color: 'var(--kc-text-strong)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry Same
          </button>
          <button
            type="button"
            onClick={onLaunchSmartDrill}
            className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--kc-surface)',
              borderColor: 'var(--kc-border)',
              color: 'var(--kc-text-strong)',
            }}
          >
            <Target className="h-3.5 w-3.5" aria-hidden="true" />
            Practice Weak Keys
          </button>
          <button
            type="button"
            onClick={onNextTest}
            className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--kc-accent)',
              color: 'var(--kc-accent-fg)',
            }}
          >
            Next Test
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div
        className="grid grid-cols-2 gap-6 rounded-lg border px-6 py-5 sm:grid-cols-3 lg:grid-cols-6"
        style={{
          backgroundColor: 'var(--kc-bg-elevated)',
          borderColor: 'var(--kc-border)',
        }}
      >
        <div className="flex flex-col gap-1">
          <span className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            Net WPM
          </span>
          <span
            className="font-mono-code text-3xl font-bold tabular-nums"
            style={{ color: 'var(--kc-accent)' }}
            data-testid="result-net-wpm"
          >
            {Math.round(session.netWpm)}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            Accuracy
          </span>
          <span
            className="font-mono-code text-3xl font-bold tabular-nums"
            style={{
              color:
                session.accuracy >= 96
                  ? 'var(--kc-success)'
                  : session.accuracy >= 88
                    ? 'var(--kc-warning)'
                    : 'var(--kc-error)',
            }}
            data-testid="result-accuracy"
          >
            {session.accuracy.toFixed(1)}%
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            Raw WPM
          </span>
          <span
            className="font-mono-code text-2xl font-semibold tabular-nums"
            style={{ color: 'var(--kc-text-strong)' }}
            data-testid="result-raw-wpm"
          >
            {Math.round(session.rawWpm)}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            Consistency
          </span>
          <span
            className="font-mono-code text-2xl font-semibold tabular-nums"
            style={{ color: 'var(--kc-text-strong)' }}
            data-testid="result-consistency"
          >
            {session.consistency.toFixed(0)}%
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            Characters
          </span>
          <span
            className="font-mono-code text-lg font-medium tabular-nums"
            style={{ color: 'var(--kc-text-strong)' }}
          >
            <span style={{ color: 'var(--kc-success)' }}>{session.correctChars}</span>
            <span style={{ color: 'var(--kc-text-dim)' }}>/</span>
            <span style={{ color: 'var(--kc-error)' }}>{session.incorrectChars}</span>
            <span style={{ color: 'var(--kc-text-dim)' }}>/</span>
            <span>{session.totalTypedChars}</span>
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            Keystrokes
          </span>
          <span
            className="font-mono-code text-lg font-medium tabular-nums"
            style={{ color: 'var(--kc-text-strong)' }}
          >
            {session.correctKeystrokes}/{session.totalKeystrokes}
          </span>
        </div>
      </div>

      {/* Interactive Per-Second Performance Graph */}
      <PerformanceChart buckets={session.buckets} />

      {/* Post-Test Keyboard Heatmap */}
      <VirtualKeyboard mode="heatmap" charStats={session.charStats} />

      {/* Session Weakest Characters & Slowest Bigrams */}
      {(sessionWeakness.topWeakChars.length > 0 ||
        sessionWeakness.topSlowBigrams.length > 0) && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            className="rounded-lg border p-4"
            style={{
              backgroundColor: 'var(--kc-bg-elevated)',
              borderColor: 'var(--kc-border)',
            }}
          >
            <h2
              className="mb-3 text-xs font-semibold"
              style={{ color: 'var(--kc-text-strong)' }}
            >
              Session Weakest Keys
            </h2>
            {sessionWeakness.topWeakChars.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
                Not enough repeated keystrokes in this short session to rank individual keys.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--kc-border)' }}>
                {sessionWeakness.topWeakChars.map((item) => (
                  <div
                    key={item.char}
                    className="flex items-center justify-between py-2 text-xs"
                    style={{ borderColor: 'var(--kc-border)' }}
                  >
                    <span
                      className="font-mono-code text-sm font-semibold"
                      style={{ color: 'var(--kc-text-strong)' }}
                    >
                      {item.char}
                    </span>
                    <div
                      className="flex items-center gap-4 font-mono-code tabular-nums"
                      style={{ color: 'var(--kc-text-muted)' }}
                    >
                      <span
                        style={{
                          color: item.errorRate > 0 ? 'var(--kc-error)' : 'var(--kc-success)',
                        }}
                      >
                        {item.errorRate}% err
                      </span>
                      <span>{item.avgLatencyMs}ms</span>
                      <span>{item.attempts} hits</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            className="rounded-lg border p-4"
            style={{
              backgroundColor: 'var(--kc-bg-elevated)',
              borderColor: 'var(--kc-border)',
            }}
          >
            <h2
              className="mb-3 text-xs font-semibold"
              style={{ color: 'var(--kc-text-strong)' }}
            >
              Session Slowest Key Transitions (Bigrams)
            </h2>
            {sessionWeakness.topSlowBigrams.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
                Not enough repeated bigrams in this session yet.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--kc-border)' }}>
                {sessionWeakness.topSlowBigrams.map((item) => (
                  <div
                    key={item.bigram}
                    className="flex items-center justify-between py-2 text-xs"
                    style={{ borderColor: 'var(--kc-border)' }}
                  >
                    <span
                      className="font-mono-code text-sm font-semibold"
                      style={{ color: 'var(--kc-accent)' }}
                    >
                      {item.bigram}
                    </span>
                    <div
                      className="flex items-center gap-4 font-mono-code tabular-nums"
                      style={{ color: 'var(--kc-text-muted)' }}
                    >
                      <span style={{ color: 'var(--kc-warning)' }}>{item.avgLatencyMs}ms</span>
                      <span>{item.errorRate}% err</span>
                      <span>{item.attempts}x</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
