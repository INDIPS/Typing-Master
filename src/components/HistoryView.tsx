import React, { useMemo, useRef, useState } from 'react';
import { Download, Upload, Trash2, Play } from 'lucide-react';
import type { CharTelemetry, SessionSummary, TimeLimit, TrackMode } from '../engine/types';
import { VirtualKeyboard } from './VirtualKeyboard';

interface HistoryViewProps {
  sessions: SessionSummary[];
  charStats: Record<string, CharTelemetry>;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => { ok: boolean; message: string };
  onClearHistory: () => void;
  onGoPractice: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  sessions,
  charStats,
  onExportJson,
  onImportJson,
  onClearHistory,
  onGoPractice,
}) => {
  const [trackFilter, setTrackFilter] = useState<'all' | TrackMode>('all');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<'all' | TimeLimit>('all');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const uniqueLanguages = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of sessions) {
      map.set(s.language, s.languageLabel);
    }
    return Array.from(map.entries());
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (trackFilter !== 'all' && s.track !== trackFilter) return false;
      if (langFilter !== 'all' && s.language !== langFilter) return false;
      if (timeFilter !== 'all' && s.timeLimit !== timeFilter) return false;
      return true;
    });
  }, [sessions, trackFilter, langFilter, timeFilter]);

  const personalBests = useMemo(() => {
    const buckets: { label: string; key: TimeLimit }[] = [
      { label: '15s', key: 15 },
      { label: '30s', key: 30 },
      { label: '60s', key: 60 },
      { label: '120s', key: 120 },
      { label: 'Full Snippet', key: 'snippet' },
    ];

    return buckets.map(({ label, key }) => {
      const matching = filteredSessions.filter((s) => s.timeLimit === key);
      if (matching.length === 0) {
        return { label, bestWpm: null, bestAcc: null, count: 0 };
      }
      const best = matching.reduce((acc, cur) => (cur.netWpm > acc.netWpm ? cur : acc), matching[0]);
      return {
        label,
        bestWpm: Math.round(best.netWpm),
        bestAcc: best.accuracy.toFixed(1),
        count: matching.length,
      };
    });
  }, [filteredSessions]);

  const aggregateSummary = useMemo(() => {
    if (filteredSessions.length === 0) return null;
    const avgWpm =
      filteredSessions.reduce((sum, s) => sum + s.netWpm, 0) / filteredSessions.length;
    const avgAcc =
      filteredSessions.reduce((sum, s) => sum + s.accuracy, 0) / filteredSessions.length;
    const avgConsistency =
      filteredSessions.reduce((sum, s) => sum + s.consistency, 0) / filteredSessions.length;
    return {
      count: filteredSessions.length,
      avgWpm: Math.round(avgWpm),
      avgAcc: avgAcc.toFixed(1),
      avgConsistency: Math.round(avgConsistency),
    };
  }, [filteredSessions]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = onImportJson(text);
      setImportFeedback(res);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section aria-label="Session history and personal bests" className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1
            className="text-xl font-semibold tracking-tight"
            style={{ color: 'var(--kc-text-strong)' }}
          >
            History &amp; Personal Bests
          </h1>
          <p className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            All sessions and keystroke telemetry stored locally with full JSON backup import and export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHeatmap((v) => !v)}
            className="rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: showHeatmap ? 'var(--kc-accent)' : 'var(--kc-surface)',
              borderColor: showHeatmap ? 'var(--kc-accent)' : 'var(--kc-border)',
              color: showHeatmap ? 'var(--kc-accent-fg)' : 'var(--kc-text-strong)',
            }}
          >
            {showHeatmap ? 'Hide All-Time Heatmap' : 'All-Time Heatmap'}
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--kc-surface)',
              borderColor: 'var(--kc-border)',
              color: 'var(--kc-text-strong)',
            }}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Import JSON backup file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--kc-surface)',
              borderColor: 'var(--kc-border)',
              color: 'var(--kc-text-strong)',
            }}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Import JSON
          </button>

          {sessions.length > 0 && (
            confirmClear ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--kc-error)',
                    color: '#ffffff',
                  }}
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-md border px-2.5 py-1.5 text-xs cursor-pointer"
                  style={{
                    borderColor: 'var(--kc-border)',
                    color: 'var(--kc-text-muted)',
                  }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                aria-label="Clear all session history"
                className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--kc-surface)',
                  borderColor: 'var(--kc-border)',
                  color: 'var(--kc-error)',
                }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )
          )}
        </div>
      </div>

      {importFeedback && (
        <div
          role="status"
          className="rounded-md border px-4 py-2.5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--kc-bg-elevated)',
            borderColor: importFeedback.ok ? 'var(--kc-success)' : 'var(--kc-error)',
            color: importFeedback.ok ? 'var(--kc-success)' : 'var(--kc-error)',
          }}
        >
          {importFeedback.message}
        </div>
      )}

      {showHeatmap && <VirtualKeyboard mode="heatmap" charStats={charStats} />}

      {/* Personal Bests Strip */}
      <div
        className="grid grid-cols-2 gap-4 rounded-lg border p-5 sm:grid-cols-5"
        style={{
          backgroundColor: 'var(--kc-bg-elevated)',
          borderColor: 'var(--kc-border)',
        }}
      >
        {personalBests.map((pb) => (
          <div key={pb.label} className="flex flex-col gap-1">
            <span className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
              PB · {pb.label}
            </span>
            <span
              className="font-mono-code text-2xl font-bold tabular-nums"
              style={{
                color: pb.bestWpm !== null ? 'var(--kc-accent)' : 'var(--kc-text-dim)',
              }}
            >
              {pb.bestWpm !== null ? `${pb.bestWpm}` : '—'}
              {pb.bestWpm !== null && (
                <span className="ml-1 text-xs font-normal" style={{ color: 'var(--kc-text-muted)' }}>
                  wpm
                </span>
              )}
            </span>
            <span
              className="font-mono-code text-xs tabular-nums"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              {pb.bestAcc !== null ? `${pb.bestAcc}% acc · ${pb.count} runs` : 'No runs'}
            </span>
          </div>
        ))}
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <label htmlFor="filter-track" style={{ color: 'var(--kc-text-muted)' }}>
              Mode
            </label>
            <select
              id="filter-track"
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value as 'all' | TrackMode)}
              className="rounded border px-2.5 py-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--kc-surface)',
                borderColor: 'var(--kc-border)',
                color: 'var(--kc-text-strong)',
              }}
            >
              <option value="all">All Modes</option>
              <option value="standard">Standard</option>
              <option value="code">Code</option>
              <option value="adaptive">Smart Drill</option>
              <option value="sandbox">Sandbox</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="filter-lang" style={{ color: 'var(--kc-text-muted)' }}>
              Language
            </label>
            <select
              id="filter-lang"
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
              className="rounded border px-2.5 py-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--kc-surface)',
                borderColor: 'var(--kc-border)',
                color: 'var(--kc-text-strong)',
              }}
            >
              <option value="all">All Languages</option>
              {uniqueLanguages.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="filter-time" style={{ color: 'var(--kc-text-muted)' }}>
              Duration
            </label>
            <select
              id="filter-time"
              value={String(timeFilter)}
              onChange={(e) => {
                const v = e.target.value;
                setTimeFilter(
                  v === 'all' ? 'all' : v === 'snippet' ? 'snippet' : (Number(v) as TimeLimit)
                );
              }}
              className="rounded border px-2.5 py-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--kc-surface)',
                borderColor: 'var(--kc-border)',
                color: 'var(--kc-text-strong)',
              }}
            >
              <option value="all">All Durations</option>
              <option value="15">15s</option>
              <option value="30">30s</option>
              <option value="60">60s</option>
              <option value="120">120s</option>
              <option value="snippet">Full Snippet</option>
            </select>
          </div>
        </div>

        {aggregateSummary && (
          <div
            className="flex items-center gap-3 font-mono-code text-xs tabular-nums"
            style={{ color: 'var(--kc-text-muted)' }}
          >
            <span>{aggregateSummary.count} sessions</span>
            <span aria-hidden="true">·</span>
            <span>Avg {aggregateSummary.avgWpm} WPM</span>
            <span aria-hidden="true">·</span>
            <span>{aggregateSummary.avgAcc}% Acc</span>
            <span aria-hidden="true">·</span>
            <span>{aggregateSummary.avgConsistency}% Cons</span>
          </div>
        )}
      </div>

      {/* Sessions Table or Empty State */}
      {filteredSessions.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center gap-3 rounded-lg border py-14 text-center"
          style={{
            backgroundColor: 'var(--kc-bg-elevated)',
            borderColor: 'var(--kc-border)',
          }}
        >
          <p className="text-sm font-medium" style={{ color: 'var(--kc-text-strong)' }}>
            {sessions.length === 0
              ? 'No completed typing sessions recorded yet'
              : 'No sessions match the selected filters'}
          </p>
          <p className="max-w-md text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            {sessions.length === 0
              ? 'Complete a Standard, Code, Smart Drill, or Sandbox test to record real WPM, consistency, and keystroke heatmaps.'
              : 'Try broadening your mode, language, or duration filters.'}
          </p>
          {sessions.length === 0 && (
            <button
              type="button"
              onClick={onGoPractice}
              className="mt-1 inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--kc-accent)',
                color: 'var(--kc-accent-fg)',
              }}
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Start First Session
            </button>
          )}
        </div>
      ) : (
        <div
          className="overflow-x-auto rounded-lg border"
          style={{
            backgroundColor: 'var(--kc-bg-elevated)',
            borderColor: 'var(--kc-border)',
          }}
        >
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr
                className="border-b"
                style={{
                  borderColor: 'var(--kc-border)',
                  color: 'var(--kc-text-muted)',
                }}
              >
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Mode / Language</th>
                <th className="px-4 py-3 font-medium">Duration</th>
                <th className="px-4 py-3 text-right font-medium">Net WPM</th>
                <th className="px-4 py-3 text-right font-medium">Raw</th>
                <th className="px-4 py-3 text-right font-medium">Accuracy</th>
                <th className="px-4 py-3 text-right font-medium">Consistency</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--kc-border)' }}>
              {filteredSessions.map((s) => (
                <tr
                  key={s.id}
                  data-testid="history-row"
                  className="transition-colors"
                  style={{ borderColor: 'var(--kc-border)' }}
                >
                  <td
                    className="px-4 py-3 font-mono-code tabular-nums whitespace-nowrap"
                    style={{ color: 'var(--kc-text-muted)' }}
                  >
                    {new Date(s.timestamp).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-medium capitalize"
                        style={{ color: 'var(--kc-text-strong)' }}
                      >
                        {s.languageLabel}
                      </span>
                      <span style={{ color: 'var(--kc-text-dim)' }}>·</span>
                      <span className="capitalize" style={{ color: 'var(--kc-text-muted)' }}>
                        {s.track} / {s.practiceMode}
                      </span>
                    </div>
                  </td>
                  <td
                    className="px-4 py-3 font-mono-code tabular-nums whitespace-nowrap"
                    style={{ color: 'var(--kc-text-muted)' }}
                  >
                    {s.timeLimit === 'snippet'
                      ? `${(s.elapsedMs / 1000).toFixed(1)}s`
                      : `${s.timeLimit}s`}
                  </td>
                  <td
                    className="px-4 py-3 text-right font-mono-code font-semibold tabular-nums"
                    style={{ color: 'var(--kc-accent)' }}
                  >
                    {Math.round(s.netWpm)}
                  </td>
                  <td
                    className="px-4 py-3 text-right font-mono-code tabular-nums"
                    style={{ color: 'var(--kc-text)' }}
                  >
                    {Math.round(s.rawWpm)}
                  </td>
                  <td
                    className="px-4 py-3 text-right font-mono-code tabular-nums"
                    style={{
                      color:
                        s.accuracy >= 96
                          ? 'var(--kc-success)'
                          : s.accuracy >= 88
                            ? 'var(--kc-warning)'
                            : 'var(--kc-error)',
                    }}
                  >
                    {s.accuracy.toFixed(1)}%
                  </td>
                  <td
                    className="px-4 py-3 text-right font-mono-code tabular-nums"
                    style={{ color: 'var(--kc-text)' }}
                  >
                    {Math.round(s.consistency)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
