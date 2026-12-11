import React from 'react';
import { Volume2, VolumeX, Keyboard, Eye, EyeOff, RotateCcw, Shuffle } from 'lucide-react';
import { CODE_LANGUAGE_META } from '../data/codeSnippets';
import { getHumanLanguageLabel } from '../data/wordBanks';
import type {
  CaretStyle,
  CodeLanguage,
  HumanLanguage,
  PracticeMode,
  SoundProfile,
  TimeLimit,
  TrackMode,
  UserSettings,
} from '../engine/types';

interface ConfigBarProps {
  track: TrackMode;
  onChangeTrack: (track: 'standard' | 'code') => void;
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onRestart: () => void;
  onNextContent: () => void;
  isTypingActive: boolean;
  snippetTitle?: string;
}

const HUMAN_LANGUAGES: HumanLanguage[] = ['en-200', 'en-1000', 'es', 'fr', 'de'];
const CODE_LANGUAGES: CodeLanguage[] = [
  'typescript',
  'javascript',
  'python',
  'rust',
  'cpp',
  'go',
  'sql',
  'symbols',
];
const TIME_LIMITS: TimeLimit[] = [15, 30, 60, 120, 'snippet'];
const CARET_STYLES: { id: CaretStyle; label: string }[] = [
  { id: 'line', label: 'Line' },
  { id: 'block', label: 'Block' },
  { id: 'underline', label: 'Under' },
];
const SOUND_PROFILES: SoundProfile[] = ['off', 'tactile', 'thock'];

