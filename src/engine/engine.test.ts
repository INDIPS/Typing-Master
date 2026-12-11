import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSecondBuckets,
  calculateAccuracy,
  calculateConsistency,
  calculateNetWpm,
  calculateRawWpm,
} from './metrics';
import {
  createInitialEngineState,
  normalizeLineEndingsAndTabs,
  processBackspace,
  processCharacterInput,
  processManualTabInput,
} from './keystrokeEngine';
import { tokenizeCode } from './tokenizer';
import { analyzeWeaknesses, generateAdaptiveDrill } from './adaptiveGenerator';
import { CODE_SNIPPETS } from '../data/codeSnippets';
import { ENGLISH_200 } from '../data/wordBanks';
import {
  createEmptyPersistedData,
  exportDataAsJson,
  importDataFromJson,
  isSessionPersonalBest,
} from '../storage/persistence';
import type { EngineOptions, SessionSummary } from './types';

test('metrics formulas follow exact specifications', () => {
  // 250 chars in 60 seconds = 50 WPM
  assert.equal(calculateRawWpm(250, 60000), 50);
  assert.equal(calculateNetWpm(225, 60000), 45);
  assert.equal(calculateNetWpm(0, 60000), 0);
  assert.equal(calculateNetWpm(-10, 60000), 0);

  // Accuracy
  assert.equal(calculateAccuracy(95, 100), 95);
  assert.equal(calculateAccuracy(0, 0), 100);

  // Consistency = 100 - CV
  assert.equal(calculateConsistency([60, 60, 60, 60]), 100);
  const varied = calculateConsistency([40, 60, 80, 60]);
  assert.ok(varied > 70 && varied < 85, `Expected consistency ~76.4, got ${varied}`);

  // Buckets
  const buckets = buildSecondBuckets(
    [
      { timestampMs: 200, expected: 'a', actual: 'a', correct: true, index: 0, latencyMs: null, prevChar: null },
      { timestampMs: 400, expected: 'b', actual: 'x', correct: false, index: 1, latencyMs: 200, prevChar: 'a' },
      { timestampMs: 1200, expected: 'c', actual: 'c', correct: true, index: 2, latencyMs: 800, prevChar: 'b' },
    ],
    2000
  );
  assert.equal(buckets.length, 2);
  assert.equal(buckets[0].errors, 1);
  assert.equal(buckets[0].charsTyped, 2);
  assert.equal(buckets[1].errors, 0);
  assert.equal(buckets[1].charsTyped, 1);
});

test('keystroke engine Flow Mode supports typing, errors, Backspace, and Ctrl+Backspace', () => {
  const opts: EngineOptions = {
    practiceMode: 'flow',
    autoIndent: false,
    isCodeLike: false,
    timeLimitSec: null,
  };
  let state = createInitialEngineState('hello world');

  // Type "helxo"
  for (const [idx, ch] of ['h', 'e', 'l', 'x', 'o'].entries()) {
    state = processCharacterInput(state, ch, 1000 + idx * 100, opts).state;
  }
  assert.equal(state.cursor, 5);
  assert.equal(state.cells[3]?.kind, 'typed');
  if (state.cells[3]?.kind === 'typed') {
    assert.equal(state.cells[3].correct, false);
  }

  // Single backspace deletes 'o'
  state = processBackspace(state, false, 1600).state;
  assert.equal(state.cursor, 4);
  assert.equal(state.cells[4], null);

  // Ctrl+Backspace deletes rest of "helx" back to index 0
  state = processBackspace(state, true, 1700).state;
  assert.equal(state.cursor, 0);
  assert.equal(state.cells[0], null);
});

test('keystroke engine Strict Mode locks cursor on wrong key until correct key is pressed', () => {
  const opts: EngineOptions = {
    practiceMode: 'strict',
    autoIndent: true,
    isCodeLike: true,
    timeLimitSec: null,
  };
  let state = createInitialEngineState('fn()');

  // Press wrong key 'x' -> cursor stays at 0, error recorded
  const wrong = processCharacterInput(state, 'x', 1000, opts);
  assert.equal(wrong.sound, 'error');
  assert.equal(wrong.state.cursor, 0);
  assert.equal(wrong.state.totalKeystrokes, 1);
  assert.equal(wrong.state.correctKeystrokes, 0);
  assert.ok(wrong.state.strictErrorFlash !== null);

  // Press correct key 'f' -> cursor advances to 1
  const ok = processCharacterInput(wrong.state, 'f', 1150, opts);
  assert.equal(ok.sound, 'key');
  assert.equal(ok.state.cursor, 1);
  assert.equal(ok.state.strictErrorFlash, null);
});

