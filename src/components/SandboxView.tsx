import React, { useMemo, useState } from 'react';
import { Play, BookmarkPlus, Trash2 } from 'lucide-react';
import { CODE_LANGUAGE_META } from '../data/codeSnippets';
import { normalizeLineEndingsAndTabs } from '../engine/keystrokeEngine';
import type { SandboxPreset, SyntaxLanguage } from '../engine/types';

interface SandboxViewProps {
  presets: SandboxPreset[];
  onStartSandbox: (payload: {
    title: string;
    language: SyntaxLanguage;
    code: string;
  }) => void;
  onSavePreset: (preset: Omit<SandboxPreset, 'id' | 'updatedAt'>) => void;
  onDeletePreset: (id: string) => void;
}

const SANDBOX_LANGUAGES: { id: SyntaxLanguage; label: string }[] = [
  { id: 'plain', label: 'Plain Text' },
  { id: 'typescript', label: CODE_LANGUAGE_META.typescript.label },
  { id: 'javascript', label: CODE_LANGUAGE_META.javascript.label },
  { id: 'python', label: CODE_LANGUAGE_META.python.label },
  { id: 'rust', label: CODE_LANGUAGE_META.rust.label },
  { id: 'cpp', label: CODE_LANGUAGE_META.cpp.label },
  { id: 'go', label: CODE_LANGUAGE_META.go.label },
  { id: 'sql', label: CODE_LANGUAGE_META.sql.label },
  { id: 'symbols', label: CODE_LANGUAGE_META.symbols.label },
];

