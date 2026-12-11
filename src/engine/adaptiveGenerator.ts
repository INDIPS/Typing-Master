import type { BigramTelemetry, CharTelemetry } from './types';

export interface WeakCharEntry {
  char: string;
  attempts: number;
  errors: number;
  errorRate: number; // 0..100
  avgLatencyMs: number;
  score: number;
}

export interface SlowBigramEntry {
  bigram: string;
  attempts: number;
  errors: number;
  errorRate: number; // 0..100
  avgLatencyMs: number;
  score: number;
}

export interface WeaknessProfile {
  topWeakChars: WeakCharEntry[];
  topSlowBigrams: SlowBigramEntry[];
  hasEnoughData: boolean;
}

/**
 * Extract top 5 most-missed characters and top 5 slowest key transitions from real telemetry.
 */
export function analyzeWeaknesses(
  charStats: Record<string, CharTelemetry>,
  bigramStats: Record<string, BigramTelemetry>
): WeaknessProfile {
  const charEntries: WeakCharEntry[] = [];
  for (const [char, stat] of Object.entries(charStats)) {
    if (char === '\n' || char === '\t' || char === ' ') continue;
    if (stat.attempts < 2) continue;

    const errorRate = (stat.errors / stat.attempts) * 100;
    const avgLatencyMs =
      stat.latencyCount > 0 ? stat.totalLatencyMs / stat.latencyCount : 0;

    // Weight error rate heavily, plus latency penalty above 140ms baseline
    const latencyPenalty = Math.max(0, avgLatencyMs - 140) * 0.12;
    const score = errorRate * 2.5 + latencyPenalty + (stat.errors > 0 ? 5 : 0);

    charEntries.push({
      char,
      attempts: stat.attempts,
      errors: stat.errors,
      errorRate: Math.round(errorRate * 10) / 10,
      avgLatencyMs: Math.round(avgLatencyMs),
      score,
    });
  }

  charEntries.sort((a, b) => b.score - a.score || b.errors - a.errors);

  const bigramEntries: SlowBigramEntry[] = [];
  for (const [bigram, stat] of Object.entries(bigramStats)) {
    if (bigram.includes(' ') || bigram.includes('\n')) continue;
    if (stat.attempts < 2 || stat.latencyCount === 0) continue;

    const errorRate = (stat.errors / stat.attempts) * 100;
    const avgLatencyMs = stat.totalLatencyMs / stat.latencyCount;
    const score = avgLatencyMs + errorRate * 4;

    bigramEntries.push({
      bigram,
      attempts: stat.attempts,
      errors: stat.errors,
      errorRate: Math.round(errorRate * 10) / 10,
      avgLatencyMs: Math.round(avgLatencyMs),
      score,
    });
  }

  bigramEntries.sort((a, b) => b.avgLatencyMs - a.avgLatencyMs || b.errorRate - a.errorRate);

  const topWeakChars = charEntries.slice(0, 5);
  const topSlowBigrams = bigramEntries.slice(0, 5);

  return {
    topWeakChars,
    topSlowBigrams,
    hasEnoughData: topWeakChars.length >= 3 || topSlowBigrams.length >= 3,
  };
}

const CODE_DRILL_VOCAB = [
  'async', 'await', 'const', 'return', 'export', 'import', 'interface', 'struct',
  'match', 'impl', 'Result', 'Option', 'Promise', 'Record', 'filter', 'reduce',
  'parse', 'query', 'index', 'buffer', 'stream', 'socket', 'mutex', 'channel',
  'cursor', 'token', 'schema', 'vector', 'pointer', 'lambda', 'yield', 'throw',
  'catch', 'typeof', 'keyof', 'assert', 'static', 'public', 'private', 'export',
  'queue', 'stack', 'graph', 'matrix', 'vertex', 'cache', 'proxy', 'worker',
  'fetch', 'chunk', 'bytes', 'slice', 'tuple', 'guard', 'mixin', 'trait',
  'fn()', '=>', '!==', '===', '&&', '||', '::', '<T>', '[]', '{}', '!=', '<=',
  '>=', '?.', '??', '++', '--', '+=', '-=', '/*', '*/', '//', '->',
];