test('Code Mode Smart Auto-Indent skips leading indentation on Enter, Manual Tab types spaces when disabled', () => {
  const code = 'if ok:\n  return 1';

  // Auto-indent enabled
  const autoOpts: EngineOptions = {
    practiceMode: 'flow',
    autoIndent: true,
    isCodeLike: true,
    timeLimitSec: null,
  };
  let s1 = createInitialEngineState(code);
  for (let i = 0; i < 'if ok:'.length; i++) {
    s1 = processCharacterInput(s1, code[i], 1000 + i * 80, autoOpts).state;
  }
  s1 = processCharacterInput(s1, '\n', 1600, autoOpts).state;
  // Should have jumped past the 2 leading spaces directly to 'r' (index 9)
  assert.equal(s1.target[s1.cursor], 'r');
  assert.equal(s1.cells[7]?.kind, 'auto-indent');
  assert.equal(s1.cells[8]?.kind, 'auto-indent');

  // Auto-indent disabled: pressing Enter lands on first space, Tab consumes 2 spaces
  const manualOpts: EngineOptions = {
    practiceMode: 'flow',
    autoIndent: false,
    isCodeLike: true,
    timeLimitSec: null,
  };
  let s2 = createInitialEngineState(code);
  for (let i = 0; i < 'if ok:'.length; i++) {
    s2 = processCharacterInput(s2, code[i], 1000 + i * 80, manualOpts).state;
  }
  s2 = processCharacterInput(s2, '\n', 1600, manualOpts).state;
  assert.equal(s2.target[s2.cursor], ' ');
  const tabRes = processManualTabInput(s2, 1700, manualOpts);
  assert.equal(tabRes.consumed, true);
  assert.equal(tabRes.state.target[tabRes.state.cursor], 'r');
});

test('normalizeLineEndingsAndTabs normalizes CRLF and tabs cleanly', () => {
  assert.equal(normalizeLineEndingsAndTabs('a\r\n\tb\r\nc', 2), 'a\n  b\nc');
});

test('tokenizer guarantees exact 1:1 character alignment across all built-in code snippets', () => {
  for (const snippet of CODE_SNIPPETS) {
    const tokens = tokenizeCode(snippet.code, snippet.language);
    assert.equal(
      tokens.length,
      snippet.code.length,
      `Token length mismatch for ${snippet.id}`
    );
  }

  // Spot check TypeScript keyword, string, comment classification
  const sample = 'const x = "hi"; // note';
  const tsTokens = tokenizeCode(sample, 'typescript');
  assert.equal(tsTokens[0], 'keyword'); // 'c' in const
  assert.equal(tsTokens[10], 'string'); // '"' in "hi"
  assert.equal(tsTokens[17], 'comment'); // '/' in // note
});

test('adaptive generator ranks top weak keys and slow bigrams and weights drills', () => {
  const profile = analyzeWeaknesses(
    {
      q: { attempts: 10, errors: 5, totalLatencyMs: 2400, latencyCount: 10 },
      e: { attempts: 40, errors: 0, totalLatencyMs: 4000, latencyCount: 40 },
      z: { attempts: 8, errors: 3, totalLatencyMs: 2200, latencyCount: 8 },
      k: { attempts: 12, errors: 2, totalLatencyMs: 2100, latencyCount: 12 },
    },
    {
      qu: { attempts: 5, errors: 2, totalLatencyMs: 1800, latencyCount: 5 },
      th: { attempts: 20, errors: 0, totalLatencyMs: 2000, latencyCount: 20 },
      ze: { attempts: 4, errors: 1, totalLatencyMs: 1400, latencyCount: 4 },
      ke: { attempts: 5, errors: 0, totalLatencyMs: 1200, latencyCount: 5 },
    }
  );

  assert.equal(profile.hasEnoughData, true);
  assert.equal(profile.topWeakChars[0].char, 'q');
  assert.equal(profile.topSlowBigrams[0].bigram, 'qu');

  const drill = generateAdaptiveDrill(profile, ENGLISH_200, 'prose', 20, () => 0.35);
  assert.ok(drill.text.split(' ').length === 20);
  assert.ok(drill.targetChars.includes('q'));
  assert.ok(drill.targetBigrams.includes('qu'));
});

test('persistence JSON export/import round-trips cleanly and validates bad input', () => {
  const data = createEmptyPersistedData();
  const sampleSession: SessionSummary = {
    id: 's1',
    timestamp: 1700000000000,
    track: 'standard',
    language: 'en-200',
    languageLabel: 'English 200',
    practiceMode: 'flow',
    timeLimit: 30,
    elapsedMs: 30000,
    rawWpm: 92,
    netWpm: 88,
    accuracy: 96.5,
    consistency: 84,
    correctChars: 220,
    incorrectChars: 10,
    totalTypedChars: 230,
    totalKeystrokes: 230,
    correctKeystrokes: 222,
    buckets: [],
    charStats: {},
    bigramStats: {},
  };
  assert.equal(isSessionPersonalBest(sampleSession, []), true);
  assert.equal(isSessionPersonalBest({ ...sampleSession, netWpm: 80 }, [sampleSession]), false);

  data.sessions.push(sampleSession);
  const exported = exportDataAsJson(data);
  const imported = importDataFromJson(exported);
  assert.equal(imported.sessions.length, 1);
  assert.equal(imported.sessions[0].netWpm, 88);

  assert.throws(() => importDataFromJson('not json'));
  assert.throws(() => importDataFromJson('{"foo":"bar"}'));
});