export const SandboxView: React.FC<SandboxViewProps> = ({
  presets,
  onStartSandbox,
  onSavePreset,
  onDeletePreset,
}) => {
  const [title, setTitle] = useState('Custom Snippet');
  const [language, setLanguage] = useState<SyntaxLanguage>('typescript');
  const [rawCode, setRawCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const normalizationInfo = useMemo(() => {
    const tabCount = (rawCode.match(/\t/g) ?? []).length;
    const crlfCount = (rawCode.match(/\r\n/g) ?? []).length;
    const normalized = normalizeLineEndingsAndTabs(rawCode, 2).trimEnd();
    const lines = normalized ? normalized.split('\n').length : 0;
    return { tabCount, crlfCount, normalized, lines, chars: normalized.length };
  }, [rawCode]);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!normalizationInfo.normalized.trim()) {
      setErrorMsg('Paste or type at least one line of text or code before starting.');
      return;
    }
    setErrorMsg(null);
    onStartSandbox({
      title: title.trim() || 'Custom Snippet',
      language,
      code: normalizationInfo.normalized,
    });
  };

  const handleSave = () => {
    if (!normalizationInfo.normalized.trim()) {
      setErrorMsg('Enter text or code before saving a preset.');
      return;
    }
    setErrorMsg(null);
    onSavePreset({
      title: title.trim() || 'Custom Snippet',
      language,
      code: normalizationInfo.normalized,
    });
  };

  return (
    <section aria-label="Custom Sandbox" className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1
          className="text-xl font-semibold tracking-tight"
          style={{ color: 'var(--kc-text-strong)' }}
        >
          Custom Sandbox
        </h1>
        <p className="text-sm" style={{ color: 'var(--kc-text-muted)' }}>
          Paste any prose or source code, choose a syntax highlighter, and practice immediately.
          Tabs and CRLF line endings normalize automatically.
        </p>
      </div>

      <form
        onSubmit={handleStart}
        className="flex flex-col gap-4 rounded-lg border p-5"
        style={{
          backgroundColor: 'var(--kc-bg-elevated)',
          borderColor: 'var(--kc-border)',
        }}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="sandbox-title"
              className="text-xs font-medium"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              Snippet Title
            </label>
            <input
              id="sandbox-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Binary Search Implementation"
              className="rounded-md border px-3 py-2 text-sm focus-visible:outline-2"
              style={{
                backgroundColor: 'var(--kc-surface)',
                borderColor: 'var(--kc-border)',
                color: 'var(--kc-text-strong)',
                outlineColor: 'var(--kc-accent)',
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sandbox-lang"
              className="text-xs font-medium"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              Syntax Highlighting
            </label>
            <select
              id="sandbox-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value as SyntaxLanguage)}
              className="rounded-md border px-3 py-2 text-sm cursor-pointer focus-visible:outline-2"
              style={{
                backgroundColor: 'var(--kc-surface)',
                borderColor: 'var(--kc-border)',
                color: 'var(--kc-text-strong)',
                outlineColor: 'var(--kc-accent)',
              }}
            >
              {SANDBOX_LANGUAGES.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor="sandbox-code"
              className="font-medium"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              Custom Text or Code
            </label>
            <span
              className="font-mono-code tabular-nums"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              {normalizationInfo.lines} lines · {normalizationInfo.chars} chars
              {normalizationInfo.tabCount > 0 &&
                ` · ${normalizationInfo.tabCount} tabs normalized`}
              {normalizationInfo.crlfCount > 0 &&
                ` · ${normalizationInfo.crlfCount} CRLF normalized`}
            </span>
          </div>
          <textarea
            id="sandbox-code"
            rows={9}
            value={rawCode}
            onChange={(e) => {
              setRawCode(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Paste code or prose here..."
            spellCheck={false}
            className="w-full rounded-md border p-3.5 font-mono-code text-sm leading-relaxed focus-visible:outline-2"
            style={{
              backgroundColor: 'var(--kc-bg)',
              borderColor: errorMsg ? 'var(--kc-error)' : 'var(--kc-border)',
              color: 'var(--kc-text-strong)',
              outlineColor: 'var(--kc-accent)',
            }}
          />
          {errorMsg && (
            <p role="alert" className="text-xs font-medium" style={{ color: 'var(--kc-error)' }}>
              {errorMsg}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--kc-surface)',
              borderColor: 'var(--kc-border)',
              color: 'var(--kc-text-strong)',
            }}
          >
            <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Save Preset
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--kc-accent)',
              color: 'var(--kc-accent-fg)',
            }}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Start Practice
          </button>
        </div>
      </form>

      {/* Saved Local Presets */}
      <div
        className="rounded-lg border p-5"
        style={{
          backgroundColor: 'var(--kc-bg-elevated)',
          borderColor: 'var(--kc-border)',
        }}
      >
        <h2 className="mb-3 text-sm font-semibold" style={{ color: 'var(--kc-text-strong)' }}>
          Saved Sandbox Presets
        </h2>
        {presets.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--kc-text-muted)' }}>
            No saved presets yet. Paste a snippet above and click Save Preset to store it locally.
          </p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--kc-border)' }}>
            {presets.map((preset) => (
              <div
                key={preset.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3"
                style={{ borderColor: 'var(--kc-border)' }}
              >
                <div className="flex flex-col gap-0.5">
                  <span
                    className="text-sm font-medium"
                    style={{ color: 'var(--kc-text-strong)' }}
                  >
                    {preset.title}
                  </span>
                  <span
                    className="text-xs font-mono-code tabular-nums"
                    style={{ color: 'var(--kc-text-muted)' }}
                  >
                    {preset.language} · {preset.code.split('\n').length} lines ·{' '}
                    {preset.code.length} chars
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTitle(preset.title);
                      setLanguage(preset.language);
                      setRawCode(preset.code);
                    }}
                    className="rounded border px-3 py-1.5 text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--kc-surface)',
                      borderColor: 'var(--kc-border)',
                      color: 'var(--kc-text)',
                    }}
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onStartSandbox({
                        title: preset.title,
                        language: preset.language,
                        code: preset.code,
                      })
                    }
                    className="rounded px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--kc-accent)',
                      color: 'var(--kc-accent-fg)',
                    }}
                  >
                    Practice
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete preset '${preset.title}'`}
                    onClick={() => onDeletePreset(preset.id)}
                    className="rounded p-1.5 cursor-pointer"
                    style={{ color: 'var(--kc-text-muted)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
