import type {
  BigramTelemetry,
  CharTelemetry,
  PersistedData,
  SandboxPreset,
  SessionSummary,
  UserSettings,
} from '../engine/types';

const STORAGE_KEY = 'keycraft_data_v1';
const IDB_NAME = 'keycraft_db';
const IDB_STORE = 'state';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'tokyo-night',
  practiceMode: 'flow',
  caretStyle: 'line',
  soundProfile: 'off',
  autoIndent: true,
  showKeyboard: true,
  showFingerZones: true,
  zenHud: false,
  punctuation: false,
  numbers: false,
  quotesMode: false,
  humanLanguage: 'en-200',
  codeLanguage: 'typescript',
  timeLimit: 30,
  drillStyle: 'prose',
};

export function createEmptyPersistedData(): PersistedData {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    sessions: [],
    charStats: {},
    bigramStats: {},
    sandboxPresets: [],
  };
}

export function mergeTelemetry<T extends CharTelemetry | BigramTelemetry>(
  base: Record<string, T>,
  incoming: Record<string, T>
): Record<string, T> {
  const merged: Record<string, T> = { ...base };
  for (const [k, v] of Object.entries(incoming)) {
    const prev = merged[k];
    if (!prev) {
      merged[k] = { ...v };
    } else {
      merged[k] = {
        attempts: prev.attempts + v.attempts,
        errors: prev.errors + v.errors,
        totalLatencyMs: prev.totalLatencyMs + v.totalLatencyMs,
        latencyCount: prev.latencyCount + v.latencyCount,
      } as T;
    }
  }
  return merged;
}

function writeIndexedDbBackup(data: PersistedData): void {
  if (typeof indexedDB === 'undefined') return;
  try {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => {
      try {
        const db = req.result;
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(data, 'snapshot');
      } catch {
        // IndexedDB quota or private mode; localStorage remains primary
      }
    };
  } catch {
    // Ignore IDB unavailable errors
  }
}

export function loadPersistedData(): PersistedData {
  if (typeof window === 'undefined') return createEmptyPersistedData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyPersistedData();
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    return validateAndNormalizeData(parsed);
  } catch {
    return createEmptyPersistedData();
  }
}

export function savePersistedData(data: PersistedData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    writeIndexedDbBackup(data);
  } catch {
    // Handle storage quota gracefully by trimming oldest session bucket detail if needed
    const trimmed: PersistedData = {
      ...data,
      sessions: data.sessions.slice(0, 200),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // No-op if storage is completely blocked
    }
  }
}

export function validateAndNormalizeData(raw: unknown): PersistedData {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid JSON structure: expected an object.');
  }
  const obj = raw as Record<string, unknown>;
  const settingsRaw =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Partial<UserSettings>)
      : {};

  const sessions = Array.isArray(obj.sessions)
    ? (obj.sessions.filter(
        (s): s is SessionSummary =>
          Boolean(s) &&
          typeof s === 'object' &&
          typeof (s as SessionSummary).id === 'string' &&
          typeof (s as SessionSummary).netWpm === 'number'
      ))
    : [];

  const charStats =
    obj.charStats && typeof obj.charStats === 'object'
      ? (obj.charStats as Record<string, CharTelemetry>)
      : {};

  const bigramStats =
    obj.bigramStats && typeof obj.bigramStats === 'object'
      ? (obj.bigramStats as Record<string, BigramTelemetry>)
      : {};

  const sandboxPresets = Array.isArray(obj.sandboxPresets)
    ? (obj.sandboxPresets.filter(
        (p): p is SandboxPreset =>
          Boolean(p) &&
          typeof p === 'object' &&
          typeof (p as SandboxPreset).id === 'string' &&
          typeof (p as SandboxPreset).code === 'string'
      ))
    : [];

  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS, ...settingsRaw },
    sessions,
    charStats,
    bigramStats,
    sandboxPresets,
  };
}

export function isSessionPersonalBest(
  candidate: SessionSummary,
  previousSessions: SessionSummary[]
): boolean {
  const matching = previousSessions.filter(
    (s) =>
      s.track === candidate.track &&
      s.language === candidate.language &&
      s.timeLimit === candidate.timeLimit
  );
  if (matching.length === 0) return candidate.netWpm > 0;
  const bestNetWpm = Math.max(...matching.map((s) => s.netWpm));
  return candidate.netWpm > bestNetWpm;
}

export function exportDataAsJson(data: PersistedData): string {
  return JSON.stringify(data, null, 2);
}

export function importDataFromJson(jsonText: string): PersistedData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Could not parse file: invalid JSON syntax.');
  }
  const normalized = validateAndNormalizeData(parsed);
  if (
    !('version' in (parsed as Record<string, unknown>)) &&
    normalized.sessions.length === 0 &&
    Object.keys(normalized.charStats).length === 0
  ) {
    throw new Error('Unrecognized backup format: missing Keycraft session or telemetry fields.');
  }
  return normalized;
}
