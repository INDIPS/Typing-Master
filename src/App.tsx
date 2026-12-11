import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfigBar } from './components/ConfigBar';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { ResultsDashboard } from './components/ResultsDashboard';
import { SandboxView } from './components/SandboxView';
import { SmartDrillPanel } from './components/SmartDrillPanel';
import { TypingCanvas } from './components/TypingCanvas';
import { VirtualKeyboard } from './components/VirtualKeyboard';
import { CODE_LANGUAGE_META, getSnippetsByLanguage } from './data/codeSnippets';
import {
  ENGLISH_200,
  FAMOUS_QUOTES,
  generateWordSequence,
  getHumanLanguageLabel,
} from './data/wordBanks';
import { analyzeWeaknesses, generateAdaptiveDrill } from './engine/adaptiveGenerator';
import { audioEngine } from './engine/audioEngine';
import {
  createInitialEngineState,
  finalizeSessionMetrics,
  pauseEngine,
  processBackspace,
  processCharacterInput,
  processManualTabInput,
  tickEngine,
} from './engine/keystrokeEngine';
import { tokenizeCode } from './engine/tokenizer';
import type {
  EngineOptions,
  EngineState,
  NavView,
  PersistedData,
  SandboxPreset,
  SessionSummary,
  SyntaxLanguage,
  TrackMode,
  UserSettings,
} from './engine/types';
import {
  createEmptyPersistedData,
  exportDataAsJson,
  importDataFromJson,
  isSessionPersonalBest,
  loadPersistedData,
  mergeTelemetry,
  savePersistedData,
} from './storage/persistence';

interface ActiveContent {
  track: TrackMode;
  text: string;
  syntaxLanguage: SyntaxLanguage;
  languageId: string;
  languageLabel: string;
  snippetTitle?: string;
  quoteAuthor?: string;
  drillTargets?: { chars: string[]; bigrams: string[] };
}

