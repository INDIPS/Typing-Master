import React from 'react';
import { Palette } from 'lucide-react';
import type { NavView, ThemeId } from '../engine/types';

export const THEME_OPTIONS: { id: ThemeId; label: string }[] = [
  { id: 'tokyo-night', label: 'Tokyo Night' },
  { id: 'monokai-pro', label: 'Monokai Pro' },
  { id: 'gruvbox-dark', label: 'Gruvbox Dark' },
  { id: 'paper-light', label: 'Paper Light' },
];

interface HeaderProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  theme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
  isTypingActive: boolean;
}

const NAV_ITEMS: { id: NavView; label: string }[] = [
  { id: 'practice', label: 'Practice' },
  { id: 'drill', label: 'Smart Drill' },
  { id: 'history', label: 'History' },
  { id: 'sandbox', label: 'Sandbox' },
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onSelectView,
  theme,
  onChangeTheme,
  isTypingActive,
}) => {
  return (
    <header
      className={`w-full border-b transition-opacity duration-200 hover:opacity-100 ${
        isTypingActive ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        borderColor: 'var(--kc-border)',
        backgroundColor: 'var(--kc-bg)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('practice')}
          className="font-mono-code text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 cursor-pointer"
          style={{
            color: 'var(--kc-text-strong)',
            outlineColor: 'var(--kc-accent)',
          }}
        >
          Keycraft
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-6 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className="relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
                style={{
                  color: isActive ? 'var(--kc-text-strong)' : 'var(--kc-text-muted)',
                  outlineColor: 'var(--kc-accent)',
                }}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute right-0 bottom-0 left-0 h-0.5"
                    style={{ backgroundColor: 'var(--kc-accent)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary theme switcher control */}
        <div className="flex items-center gap-2 shrink-0">
          <Palette
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--kc-text-muted)' }}
            aria-hidden="true"
          />
          <label htmlFor="theme-select" className="sr-only">
            Editor theme
          </label>
          <select
            id="theme-select"
            aria-label="Editor theme"
            value={theme}
            onChange={(e) => onChangeTheme(e.target.value as ThemeId)}
            className="rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: 'var(--kc-surface)',
              borderColor: 'var(--kc-border)',
              color: 'var(--kc-text-strong)',
              outlineColor: 'var(--kc-accent)',
            }}
          >
            {THEME_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
};
