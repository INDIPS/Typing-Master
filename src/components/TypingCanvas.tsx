import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { computeLiveStats } from '../engine/keystrokeEngine';
import type {
  CaretStyle,
  EngineState,
  PracticeMode,
  TimeLimit,
  TokenKind,
  TypedCell,
} from '../engine/types';

export interface DisplayLine {
  lineIndex: number;
  startOffset: number;
  endOffset: number; // exclusive
  text: string;
  hasNewline: boolean;
  leadingSpaces: number;
}

/**
 * Split text into logical display lines for O(1) line-memoized rendering:
 * - Code / multiline text splits strictly on '\n' (preserving the '\n' index at line end).
 * - Single-line prose wraps cleanly at word boundaries (~58 chars) so auto-scrolling and
 *   line memoization work identically with zero layout shift.
 */
export function buildDisplayLines(target: string, isCodeLike: boolean): DisplayLine[] {
  if (target.length === 0) return [];

  if (isCodeLike || target.includes('\n')) {
    const lines: DisplayLine[] = [];
    let start = 0;
    let lineIndex = 0;

    for (let i = 0; i <= target.length; i++) {
      const isNewline = i < target.length && target[i] === '\n';
      const isEnd = i === target.length;

      if (isNewline || isEnd) {
        if (isEnd && start === target.length && lines.length > 0) break;
        const text = target.slice(start, i);
        let leadingSpaces = 0;
        while (leadingSpaces < text.length && text[leadingSpaces] === ' ') {
          leadingSpaces++;
        }
        lines.push({
          lineIndex,
          startOffset: start,
          endOffset: isNewline ? i + 1 : i,
          text,
          hasNewline: isNewline,
          leadingSpaces,
        });
        lineIndex++;
        start = i + 1;
      }
    }
    return lines;
  }

  // Prose line wrapping at word boundaries
  const maxCols = 66;
  const lines: DisplayLine[] = [];
  let start = 0;
  let lineIndex = 0;

  while (start < target.length) {
    if (target.length - start <= maxCols) {
      lines.push({
        lineIndex,
        startOffset: start,
        endOffset: target.length,
        text: target.slice(start),
        hasNewline: false,
        leadingSpaces: 0,
      });
      break;
    }

    // Find last space within maxCols
    let breakAt = target.lastIndexOf(' ', start + maxCols);
    if (breakAt <= start) {
      // Single long token; break at next space or maxCols
      const nextSpace = target.indexOf(' ', start + maxCols);
      breakAt = nextSpace === -1 ? target.length : nextSpace;
    }

    const endOffset = breakAt < target.length ? breakAt + 1 : breakAt;
    lines.push({
      lineIndex,
      startOffset: start,
      endOffset,
      text: target.slice(start, endOffset),
      hasNewline: false,
      leadingSpaces: 0,
    });
    lineIndex++;
    start = endOffset;
  }

  return lines;
}

interface TypingLineProps {
  line: DisplayLine;
  cellsSlice: TypedCell[];
  tokensSlice: TokenKind[];
  isCodeLike: boolean;
  isActiveLine: boolean;
  activeOffsetInLine: number; // -1 if not in this line
  strictFlashSeq: number;
  strictFlashChar: string | null;
  lineRefCallback: (el: HTMLDivElement | null) => void;
}