export const ConfigBar: React.FC<ConfigBarProps> = ({
  track,
  onChangeTrack,
  settings,
  onUpdateSettings,
  onRestart,
  onNextContent,
  isTypingActive,
  snippetTitle,
}) => {
  const cycleSound = () => {
    const idx = SOUND_PROFILES.indexOf(settings.soundProfile);
    const next = SOUND_PROFILES[(idx + 1) % SOUND_PROFILES.length];
    onUpdateSettings({ soundProfile: next });
  };

  return (
    <section
      aria-label="Practice configuration"
      className={`mx-auto w-full max-w-5xl transition-opacity duration-200 hover:opacity-100 ${
        isTypingActive ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-lg border px-3 py-2 text-xs"
        style={{
          backgroundColor: 'var(--kc-bg-elevated)',
          borderColor: 'var(--kc-border)',
        }}
      >
        {/* Left group: Track & Content controls */}
        <div className="flex flex-wrap items-center gap-2">
          {(track === 'standard' || track === 'code') && (
            <div
              role="group"
              aria-label="Practice track"
              className="flex items-center rounded-md p-0.5"
              style={{ backgroundColor: 'var(--kc-surface)' }}
            >
              {(['standard', 'code'] as const).map((t) => {
                const active = track === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onChangeTrack(t)}
                    className="rounded px-2.5 py-1 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--kc-accent)' : 'transparent',
                      color: active ? 'var(--kc-accent-fg)' : 'var(--kc-text-muted)',
                    }}
                  >
                    {t === 'standard' ? 'Standard' : 'Code'}
                  </button>
                );
              })}
            </div>
          )}

          {track === 'standard' && (
            <>
              <label htmlFor="human-lang-select" className="sr-only">
                Human language
              </label>
              <select
                id="human-lang-select"
                aria-label="Human language"
                value={settings.humanLanguage}
                onChange={(e) =>
                  onUpdateSettings({ humanLanguage: e.target.value as HumanLanguage })
                }
                className="rounded border px-2 py-1 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--kc-surface)',
                  borderColor: 'var(--kc-border)',
                  color: 'var(--kc-text)',
                }}
              >
                {HUMAN_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {getHumanLanguageLabel(lang)}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={settings.punctuation}
                  onClick={() =>
                    onUpdateSettings({
                      punctuation: !settings.punctuation,
                      quotesMode: false,
                    })
                  }
                  className="rounded px-2 py-1 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  style={{
                    color: settings.punctuation ? 'var(--kc-accent)' : 'var(--kc-text-muted)',
                    backgroundColor: settings.punctuation ? 'var(--kc-surface)' : 'transparent',
                  }}
                >
                  Punctuation
                </button>
                <button
                  type="button"
                  aria-pressed={settings.numbers}
                  onClick={() =>
                    onUpdateSettings({
                      numbers: !settings.numbers,
                      quotesMode: false,
                    })
                  }
                  className="rounded px-2 py-1 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  style={{
                    color: settings.numbers ? 'var(--kc-accent)' : 'var(--kc-text-muted)',
                    backgroundColor: settings.numbers ? 'var(--kc-surface)' : 'transparent',
                  }}
                >
                  Numbers
                </button>
                <button
                  type="button"
                  aria-pressed={settings.quotesMode}
                  onClick={() =>
                    onUpdateSettings({
                      quotesMode: !settings.quotesMode,
                      timeLimit: !settings.quotesMode ? 'snippet' : 30,
                    })
                  }
                  className="rounded px-2 py-1 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  style={{
                    color: settings.quotesMode ? 'var(--kc-accent)' : 'var(--kc-text-muted)',
                    backgroundColor: settings.quotesMode ? 'var(--kc-surface)' : 'transparent',
                  }}
                >
                  Quotes
                </button>
              </div>
            </>
          )}

          {track === 'code' && (
            <>
              <label htmlFor="code-lang-select" className="sr-only">
                Programming language
              </label>
              <select
                id="code-lang-select"
                aria-label="Programming language"
                value={settings.codeLanguage}
                onChange={(e) =>
                  onUpdateSettings({ codeLanguage: e.target.value as CodeLanguage })
                }
                className="rounded border px-2 py-1 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--kc-surface)',
                  borderColor: 'var(--kc-border)',
                  color: 'var(--kc-text)',
                }}
              >
                {CODE_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {CODE_LANGUAGE_META[lang].label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                aria-pressed={settings.autoIndent}
                onClick={() => onUpdateSettings({ autoIndent: !settings.autoIndent })}
                className="rounded px-2 py-1 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                style={{
                  color: settings.autoIndent ? 'var(--kc-accent)' : 'var(--kc-text-muted)',
                  backgroundColor: settings.autoIndent ? 'var(--kc-surface)' : 'transparent',
                }}
                title="Automatically skip leading whitespace after pressing Enter"
              >
                Auto-Indent {settings.autoIndent ? 'On' : 'Off'}
              </button>
            </>
          )}

          {(track === 'code' || track === 'sandbox') && snippetTitle && (
            <span
              className="hidden sm:inline truncate max-w-[200px]"
              style={{ color: 'var(--kc-text-muted)' }}
              title={snippetTitle}
            >
              {snippetTitle}
            </span>
          )}
        </div>

        {/* Center/Right group: Duration, Practice Mode, Caret, Audio, Utilities */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Time limits */}
          {track !== 'sandbox' && (
            <div
              role="group"
              aria-label="Test duration"
              className="flex items-center gap-1"
            >
              {TIME_LIMITS.map((limit) => {
                const active = settings.timeLimit === limit;
                const label = limit === 'snippet' ? 'Full' : `${limit}s`;
                return (
                  <button
                    key={String(limit)}
                    type="button"
                    onClick={() => onUpdateSettings({ timeLimit: limit })}
                    className="rounded px-2 py-1 font-mono-code tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    style={{
                      color: active ? 'var(--kc-accent)' : 'var(--kc-text-muted)',
                      backgroundColor: active ? 'var(--kc-surface)' : 'transparent',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          <span
            aria-hidden="true"
            className="hidden sm:inline h-3.5 w-px"
            style={{ backgroundColor: 'var(--kc-border)' }}
          />

          {/* Flow vs Strict mode */}
          <div
            role="group"
            aria-label="Typing mode"
            className="flex items-center rounded-md p-0.5"
            style={{ backgroundColor: 'var(--kc-surface)' }}
          >
            {(['flow', 'strict'] as PracticeMode[]).map((mode) => {
              const active = settings.practiceMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ practiceMode: mode })}
                  className="rounded px-2 py-1 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--kc-bg-elevated)' : 'transparent',
                    color: active ? 'var(--kc-text-strong)' : 'var(--kc-text-muted)',
                  }}
                  title={
                    mode === 'flow'
                      ? 'Flow Mode: errors highlight red and cursor advances'
                      : 'Strict Mode: cursor locks until the exact key is pressed'
                  }
                >
                  {mode === 'flow' ? 'Flow' : 'Strict'}
                </button>
              );
            })}
          </div>

          {/* Caret style */}
          <div
            role="group"
            aria-label="Caret style"
            className="hidden md:flex items-center gap-1"
          >
            {CARET_STYLES.map((c) => {
              const active = settings.caretStyle === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onUpdateSettings({ caretStyle: c.id })}
                  className="rounded px-1.5 py-1 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  style={{
                    color: active ? 'var(--kc-accent)' : 'var(--kc-text-muted)',
                    backgroundColor: active ? 'var(--kc-surface)' : 'transparent',
                  }}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          {/* Icon toggles: Sound, Keyboard, Zen HUD, Shuffle, Restart */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={cycleSound}
              aria-label={`Keystroke sound: ${settings.soundProfile}`}
              title={`Keystroke sound: ${settings.soundProfile} (click to cycle)`}
              className="flex items-center gap-1 rounded px-2 py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              style={{
                color:
                  settings.soundProfile !== 'off'
                    ? 'var(--kc-accent)'
                    : 'var(--kc-text-muted)',
                backgroundColor:
                  settings.soundProfile !== 'off' ? 'var(--kc-surface)' : 'transparent',
              }}
            >
              {settings.soundProfile === 'off' ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="capitalize">{settings.soundProfile}</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ showKeyboard: !settings.showKeyboard })}
              aria-label={settings.showKeyboard ? 'Hide virtual keyboard' : 'Show virtual keyboard'}
              aria-pressed={settings.showKeyboard}
              title="Toggle virtual keyboard"
              className="rounded p-1.5 transition-colors cursor-pointer"
              style={{
                color: settings.showKeyboard ? 'var(--kc-accent)' : 'var(--kc-text-muted)',
                backgroundColor: settings.showKeyboard ? 'var(--kc-surface)' : 'transparent',
              }}
            >
              <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ zenHud: !settings.zenHud })}
              aria-label={settings.zenHud ? 'Show live HUD stats' : 'Hide live HUD stats (Zen)'}
              aria-pressed={settings.zenHud}
              title={settings.zenHud ? 'Zen HUD enabled (metrics hidden while typing)' : 'Toggle Zen HUD'}
              className="rounded p-1.5 transition-colors cursor-pointer"
              style={{
                color: settings.zenHud ? 'var(--kc-accent)' : 'var(--kc-text-muted)',
                backgroundColor: settings.zenHud ? 'var(--kc-surface)' : 'transparent',
              }}
            >
              {settings.zenHud ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onNextContent}
              aria-label="New text or snippet"
              title="Next snippet / regenerate words"
              className="rounded p-1.5 transition-colors cursor-pointer"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onRestart}
              aria-label="Restart test"
              title="Restart test (Esc or Tab + Enter)"
              className="rounded p-1.5 transition-colors cursor-pointer"
              style={{ color: 'var(--kc-text-muted)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
