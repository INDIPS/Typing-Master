import {
  buildSecondBuckets,
  calculateAccuracy,
  calculateConsistency,
  calculateNetWpm,
  calculateRawWpm,
  countTypedCells,
} from './metrics';
import type {
  BigramTelemetry,
  CharTelemetry,
  EngineOptions,
  EngineState,
  KeystrokeRecord,
  TypedCell,
} from './types';

const MAX_LATENCY_SAMPLE_MS = 2500;

export function normalizeLineEndingsAndTabs(input: string, spacesPerTab = 2): string {
  const normalizedLines = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const spaces = ' '.repeat(spacesPerTab);
  return normalizedLines.replace(/\t/g, spaces);
}

export function createInitialEngineState(target: string): EngineState {
  const cleanTarget = normalizeLineEndingsAndTabs(target);
  return {
    target: cleanTarget,
    cells: new Array<TypedCell>(cleanTarget.length).fill(null),
    cursor: 0,
    status: 'idle',
    startTimeMs: null,
    pausedAccumulatedMs: 0,
    pauseStartedMs: null,
    lastKeystrokeMs: null,
    lastExpectedChar: null,
    elapsedMs: 0,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    keystrokes: [],
    charStats: {},
    bigramStats: {},
    strictErrorFlash: null,
  };
}

function recordTelemetry(
  charStats: Record<string, CharTelemetry>,
  bigramStats: Record<string, BigramTelemetry>,
  expected: string,
  correct: boolean,
  latencyMs: number | null,
  prevExpected: string | null
): {
  nextCharStats: Record<string, CharTelemetry>;
  nextBigramStats: Record<string, BigramTelemetry>;
} {
  const key = expected;
  const existingChar = charStats[key] ?? {
    attempts: 0,
    errors: 0,
    totalLatencyMs: 0,
    latencyCount: 0,
  };

  const validLatency =
    latencyMs !== null && latencyMs >= 0 && latencyMs <= MAX_LATENCY_SAMPLE_MS;

  const updatedChar: CharTelemetry = {
    attempts: existingChar.attempts + 1,
    errors: existingChar.errors + (correct ? 0 : 1),
    totalLatencyMs: existingChar.totalLatencyMs + (validLatency ? latencyMs : 0),
    latencyCount: existingChar.latencyCount + (validLatency ? 1 : 0),
  };

  const nextCharStats = { ...charStats, [key]: updatedChar };
  let nextBigramStats = bigramStats;

  if (prevExpected !== null && prevExpected !== '\n' && expected !== '\n') {
    const bigramKey = `${prevExpected}${expected}`;
    const existingBigram = bigramStats[bigramKey] ?? {
      attempts: 0,
      errors: 0,
      totalLatencyMs: 0,
      latencyCount: 0,
    };

    const updatedBigram: BigramTelemetry = {
      attempts: existingBigram.attempts + 1,
      errors: existingBigram.errors + (correct ? 0 : 1),
      totalLatencyMs: existingBigram.totalLatencyMs + (validLatency ? latencyMs : 0),
      latencyCount: existingBigram.latencyCount + (validLatency ? 1 : 0),
    };

    nextBigramStats = { ...bigramStats, [bigramKey]: updatedBigram };
  }

  return { nextCharStats, nextBigramStats };
}

export function getActiveElapsedMs(state: EngineState, nowMs: number): number {
  if (state.startTimeMs === null) return 0;
  if (state.status === 'completed') return state.elapsedMs;
  if (state.status === 'paused' && state.pauseStartedMs !== null) {
    return Math.max(0, state.pauseStartedMs - state.startTimeMs - state.pausedAccumulatedMs);
  }
  return Math.max(0, nowMs - state.startTimeMs - state.pausedAccumulatedMs);
}

export function pauseEngine(state: EngineState, nowMs: number): EngineState {
  if (state.status !== 'running') return state;
  return {
    ...state,
    status: 'paused',
    pauseStartedMs: nowMs,
    elapsedMs: getActiveElapsedMs(state, nowMs),
  };
}

export function resumeEngine(state: EngineState, nowMs: number): EngineState {
  if (state.status !== 'paused' || state.pauseStartedMs === null) return state;
  const pausedDelta = Math.max(0, nowMs - state.pauseStartedMs);
  return {
    ...state,
    status: 'running',
    pausedAccumulatedMs: state.pausedAccumulatedMs + pausedDelta,
    pauseStartedMs: null,
    // Reset lastKeystrokeMs on resume so pause duration doesn't pollute latency stats
    lastKeystrokeMs: nowMs,
  };
}

export function tickEngine(
  state: EngineState,
  nowMs: number,
  options: EngineOptions
): EngineState {
  if (state.status !== 'running') return state;
  const elapsedMs = getActiveElapsedMs(state, nowMs);

  if (options.timeLimitSec !== null && elapsedMs >= options.timeLimitSec * 1000) {
    return {
      ...state,
      status: 'completed',
      elapsedMs: options.timeLimitSec * 1000,
    };
  }

  return {
    ...state,
    elapsedMs,
  };
}