const TypingLine = React.memo<TypingLineProps>(
  ({
    line,
    cellsSlice,
    tokensSlice,
    isCodeLike,
    isActiveLine,
    activeOffsetInLine,
    strictFlashSeq,
    strictFlashChar,
    lineRefCallback,
  }) => {
    const indentGuides = isCodeLike ? Math.floor(line.leadingSpaces / 2) : 0;

    return (
      <div
        ref={lineRefCallback}
        data-line-index={line.lineIndex}
        className="relative flex items-baseline whitespace-pre font-mono-code"
        style={{
          height: isCodeLike ? '1.95rem' : '2.55rem',
          lineHeight: isCodeLike ? '1.95rem' : '2.55rem',
          fontSize: isCodeLike ? '0.95rem' : '1.3rem',
        }}
      >
        {/* Line number gutter in Code/Sandbox mode */}
        {isCodeLike && (
          <span
            aria-hidden="true"
            className="mr-5 inline-block w-7 shrink-0 select-none text-right text-xs tabular-nums"
            style={{
              color: isActiveLine ? 'var(--kc-accent)' : 'var(--kc-text-dim)',
              opacity: isActiveLine ? 1 : 0.65,
            }}
          >
            {line.lineIndex + 1}
          </span>
        )}

        <div className="relative inline-flex items-baseline">
          {/* Dimmed vertical indentation guides for leading whitespace in code */}
          {indentGuides > 0 &&
            Array.from({ length: indentGuides }, (_, g) => (
              <span
                key={g}
                aria-hidden="true"
                className="pointer-events-none absolute top-0.5 bottom-0.5 w-px"
                style={{
                  left: `${g * 2}ch`,
                  backgroundColor: 'var(--kc-indent-guide)',
                }}
              />
            ))}

          {Array.from({ length: line.endOffset - line.startOffset }, (_, localIdx) => {
            const isNewlineChar = line.hasNewline && localIdx === line.text.length;
            const rawChar = isNewlineChar ? '\n' : line.text[localIdx];
            const cell = cellsSlice[localIdx];
            const tokenKind = tokensSlice[localIdx] ?? 'plain';
            const isCursorChar = isActiveLine && localIdx === activeOffsetInLine;
            const showStrictError = isCursorChar && strictFlashSeq > 0 && strictFlashChar !== null;

            let className = `tok-${tokenKind}-dim`;
            if (cell?.kind === 'auto-indent') {
              className = 'tok-auto-indent';
            } else if (cell?.kind === 'typed') {
              className = cell.correct ? `tok-${tokenKind}-ok` : 'tok-err';
            }

            if (showStrictError) {
              className = 'tok-err kc-strict-shake';
            }

            // Render explicit newline glyph '↵' for code newlines
            const displayGlyph = isNewlineChar
              ? '↵'
              : cell?.kind === 'typed' && !cell.correct && rawChar === ' '
                ? '·'
                : rawChar;

            return (
              <span
                key={localIdx}
                data-char-offset={localIdx}
                className={`${className} relative inline-block`}
                style={
                  isNewlineChar
                    ? {
                        fontSize: '0.82em',
                        opacity: cell?.kind === 'typed' ? (cell.correct ? 0.85 : 1) : 0.45,
                        paddingLeft: '0.15ch',
                      }
                    : undefined
                }
              >
                {displayGlyph}
              </span>
            );
          })}
        </div>
      </div>
    );
  },
  (prev, next) => {
    if (
      prev.line !== next.line ||
      prev.isCodeLike !== next.isCodeLike ||
      prev.isActiveLine !== next.isActiveLine ||
      prev.activeOffsetInLine !== next.activeOffsetInLine
    ) {
      return false;
    }
    if (next.isActiveLine && prev.strictFlashSeq !== next.strictFlashSeq) {
      return false;
    }
    if (prev.cellsSlice.length !== next.cellsSlice.length) return false;
    for (let i = 0; i < prev.cellsSlice.length; i++) {
      if (prev.cellsSlice[i] !== next.cellsSlice[i]) return false;
    }
    return true;
  }
);

TypingLine.displayName = 'TypingLine';

interface TypingCanvasProps {
  engine: EngineState;
  tokens: TokenKind[];
  isCodeLike: boolean;
  caretStyle: CaretStyle;
  practiceMode: PracticeMode;
  timeLimit: TimeLimit;
  zenHud: boolean;
  isFocused: boolean;
  onFocusChange: (focused: boolean) => void;
  onKeyInput: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onRestart: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  quoteAuthor?: string;
}

