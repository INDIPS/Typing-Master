import type { KeystrokeRecord, SecondBucket, TypedCell } from './types';

/**
 * Exact Raw WPM formula: (Total Typed Characters / 5) / Elapsed Minutes
 */
export function calculateRawWpm(totalTypedChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || totalTypedChars <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return (totalTypedChars / 5) / minutes;
}

/**
 * Exact Net WPM formula: (Correct Characters / 5) / Elapsed Minutes, clamped at 0
 */
export function calculateNetWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || correctChars <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return Math.max(0, (correctChars / 5) / minutes);
}

/**
 * Exact Accuracy formula: (Correct Keystrokes / Total Keystrokes) * 100
 */
export function calculateAccuracy(correctKeystrokes: number, totalKeystrokes: number): number {
  if (totalKeystrokes <= 0) return 100;
  const pct = (correctKeystrokes / totalKeystrokes) * 100;
  return Math.max(0, Math.min(100, pct));
}

/**
 * Exact Consistency formula: 100 - Coefficient of Variation (CV) of per-second WPM buckets.
 * CV = (standardDeviation / mean) * 100. Clamped cleanly to [0, 100].
 */
export function calculateConsistency(perSecondWpms: number[]): number {
  const valid = perSecondWpms.filter((v) => Number.isFinite(v) && v >= 0);
  if (valid.length === 0) return 0;
  if (valid.length === 1) return 100;

  const mean = valid.reduce((acc, v) => acc + v, 0) / valid.length;
  if (mean <= 0) return 0;

  const variance =
    valid.reduce((acc, v) => {
      const diff = v - mean;
      return acc + diff * diff;
    }, 0) / valid.length;

  const stdDev = Math.sqrt(variance);
  const cv = (stdDev / mean) * 100;
  return Math.max(0, Math.min(100, 100 - cv));
}

export function countTypedCells(cells: TypedCell[], cursor: number): {
  correctChars: number;
  incorrectChars: number;
  totalTypedChars: number;
} {
  let correctChars = 0;
  let incorrectChars = 0;
  const limit = Math.min(cursor, cells.length);

  for (let i = 0; i < limit; i++) {
    const cell = cells[i];
    if (cell && cell.kind === 'typed') {
      if (cell.correct) {
        correctChars++;
      } else {
        incorrectChars++;
      }
    }
  }

  return {
    correctChars,
    incorrectChars,
    totalTypedChars: correctChars + incorrectChars,
  };
}

/**
 * Build per-second buckets for plotting:
 * - netWpm: instantaneous/bucketed net WPM (correct chars in that second * 12) blended lightly or cumulative-aware
 * - rawWpm: raw WPM in that second (total keystrokes in that second * 12)
 * - errors: error keystrokes in that second
 *
 * Note: Per-second WPM = (chars_in_second / 5) / (1 / 60) = chars_in_second * 12.
 * For partial final second (< 1s), scales cleanly by exact bucket duration (min 250ms floor to avoid division spikes).
 */
export function buildSecondBuckets(
  keystrokes: KeystrokeRecord[],
  elapsedMs: number
): SecondBucket[] {
  const totalSeconds = Math.max(1, Math.ceil(elapsedMs / 1000));
  const rawCounts = new Array<number>(totalSeconds).fill(0);
  const correctCounts = new Array<number>(totalSeconds).fill(0);
  const errorCounts = new Array<number>(totalSeconds).fill(0);

  for (const ks of keystrokes) {
    const secIndex = Math.min(
      totalSeconds - 1,
      Math.max(0, Math.floor(ks.timestampMs / 1000))
    );
    rawCounts[secIndex]++;
    if (ks.correct) {
      correctCounts[secIndex]++;
    } else {
      errorCounts[secIndex]++;
    }
  }

  const buckets: SecondBucket[] = [];
  for (let i = 0; i < totalSeconds; i++) {
    const isLast = i === totalSeconds - 1;
    const remainderMs = elapsedMs - i * 1000;
    const bucketMs = isLast ? Math.max(250, Math.min(1000, remainderMs)) : 1000;
    const rawWpm = Math.round(calculateRawWpm(rawCounts[i], bucketMs));
    const netWpm = Math.round(calculateNetWpm(correctCounts[i], bucketMs));

    buckets.push({
      second: i + 1,
      netWpm,
      rawWpm,
      errors: errorCounts[i],
      charsTyped: rawCounts[i],
    });
  }

  return buckets;
}