export interface KeyActionResult {
  state: EngineState;
  sound: 'none' | 'key' | 'error';
  consumed: boolean;
}

/**
 * Process a single character input (including '\n' for Enter, or 'Tab' indentation).
 */
export function processCharacterInput(
  state: EngineState,
  inputChar: string,
  nowMs: number,
  options: EngineOptions
): KeyActionResult {
  if (state.status === 'completed' || state.target.length === 0) {
    return { state, sound: 'none', consumed: false };
  }

  let workingState = state;
  if (workingState.status === 'idle') {
    workingState = {
      ...workingState,
      status: 'running',
      startTimeMs: nowMs,
      pausedAccumulatedMs: 0,
      pauseStartedMs: null,
      lastKeystrokeMs: null,
      elapsedMs: 0,
    };
  } else if (workingState.status === 'paused') {
    workingState = resumeEngine(workingState, nowMs);
  }

  if (workingState.cursor >= workingState.target.length) {
    return {
      state: { ...workingState, status: 'completed' },
      sound: 'none',
      consumed: false,
    };
  }

  const expected = workingState.target[workingState.cursor];
  const isCorrect = inputChar === expected;
  const relativeTs = getActiveElapsedMs(workingState, nowMs);
  const latencyMs =
    workingState.lastKeystrokeMs !== null ? nowMs - workingState.lastKeystrokeMs : null;

  const { nextCharStats, nextBigramStats } = recordTelemetry(
    workingState.charStats,
    workingState.bigramStats,
    expected,
    isCorrect,
    latencyMs,
    workingState.lastExpectedChar
  );

  const keystroke: KeystrokeRecord = {
    timestampMs: relativeTs,
    expected,
    actual: inputChar,
    correct: isCorrect,
    index: workingState.cursor,
    latencyMs,
    prevChar: workingState.lastExpectedChar,
  };

  const nextKeystrokes = [...workingState.keystrokes, keystroke];
  const nextTotalKeystrokes = workingState.totalKeystrokes + 1;
  const nextCorrectKeystrokes = workingState.correctKeystrokes + (isCorrect ? 1 : 0);

  // Strict / Forced-Correction Mode: lock cursor on wrong key
  if (options.practiceMode === 'strict' && !isCorrect) {
    const nextSeq = (workingState.strictErrorFlash?.seq ?? 0) + 1;
    return {
      state: {
        ...workingState,
        elapsedMs: relativeTs,
        lastKeystrokeMs: nowMs,
        totalKeystrokes: nextTotalKeystrokes,
        correctKeystrokes: nextCorrectKeystrokes,
        keystrokes: nextKeystrokes,
        charStats: nextCharStats,
        bigramStats: nextBigramStats,
        strictErrorFlash: { char: inputChar, seq: nextSeq },
      },
      sound: 'error',
      consumed: true,
    };
  }

  const nextCells = workingState.cells.slice();
  nextCells[workingState.cursor] = {
    kind: 'typed',
    char: inputChar,
    correct: isCorrect,
  };

  let nextCursor = workingState.cursor + 1;

  // Smart Auto-Indent in Coding/Sandbox mode:
  // After pressing Enter on a newline, skip leading whitespace on the next line.
  if (
    options.isCodeLike &&
    options.autoIndent &&
    expected === '\n' &&
    isCorrect
  ) {
    while (
      nextCursor < workingState.target.length &&
      (workingState.target[nextCursor] === ' ' || workingState.target[nextCursor] === '\t')
    ) {
      nextCells[nextCursor] = { kind: 'auto-indent' };
      nextCursor++;
    }
  }

  const reachedEnd = nextCursor >= workingState.target.length;

  return {
    state: {
      ...workingState,
      cells: nextCells,
      cursor: nextCursor,
      status: reachedEnd ? 'completed' : 'running',
      elapsedMs: relativeTs,
      lastKeystrokeMs: nowMs,
      lastExpectedChar: expected,
      totalKeystrokes: nextTotalKeystrokes,
      correctKeystrokes: nextCorrectKeystrokes,
      keystrokes: nextKeystrokes,
      charStats: nextCharStats,
      bigramStats: nextBigramStats,
      strictErrorFlash: null,
    },
    sound: isCorrect ? 'key' : 'error',
    consumed: true,
  };
}

/**
 * Handle Tab key in manual-indent coding mode:
 * If cursor is on leading spaces/tabs of a line, consumes up to 2 spaces (or 4 if target has 4 spaces indent step) cleanly.
 * Returns consumed=false if Tab shouldn't type characters (so caller can use Tab for Tab+Enter quick restart).
 */