/**
 * Algorithmically generate a practice sequence heavily weighted toward the user's
 * top 5 most-missed characters and top 5 slowest bigrams.
 */
export function generateAdaptiveDrill(
  profile: WeaknessProfile,
  wordPool: string[],
  style: 'prose' | 'code',
  wordCount = 36,
  rng: () => number = Math.random
): { text: string; targetChars: string[]; targetBigrams: string[] } {
  const weakChars =
    profile.topWeakChars.length > 0
      ? profile.topWeakChars.map((c) => c.char)
      : style === 'code'
        ? ['{', '}', '(', ')', '=']
        : ['q', 'z', 'x', 'p', 'k'];

  const slowBigrams =
    profile.topSlowBigrams.length > 0
      ? profile.topSlowBigrams.map((b) => b.bigram)
      : style === 'code'
        ? ['=>', '::', '!=', '()', '{}']
        : ['th', 'qu', 'br', 'pl', 'cr'];

  const sourcePool = style === 'code' ? [...CODE_DRILL_VOCAB, ...wordPool.slice(0, 120)] : wordPool;

  // Score every candidate token by how strongly it exercises the user's weak chars & slow bigrams
  const scored = sourcePool.map((word) => {
    const lower = word.toLowerCase();
    let weight = 0;

    for (let i = 0; i < weakChars.length; i++) {
      const targetCh = weakChars[i];
      const rankBoost = 5 - i;
      if (word.includes(targetCh) || lower.includes(targetCh.toLowerCase())) {
        weight += rankBoost * 3;
      }
    }

    for (let i = 0; i < slowBigrams.length; i++) {
      const targetBg = slowBigrams[i];
      const rankBoost = 5 - i;
      if (word.includes(targetBg) || lower.includes(targetBg.toLowerCase())) {
        weight += rankBoost * 5;
      }
    }

    return { word, weight };
  });

  const highPriority = scored
    .filter((item) => item.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 60);

  // Also synthesize targeted micro-tokens if a symbol/char isn't covered well by prose words
  const syntheticTokens: string[] = [];
  for (const bg of slowBigrams) {
    if (style === 'code') {
      syntheticTokens.push(`${bg}`);
    } else if (/^[a-zA-Z]{2}$/.test(bg)) {
      const matchingWord = sourcePool.find((w) => w.toLowerCase().includes(bg.toLowerCase()));
      if (matchingWord) syntheticTokens.push(matchingWord);
    }
  }
  for (const ch of weakChars) {
    if (style === 'code' && !/[a-zA-Z0-9]/.test(ch)) {
      if (ch === '{' || ch === '}') syntheticTokens.push('{key}');
      else if (ch === '[' || ch === ']') syntheticTokens.push('arr[i]');
      else if (ch === '(' || ch === ')') syntheticTokens.push('fn(x)');
      else if (ch === '<' || ch === '>') syntheticTokens.push('Vec<T>');
      else syntheticTokens.push(`x${ch}y`);
    }
  }

  const sequence: string[] = [];
  let lastWord = '';

  for (let i = 0; i < wordCount; i++) {
    let pick = '';
    const roll = rng();

    if (syntheticTokens.length > 0 && roll < 0.22) {
      pick = syntheticTokens[Math.floor(rng() * syntheticTokens.length)];
    } else if (highPriority.length > 0 && roll < 0.85) {
      // Weighted random pick favoring top-scored words
      const idx = Math.floor(Math.pow(rng(), 1.6) * highPriority.length);
      pick = highPriority[Math.min(idx, highPriority.length - 1)].word;
    } else {
      pick = sourcePool[Math.floor(rng() * sourcePool.length)];
    }

    if (pick === lastWord && highPriority.length > 1) {
      pick = highPriority[(Math.floor(rng() * highPriority.length) + 1) % highPriority.length].word;
    }

    sequence.push(pick);
    lastWord = pick;
  }

  return {
    text: sequence.join(' '),
    targetChars: weakChars,
    targetBigrams: slowBigrams,
  };
}