export default function App() {
  const [persisted, setPersisted] = useState<PersistedData>(() => loadPersistedData());
  const [activeView, setActiveView] = useState<NavView>('practice');
  const [practiceTrack, setPracticeTrack] = useState<'standard' | 'code'>('standard');
  const [snippetIndex, setSnippetIndex] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [sandboxPayload, setSandboxPayload] = useState<{
    title: string;
    language: SyntaxLanguage;
    code: string;
  } | null>(null);

  const [lastCompletedSession, setLastCompletedSession] = useState<SessionSummary | null>(null);
  const [isFocused, setIsFocused] = useState(true);
  const [lastPressedKey, setLastPressedKey] = useState<string | null>(null);
  const [chromeHidden, setChromeHidden] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const tabArmedUntilRef = useRef<number>(0);
  const lastSavedCompletionIdRef = useRef<string | null>(null);
  const lastMousePosRef = useRef<{ x: number; y: number } | null>(null);

  const settings = persisted.settings;

  // Apply theme CSS custom properties instantly via data-theme on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  // Persist changes to localStorage + IndexedDB backup
  useEffect(() => {
    savePersistedData(persisted);
  }, [persisted]);

  const buildContent = useCallback(
    (
      view: NavView,
      track: 'standard' | 'code',
      curSettings: UserSettings,
      sIdx: number,
      qIdx: number,
      customSandbox: { title: string; language: SyntaxLanguage; code: string } | null
    ): ActiveContent => {
      if (view === 'sandbox' && customSandbox) {
        const langLabel =
          customSandbox.language === 'plain'
            ? 'Plain Text'
            : CODE_LANGUAGE_META[customSandbox.language].label;
        return {
          track: 'sandbox',
          text: customSandbox.code,
          syntaxLanguage: customSandbox.language,
          languageId: `sandbox:${customSandbox.language}`,
          languageLabel: langLabel,
          snippetTitle: customSandbox.title,
        };
      }

      if (view === 'drill') {
        const profile = analyzeWeaknesses(persisted.charStats, persisted.bigramStats);
        const drill = generateAdaptiveDrill(
          profile,
          ENGLISH_200,
          curSettings.drillStyle,
          curSettings.timeLimit === 15 ? 30 : curSettings.timeLimit === 30 ? 45 : 70
        );
        return {
          track: 'adaptive',
          text: drill.text,
          syntaxLanguage: curSettings.drillStyle === 'code' ? 'symbols' : 'plain',
          languageId: `adaptive:${curSettings.drillStyle}`,
          languageLabel:
            curSettings.drillStyle === 'code' ? 'Smart Drill (Code)' : 'Smart Drill (Words)',
          drillTargets: { chars: drill.targetChars, bigrams: drill.targetBigrams },
        };
      }

      if (track === 'code') {
        const snippets = getSnippetsByLanguage(curSettings.codeLanguage);
        const snippet = snippets[sIdx % snippets.length];
        return {
          track: 'code',
          text: snippet.code,
          syntaxLanguage: snippet.language,
          languageId: snippet.language,
          languageLabel: CODE_LANGUAGE_META[snippet.language].label,
          snippetTitle: snippet.title,
        };
      }

      // Standard track
      if (curSettings.quotesMode) {
        const quote = FAMOUS_QUOTES[qIdx % FAMOUS_QUOTES.length];
        return {
          track: 'standard',
          text: quote.text,
          syntaxLanguage: 'plain',
          languageId: 'quotes',
          languageLabel: 'Quotes',
          quoteAuthor: quote.author,
        };
      }

      const wordCount =
        curSettings.timeLimit === 15
          ? 40
          : curSettings.timeLimit === 30
            ? 70
            : curSettings.timeLimit === 60
              ? 120
              : curSettings.timeLimit === 120
                ? 200
                : 45;

      const text = generateWordSequence(curSettings.humanLanguage, {
        wordCount,
        punctuation: curSettings.punctuation,
        numbers: curSettings.numbers,
      });

      return {
        track: 'standard',
        text,
        syntaxLanguage: 'plain',
        languageId: curSettings.humanLanguage,
        languageLabel: getHumanLanguageLabel(curSettings.humanLanguage),
      };
    },
    [persisted.charStats, persisted.bigramStats]
  );

  const [content, setContent] = useState<ActiveContent>(() =>
    buildContent('practice', 'standard', persisted.settings, 0, 0, null)
  );
  const [engine, setEngine] = useState<EngineState>(() =>
    createInitialEngineState(content.text)
  );

  const isTypingScreen =
    activeView === 'practice' ||
    activeView === 'drill' ||
    (activeView === 'sandbox' && sandboxPayload !== null);

  const isCodeLike =
    content.track === 'code' ||
    (content.track === 'sandbox' && content.syntaxLanguage !== 'plain') ||
    content.text.includes('\n');

  const effectiveTimeLimit =
    content.track === 'sandbox' || (content.track === 'standard' && settings.quotesMode)
      ? 'snippet'
      : settings.timeLimit;

  const engineOptions: EngineOptions = useMemo(
    () => ({
      practiceMode: settings.practiceMode,
      autoIndent: settings.autoIndent,
      isCodeLike,
      timeLimitSec: typeof effectiveTimeLimit === 'number' ? effectiveTimeLimit : null,
    }),
    [settings.practiceMode, settings.autoIndent, isCodeLike, effectiveTimeLimit]
  );

  // 1:1 character-aligned syntax tokens
  const tokens = useMemo(
    () => tokenizeCode(engine.target, content.syntaxLanguage),
    [engine.target, content.syntaxLanguage]
  );

  const resetWithContent = useCallback((nextContent: ActiveContent) => {
    setContent(nextContent);
    setEngine(createInitialEngineState(nextContent.text));
    setLastCompletedSession(null);
    lastSavedCompletionIdRef.current = null;
    requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
      setIsFocused(true);
    });
  }, []);

  const handleRestartSame = useCallback(() => {
    setEngine(createInitialEngineState(content.text));
    setLastCompletedSession(null);
    lastSavedCompletionIdRef.current = null;
    requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
      setIsFocused(true);
    });
  }, [content.text]);

  const handleNextContent = useCallback(() => {
    const nextSIdx = practiceTrack === 'code' ? snippetIndex + 1 : snippetIndex;
    const nextQIdx =
      practiceTrack === 'standard' && settings.quotesMode ? quoteIndex + 1 : quoteIndex;
    setSnippetIndex(nextSIdx);
    setQuoteIndex(nextQIdx);
    const next = buildContent(
      activeView,
      practiceTrack,
      settings,
      nextSIdx,
      nextQIdx,
      sandboxPayload
    );
    resetWithContent(next);
  }, [
    activeView,
    practiceTrack,
    settings,
    snippetIndex,
    quoteIndex,
    sandboxPayload,
    buildContent,
    resetWithContent,
  ]);

  const handleUpdateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      const nextSettings: UserSettings = { ...settings, ...patch };
      setPersisted((prev) => ({ ...prev, settings: nextSettings }));

      const contentAffectingKeys: (keyof UserSettings)[] = [
        'humanLanguage',
        'codeLanguage',
        'punctuation',
        'numbers',
        'quotesMode',
        'timeLimit',
        'drillStyle',
      ];
      const needsRegenerate = contentAffectingKeys.some((k) => k in patch);
      if (needsRegenerate && isTypingScreen) {
        const next = buildContent(
          activeView,
          practiceTrack,
          nextSettings,
          0,
          quoteIndex,
          sandboxPayload
        );
        if ('codeLanguage' in patch) setSnippetIndex(0);
        resetWithContent(next);
      }
    },
    [
      settings,
      isTypingScreen,
      activeView,
      practiceTrack,
      quoteIndex,
      sandboxPayload,
      buildContent,
      resetWithContent,
    ]
  );

  const handleChangeTrack = useCallback(
    (track: 'standard' | 'code') => {
      setPracticeTrack(track);
      const nextSettings =
        track === 'code' && settings.timeLimit !== 'snippet'
          ? { ...settings, timeLimit: 'snippet' as const }
          : settings;
      if (nextSettings !== settings) {
        setPersisted((prev) => ({ ...prev, settings: nextSettings }));
      }
      const next = buildContent('practice', track, nextSettings, 0, quoteIndex, null);
      setSnippetIndex(0);
      resetWithContent(next);
    },
    [settings, quoteIndex, buildContent, resetWithContent]
  );

  const handleSelectView = useCallback(
    (view: NavView) => {
      setActiveView(view);
      setLastCompletedSession(null);
      if (view === 'sandbox') {
        setSandboxPayload(null);
        return;
      }
      if (view === 'practice' || view === 'drill') {
        const next = buildContent(
          view,
          practiceTrack,
          settings,
          snippetIndex,
          quoteIndex,
          null
        );
        resetWithContent(next);
      }
    },
    [practiceTrack, settings, snippetIndex, quoteIndex, buildContent, resetWithContent]
  );

  const handleLaunchSmartDrill = useCallback(() => {
    setActiveView('drill');
    const next = buildContent('drill', practiceTrack, settings, snippetIndex, quoteIndex, null);
    resetWithContent(next);
  }, [practiceTrack, settings, snippetIndex, quoteIndex, buildContent, resetWithContent]);

  const handleStartSandbox = useCallback(
    (payload: { title: string; language: SyntaxLanguage; code: string }) => {
      setSandboxPayload(payload);
      setActiveView('sandbox');
      const next = buildContent('sandbox', practiceTrack, settings, 0, 0, payload);
      resetWithContent(next);
    },
    [practiceTrack, settings, buildContent, resetWithContent]
  );

  // Timer loop for live countdown & HUD updates while running
  useEffect(() => {
    if (engine.status !== 'running') return;
    const interval = window.setInterval(() => {
      setEngine((prev) => tickEngine(prev, performance.now(), engineOptions));
    }, 100);
    return () => window.clearInterval(interval);
  }, [engine.status, engineOptions]);

  // Finalize & persist completed session exactly once per completion
  useEffect(() => {
    if (engine.status !== 'completed') return;
    const completionSignature = `${engine.startTimeMs}-${engine.totalKeystrokes}-${engine.cursor}`;
    if (lastSavedCompletionIdRef.current === completionSignature) return;
    lastSavedCompletionIdRef.current = completionSignature;

    const metrics = finalizeSessionMetrics(engine);
    const summary: SessionSummary = {
      id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      track: content.track,
      language: content.languageId,
      languageLabel: content.languageLabel,
      snippetTitle: content.snippetTitle,
      practiceMode: settings.practiceMode,
      timeLimit: effectiveTimeLimit,
      ...metrics,
    };

    setPersisted((prev) => {
      const pb = isSessionPersonalBest(summary, prev.sessions);
      summary.isPersonalBest = pb;
      return {
        ...prev,
        sessions: [summary, ...prev.sessions].slice(0, 500),
        charStats: mergeTelemetry(prev.charStats, summary.charStats),
        bigramStats: mergeTelemetry(prev.bigramStats, summary.bigramStats),
      };
    });

    setLastCompletedSession(summary);
  }, [
    engine,
    content.track,
    content.languageId,
    content.languageLabel,
    content.snippetTitle,
    settings.practiceMode,
    effectiveTimeLimit,
  ]);

  // Pause automatically when focus is lost mid-session
  const handleFocusChange = useCallback((focused: boolean) => {
    setIsFocused(focused);
    if (!focused) {
      setEngine((prev) => (prev.status === 'running' ? pauseEngine(prev, performance.now()) : prev));
    }
  }, []);

  // Core keydown handler on hidden input
  const handleKeyInput = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.metaKey || (e.ctrlKey && e.key !== 'Backspace')) {
        return;
      }

      const now = performance.now();

      // Instant restart via Esc
      if (e.key === 'Escape') {
        e.preventDefault();
        handleRestartSame();
        return;
      }

      // Tab handling: never lose focus!
      if (e.key === 'Tab') {
        e.preventDefault();
        const tabResult = processManualTabInput(engine, now, engineOptions);
        if (tabResult.consumed) {
          setEngine(tabResult.state);
          if (tabResult.sound === 'key') audioEngine.playKey(settings.soundProfile);
          tabArmedUntilRef.current = 0;
        } else {
          // Arm Tab + Enter quick restart for 750ms
          tabArmedUntilRef.current = now + 750;
        }
        return;
      }

      // Tab + Enter quick restart
      if (e.key === 'Enter' && now <= tabArmedUntilRef.current) {
        e.preventDefault();
        tabArmedUntilRef.current = 0;
        handleNextContent();
        return;
      }

      // Backspace / Ctrl+Backspace
      if (e.key === 'Backspace') {
        e.preventDefault();
        const wordDelete = e.ctrlKey || e.altKey;
        const result = processBackspace(engine, wordDelete, now);
        if (result.consumed) {
          setEngine(result.state);
          audioEngine.playKey(settings.soundProfile);
        }
        return;
      }

      // Enter key for newlines
      if (e.key === 'Enter') {
        e.preventDefault();
        setLastPressedKey('Enter');
        setChromeHidden(true);
        const result = processCharacterInput(engine, '\n', now, engineOptions);
        if (result.consumed) {
          setEngine(result.state);
          if (result.sound === 'key') audioEngine.playKey(settings.soundProfile);
          else if (result.sound === 'error') audioEngine.playError(settings.soundProfile);
        }
        return;
      }

      // Printable single characters (full UTF-8 / diacritic compatible)
      if (e.key.length === 1) {
        e.preventDefault();
        setLastPressedKey(e.key);
        setChromeHidden(true);
        const result = processCharacterInput(engine, e.key, now, engineOptions);
        if (result.consumed) {
          setEngine(result.state);
          if (result.sound === 'key') audioEngine.playKey(settings.soundProfile);
          else if (result.sound === 'error') audioEngine.playError(settings.soundProfile);
        }
      }
    },
    [engine, engineOptions, settings.soundProfile, handleRestartSame, handleNextContent]
  );

  // Global window listener so "press any key to resume" and Esc/Tab+Enter work even if focus drifted
  useEffect(() => {
    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (!isTypingScreen) return;
      const target = e.target as HTMLElement | null;
      const isFormField =
        target &&
        target !== inputRef.current &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (isFormField) return;

      if (lastCompletedSession) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleRestartSame();
        } else if (e.key === 'Tab') {
          e.preventDefault();
          tabArmedUntilRef.current = performance.now() + 750;
        } else if (e.key === 'Enter' && performance.now() <= tabArmedUntilRef.current) {
          e.preventDefault();
          tabArmedUntilRef.current = 0;
          handleNextContent();
        }
        return;
      }

      if (document.activeElement !== inputRef.current) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleRestartSame();
          return;
        }
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          inputRef.current?.focus({ preventScroll: true });
          setIsFocused(true);
        }
      }
    };

    window.addEventListener('keydown', onWindowKeyDown);
    return () => window.removeEventListener('keydown', onWindowKeyDown);
  }, [isTypingScreen, lastCompletedSession, handleRestartSame, handleNextContent]);

  // Focus input when entering typing screen
  useEffect(() => {
    if (isTypingScreen && !lastCompletedSession) {
      inputRef.current?.focus({ preventScroll: true });
      setIsFocused(true);
    }
  }, [isTypingScreen, lastCompletedSession]);

  // Reveal faded navigation chrome smoothly on deliberate mouse movement or non-running status
  useEffect(() => {
    if (engine.status !== 'running') {
      setChromeHidden(false);
    }
  }, [engine.status]);

  useEffect(() => {
    if (!chromeHidden) return;
    const onMouseMove = (e: MouseEvent) => {
      const prev = lastMousePosRef.current;
      if (!prev) {
        lastMousePosRef.current = { x: e.clientX, y: e.clientY };
        return;
      }
      const dist = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
      if (dist > 14) {
        setChromeHidden(false);
        lastMousePosRef.current = null;
      }
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      lastMousePosRef.current = null;
    };
  }, [chromeHidden]);

  // Clear lastPressedKey highlight cleanly
  useEffect(() => {
    if (!lastPressedKey) return;
    const t = window.setTimeout(() => setLastPressedKey(null), 130);
    return () => window.clearTimeout(t);
  }, [lastPressedKey]);

  const handleExportJson = () => {
    const json = exportDataAsJson(persisted);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keycraft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (jsonText: string) => {
    try {
      const imported = importDataFromJson(jsonText);
      setPersisted(imported);
      return {
        ok: true,
        message: `Imported ${imported.sessions.length} sessions and ${Object.keys(imported.charStats).length} character telemetry records.`,
      };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Failed to import JSON backup.',
      };
    }
  };

  const handleClearHistory = () => {
    const empty = createEmptyPersistedData();
    setPersisted((prev) => ({
      ...empty,
      settings: prev.settings,
      sandboxPresets: prev.sandboxPresets,
    }));
  };

  const handleSaveSandboxPreset = (preset: Omit<SandboxPreset, 'id' | 'updatedAt'>) => {
    const created: SandboxPreset = {
      ...preset,
      id: `preset_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: Date.now(),
    };
    setPersisted((prev) => ({
      ...prev,
      sandboxPresets: [created, ...prev.sandboxPresets].slice(0, 30),
    }));
  };

  const handleDeleteSandboxPreset = (id: string) => {
    setPersisted((prev) => ({
      ...prev,
      sandboxPresets: prev.sandboxPresets.filter((p) => p.id !== id),
    }));
  };

  const isActivelyTyping =
    isTypingScreen && engine.status === 'running' && !lastCompletedSession && chromeHidden;
  const nextExpectedChar =
    engine.cursor < engine.target.length ? engine.target[engine.cursor] : null;

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: 'var(--kc-bg)', color: 'var(--kc-text)' }}
    >
      <Header
        activeView={activeView}
        onSelectView={handleSelectView}
        theme={settings.theme}
        onChangeTheme={(theme) => handleUpdateSettings({ theme })}
        isTypingActive={isActivelyTyping}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-6 px-6 py-8">
        {activeView === 'history' && (
          <HistoryView
            sessions={persisted.sessions}
            charStats={persisted.charStats}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onClearHistory={handleClearHistory}
            onGoPractice={() => handleSelectView('practice')}
          />
        )}

        {activeView === 'sandbox' && sandboxPayload === null && (
          <SandboxView
            presets={persisted.sandboxPresets}
            onStartSandbox={handleStartSandbox}
            onSavePreset={handleSaveSandboxPreset}
            onDeletePreset={handleDeleteSandboxPreset}
          />
        )}

        {isTypingScreen && lastCompletedSession && (
          <ResultsDashboard
            session={lastCompletedSession}
            onNextTest={handleNextContent}
            onRetrySame={handleRestartSame}
            onLaunchSmartDrill={handleLaunchSmartDrill}
          />
        )}

        {isTypingScreen && !lastCompletedSession && (
          <>
            {activeView === 'drill' && (
              <SmartDrillPanel
                charStats={persisted.charStats}
                bigramStats={persisted.bigramStats}
                drillStyle={settings.drillStyle}
                onChangeDrillStyle={(drillStyle) => handleUpdateSettings({ drillStyle })}
                onStartDrill={handleNextContent}
                targetChars={content.drillTargets?.chars ?? []}
                targetBigrams={content.drillTargets?.bigrams ?? []}
                isActiveTyping={isActivelyTyping}
              />
            )}

            {activeView === 'sandbox' && sandboxPayload !== null && (
              <div
                className={`mx-auto flex w-full max-w-5xl items-center justify-between transition-opacity duration-200 ${
                  isActivelyTyping ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
              >
                <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--kc-text-muted)' }}>
                  <span className="font-medium" style={{ color: 'var(--kc-text-strong)' }}>
                    {sandboxPayload.title}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{content.languageLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSandboxPayload(null)}
                  className="rounded border px-3 py-1.5 text-xs font-medium cursor-pointer"
                  style={{
                    backgroundColor: 'var(--kc-surface)',
                    borderColor: 'var(--kc-border)',
                    color: 'var(--kc-text-strong)',
                  }}
                >
                  Edit Custom Snippet
                </button>
              </div>
            )}

            <ConfigBar
              track={content.track}
              onChangeTrack={handleChangeTrack}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onRestart={handleRestartSame}
              onNextContent={handleNextContent}
              isTypingActive={isActivelyTyping}
              snippetTitle={content.snippetTitle}
            />

            <TypingCanvas
              engine={engine}
              tokens={tokens}
              isCodeLike={isCodeLike}
              caretStyle={settings.caretStyle}
              practiceMode={settings.practiceMode}
              timeLimit={effectiveTimeLimit}
              zenHud={settings.zenHud}
              isFocused={isFocused}
              onFocusChange={handleFocusChange}
              onKeyInput={handleKeyInput}
              onRestart={handleRestartSame}
              inputRef={inputRef}
              quoteAuthor={content.quoteAuthor}
            />

            {settings.showKeyboard && (
              <div className="mt-1">
                <VirtualKeyboard
                  mode="live"
                  nextChar={nextExpectedChar}
                  lastPressedKey={lastPressedKey}
                  showFingerZones={settings.showFingerZones}
                  onToggleFingerZones={() =>
                    handleUpdateSettings({ showFingerZones: !settings.showFingerZones })
                  }
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