export function processManualTabInput(
  state: EngineState,
  nowMs: number,
  options: EngineOptions
): KeyActionResult {
  if (!options.isCodeLike || options.autoIndent) {
    return { state, sound: 'none', consumed: false };
  }
  if (state.status === 'completed' || state.cursor >= state.target.length) {
    return { state, sound: 'none', consumed: false };
  }

  const expected = state.target[state.cursor];
  if (expected !== ' ' && expected !== '\t') {
    return { state, sound: 'none', consumed: false };
  }

  // Count consecutive spaces at cursor (consume up to 2 spaces per Tab press)
  let spacesAvailable = 0;
  while (
    state.cursor + spacesAvailable < state.target.length &&
    state.target[state.cursor + spacesAvailable] === ' ' &&
    spacesAvailable < 2
  ) {
    spacesAvailable++;
  }

  if (spacesAvailable === 0) {
    return processCharacterInput(state, '\t', nowMs, options);
  }

  let current = state;
  for (let i = 0; i < spacesAvailable; i++) {
    const step = processCharacterInput(current, ' ', nowMs, options);
    current = step.state;
  }

  return { state: current, sound: 'key', consumed: true };
}

/**
 * Handle Backspace or Ctrl+Backspace (word delete)
 */
export function processBackspace(
  state: EngineState,
  wordDelete: boolean,
  nowMs: number
): KeyActionResult {
  if (state.status === 'completed' || state.cursor <= 0) {
    return { state, sound: 'none', consumed: false };
  }

  let workingState = state;
  if (workingState.status === 'paused') {
    workingState = resumeEngine(workingState, nowMs);
  }

  const nextCells = workingState.cells.slice();
  let nextCursor = workingState.cursor;

  if (!wordDelete) {
    // Step back across any auto-indented cells plus one typed character
    while (nextCursor > 0 && nextCells[nextCursor - 1]?.kind === 'auto-indent') {
      nextCursor--;
      nextCells[nextCursor] = null;
    }
    if (nextCursor > 0) {
      nextCursor--;
      nextCells[nextCursor] = null;
    }
  } else {
    // Ctrl+Backspace: remove trailing spaces/auto-indent, then delete back to previous whitespace/newline
    while (nextCursor > 0 && nextCells[nextCursor - 1]?.kind === 'auto-indent') {
      nextCursor--;
      nextCells[nextCursor] = null;
    }
    if (nextCursor > 0 && workingState.target[nextCursor - 1] === '\n') {
      nextCursor--;
      nextCells[nextCursor] = null;
    } else {
      while (nextCursor > 0 && workingState.target[nextCursor - 1] === ' ') {
        nextCursor--;
        nextCells[nextCursor] = null;
      }
      while (
        nextCursor > 0 &&
        workingState.target[nextCursor - 1] !== ' ' &&
        workingState.target[nextCursor - 1] !== '\n'
      ) {
        nextCursor--;
        nextCells[nextCursor] = null;
      }
    }
  }

  return {
    state: {
      ...workingState,
      cells: nextCells,
      cursor: nextCursor,
      strictErrorFlash: null,
      lastKeystrokeMs: nowMs,
      lastExpectedChar: nextCursor > 0 ? workingState.target[nextCursor - 1] : null,
      elapsedMs: getActiveElapsedMs(workingState, nowMs),
    },
    sound: 'key',
    consumed: true,
  };
}

export function computeLiveStats(state: EngineState, nowMs: number) {
  const elapsedMs = getActiveElapsedMs(state, nowMs);
  const { correctChars, incorrectChars, totalTypedChars } = countTypedCells(
    state.cells,
    state.cursor
  );
  const rawWpm = calculateRawWpm(totalTypedChars, elapsedMs);
  const netWpm = calculateNetWpm(correctChars, elapsedMs);
  const accuracy = calculateAccuracy(state.correctKeystrokes, state.totalKeystrokes);

  return {
    elapsedMs,
    correctChars,
    incorrectChars,
    totalTypedChars,
    rawWpm,
    netWpm,
    accuracy,
  };
}

export function finalizeSessionMetrics(state: EngineState) {
  const elapsedMs = Math.max(250, state.elapsedMs);
  const { correctChars, incorrectChars, totalTypedChars } = countTypedCells(
    state.cells,
    state.cursor
  );
  const rawWpm = calculateRawWpm(totalTypedChars, elapsedMs);
  const netWpm = calculateNetWpm(correctChars, elapsedMs);
  const accuracy = calculateAccuracy(state.correctKeystrokes, state.totalKeystrokes);
  const buckets = buildSecondBuckets(state.keystrokes, elapsedMs);
  const consistency = calculateConsistency(buckets.map((b) => b.netWpm));

  return {
    elapsedMs,
    correctChars,
    incorrectChars,
    totalTypedChars,
    totalKeystrokes: state.totalKeystrokes,
    correctKeystrokes: state.correctKeystrokes,
    rawWpm: Math.round(rawWpm * 10) / 10,
    netWpm: Math.round(netWpm * 10) / 10,
    accuracy: Math.round(accuracy * 10) / 10,
    consistency: Math.round(consistency * 10) / 10,
    buckets,
    charStats: state.charStats,
    bigramStats: state.bigramStats,
  };
}