export const TypingCanvas: React.FC<TypingCanvasProps> = ({
  engine,
  tokens,
  isCodeLike,
  caretStyle,
  practiceMode,
  timeLimit,
  zenHud,
  isFocused,
  onFocusChange,
  onKeyInput,
  inputRef,
  quoteAuthor,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const [caretPos, setCaretPos] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
    visible: boolean;
  }>({ x: 0, y: 0, w: 2, h: 24, visible: false });

  const lines = useMemo(
    () => buildDisplayLines(engine.target, isCodeLike),
    [engine.target, isCodeLike]
  );

  // Locate active line index in O(log N) or linear scan (lines < 100)
  const activeLineIndex = useMemo(() => {
    if (lines.length === 0) return 0;
    for (let i = 0; i < lines.length; i++) {
      if (engine.cursor < lines[i].endOffset) {
        return i;
      }
    }
    return lines.length - 1;
  }, [lines, engine.cursor]);

  const activeLine = lines[activeLineIndex];
  const activeOffsetInLine = activeLine ? engine.cursor - activeLine.startOffset : 0;

  // Compute smooth vertical scroll offset to keep active line centered in a 4–6 line window
  const lineHeightPx = isCodeLike ? 31.2 : 40.8;
  const visibleLines = isCodeLike ? 6 : 4;
  const viewportHeightPx = Math.round(lineHeightPx * visibleLines);
  const targetAnchorLine = isCodeLike ? 2 : 1;
  const maxScrollLines = Math.max(0, lines.length - visibleLines);
  const scrollLineOffset = Math.min(
    maxScrollLines,
    Math.max(0, activeLineIndex - targetAnchorLine)
  );
  const translateYPx = Math.round(scrollLineOffset * lineHeightPx);

  // Measure caret position relative to innerRef using direct DOM child lookup
  useLayoutEffect(() => {
    const inner = innerRef.current;
    const lineEl = lineRefs.current.get(activeLineIndex);
    if (!inner || !lineEl) return;

    const charEl = lineEl.querySelector<HTMLSpanElement>(
      `[data-char-offset="${activeOffsetInLine}"]`
    );

    const innerRect = inner.getBoundingClientRect();
    if (charEl) {
      const charRect = charEl.getBoundingClientRect();
      setCaretPos({
        x: charRect.left - innerRect.left,
        y: charRect.top - innerRect.top,
        w: Math.max(charRect.width, 9),
        h: charRect.height,
        visible: true,
      });
    } else {
      // End of line fallback
      const lastChar = lineEl.querySelector<HTMLSpanElement>('[data-char-offset]:last-of-type');
      if (lastChar) {
        const lastRect = lastChar.getBoundingClientRect();
        setCaretPos({
          x: lastRect.right - innerRect.left,
          y: lastRect.top - innerRect.top,
          w: Math.max(lastRect.width, 9),
          h: lastRect.height,
          visible: true,
        });
      }
    }
  }, [activeLineIndex, activeOffsetInLine, lines, isCodeLike, engine.target]);

  // Re-measure caret on window resize
  useEffect(() => {
    const onResize = () => {
      const inner = innerRef.current;
      const lineEl = lineRefs.current.get(activeLineIndex);
      if (!inner || !lineEl) return;
      const charEl = lineEl.querySelector<HTMLSpanElement>(
        `[data-char-offset="${activeOffsetInLine}"]`
      );
      if (!charEl) return;
      const innerRect = inner.getBoundingClientRect();
      const charRect = charEl.getBoundingClientRect();
      setCaretPos({
        x: charRect.left - innerRect.left,
        y: charRect.top - innerRect.top,
        w: Math.max(charRect.width, 9),
        h: charRect.height,
        visible: true,
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeLineIndex, activeOffsetInLine]);

  // Live HUD calculations
  const nowMs = engine.status === 'running' ? performance.now() : 0;
  const live = computeLiveStats(engine, nowMs);
  const progressPct =
    engine.target.length > 0 ? Math.min(100, (engine.cursor / engine.target.length) * 100) : 0;

  const timerDisplay = useMemo(() => {
    if (typeof timeLimit === 'number') {
      const remaining = Math.max(0, timeLimit - engine.elapsedMs / 1000);
      return `${Math.ceil(remaining)}s`;
    }
    const elapsedSec = Math.floor(engine.elapsedMs / 1000);
    return `${elapsedSec}s`;
  }, [timeLimit, engine.elapsedMs]);

  const caretTransform = useMemo(() => {
    if (caretStyle === 'underline') {
      return `translate3d(${caretPos.x}px, ${caretPos.y + caretPos.h - 3}px, 0)`;
    }
    return `translate3d(${caretPos.x}px, ${caretPos.y + 2}px, 0)`;
  }, [caretPos, caretStyle]);

  const caretDimensions = useMemo(() => {
    if (caretStyle === 'block') {
      return {
        width: `${caretPos.w}px`,
        height: `${Math.max(16, caretPos.h - 4)}px`,
        opacity: 0.34,
        borderRadius: '2px',
      };
    }
    if (caretStyle === 'underline') {
      return {
        width: `${caretPos.w}px`,
        height: '2.5px',
        opacity: 1,
        borderRadius: '1px',
      };
    }
    return {
      width: '2.5px',
      height: `${Math.max(16, caretPos.h - 4)}px`,
      opacity: 1,
      borderRadius: '1px',
    };
  }, [caretPos, caretStyle]);

  const handleContainerClick = () => {
    inputRef.current?.focus({ preventScroll: true });
    onFocusChange(true);
  };

  const showBlurOverlay = !isFocused && engine.status !== 'completed';

  return (
    <section
      aria-label="Typing canvas"
      className="mx-auto flex w-full max-w-5xl flex-col gap-3"
      data-testid="typing-canvas"
      data-status={engine.status}
    >
      {/* Minimal Live HUD */}
      <div
        className={`flex items-baseline justify-between px-1 transition-opacity duration-200 ${
          zenHud && engine.status === 'running' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex items-baseline gap-6 font-mono-code tabular-nums">
          <div className="flex items-baseline gap-1.5">
            <span
              className="text-2xl font-semibold"
              style={{ color: 'var(--kc-accent)' }}
              data-testid="hud-timer"
            >
              {timerDisplay}
            </span>
          </div>

          <div className="flex items-baseline gap-1.5 text-sm">
            <span style={{ color: 'var(--kc-text-muted)' }}>WPM</span>
            <span
              className="text-lg font-semibold"
              style={{ color: 'var(--kc-text-strong)' }}
              data-testid="hud-wpm"
            >
              {engine.status === 'idle' ? '0' : Math.round(live.netWpm)}
            </span>
          </div>

          <div className="flex items-baseline gap-1.5 text-sm">
            <span style={{ color: 'var(--kc-text-muted)' }}>Acc</span>
            <span
              className="text-lg font-semibold"
              style={{ color: 'var(--kc-text-strong)' }}
              data-testid="hud-acc"
            >
              {Math.round(live.accuracy)}%
            </span>
          </div>
        </div>

        <div
          className="flex items-center gap-3 text-xs tabular-nums"
          style={{ color: 'var(--kc-text-muted)' }}
        >
          {practiceMode === 'strict' && (
            <span style={{ color: 'var(--kc-warning)' }}>Strict correction</span>
          )}
          {practiceMode === 'strict' && <span aria-hidden="true">·</span>}
          <span>
            {engine.cursor} / {engine.target.length} chars
          </span>
        </div>
      </div>

      {/* Slim progress hairline */}
      <div
        className="h-0.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--kc-surface)' }}
      >
        <div
          className="h-full transition-transform duration-150 origin-left"
          style={{
            backgroundColor: 'var(--kc-accent)',
            transform: `scaleX(${progressPct / 100})`,
          }}
        />
      </div>

      {/* Focusable Typing Surface */}
      <div
        ref={containerRef}
        onClick={handleContainerClick}
        className="relative w-full overflow-hidden rounded-lg border px-6 py-5 cursor-text select-none"
        style={{
          backgroundColor: 'var(--kc-bg-elevated)',
          borderColor: isFocused ? 'var(--kc-border-subtle)' : 'var(--kc-border)',
          height: `${viewportHeightPx + 40}px`,
        }}
      >
        {/* Hidden input capturing raw keystrokes with zero browser autocorrect */}
        <input
          ref={inputRef}
          type="text"
          aria-label="Typing input"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          value=""
          onChange={() => {
            // Keystrokes are captured deterministically via onKeyDown for <16ms latency
          }}
          onKeyDown={onKeyInput}
          onFocus={() => onFocusChange(true)}
          onBlur={() => onFocusChange(false)}
          className="absolute top-0 left-0 h-px w-px opacity-0 pointer-events-none"
        />

        {/* Auto-scrolling line viewport */}
        <div
          className={`relative w-full overflow-hidden transition-[filter] duration-200 ${
            showBlurOverlay ? 'blur-[2.5px] opacity-50' : 'blur-0 opacity-100'
          }`}
          style={{ height: `${viewportHeightPx}px` }}
        >
          <div
            ref={innerRef}
            className="relative will-change-transform transition-transform duration-150 ease-out"
            style={{
              transform: `translate3d(0, -${translateYPx}px, 0)`,
            }}
          >
            {/* Hardware-accelerated smooth caret */}
            {caretPos.visible && isFocused && engine.status !== 'completed' && (
              <div
                aria-hidden="true"
                data-testid="smooth-caret"
                className={`kc-caret ${engine.status === 'idle' ? 'kc-caret-blink' : ''}`}
                style={{
                  transform: caretTransform,
                  ...caretDimensions,
                }}
              />
            )}

            {lines.map((line) => {
              const isActive = line.lineIndex === activeLineIndex;
              const cellsSlice = engine.cells.slice(line.startOffset, line.endOffset);
              const tokensSlice = tokens.slice(line.startOffset, line.endOffset);
              return (
                <TypingLine
                  key={`${line.lineIndex}-${line.startOffset}`}
                  line={line}
                  cellsSlice={cellsSlice}
                  tokensSlice={tokensSlice}
                  isCodeLike={isCodeLike}
                  isActiveLine={isActive}
                  activeOffsetInLine={isActive ? activeOffsetInLine : -1}
                  strictFlashSeq={isActive ? (engine.strictErrorFlash?.seq ?? 0) : 0}
                  strictFlashChar={isActive ? (engine.strictErrorFlash?.char ?? null) : null}
                  lineRefCallback={(el) => {
                    if (el) lineRefs.current.set(line.lineIndex, el);
                    else lineRefs.current.delete(line.lineIndex);
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Translucent blur overlay when focus is lost */}
        {showBlurOverlay && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center"
            style={{ backgroundColor: 'rgba(15, 17, 26, 0.24)' }}
          >
            <button
              type="button"
              onClick={handleContainerClick}
              className="rounded-md border px-5 py-2.5 text-sm font-medium shadow-sm cursor-pointer"
              style={{
                backgroundColor: 'var(--kc-surface)',
                borderColor: 'var(--kc-border)',
                color: 'var(--kc-text-strong)',
              }}
            >
              Click or press any key to resume
            </button>
          </div>
        )}
      </div>

      {/* Subtle bottom hint / quote attribution */}
      <div
        className={`flex items-center justify-between px-1 text-xs transition-opacity duration-200 ${
          engine.status === 'running' ? 'opacity-35' : 'opacity-90'
        }`}
        style={{ color: 'var(--kc-text-muted)' }}
      >
        <div className="flex items-center gap-3">
          <span>Esc or Tab + Enter to restart</span>
          <span aria-hidden="true">·</span>
          <span>Ctrl + Backspace deletes word</span>
        </div>
        {quoteAuthor && <span>— {quoteAuthor}</span>}
      </div>
    </section>
  );
};
