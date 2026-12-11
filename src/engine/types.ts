export type ThemeId = 'tokyo-night' | 'monokai-pro' | 'gruvbox-dark' | 'paper-light';

export type NavView = 'practice' | 'drill' | 'history' | 'sandbox';

export type TrackMode = 'standard' | 'code' | 'adaptive' | 'sandbox';

export type PracticeMode = 'flow' | 'strict';

export type CaretStyle = 'line' | 'block' | 'underline';

export type SoundProfile = 'off' | 'tactile' | 'thock';

export type TimeLimit = 15 | 30 | 60 | 120 | 'snippet';

export type HumanLanguage = 'en-200' | 'en-1000' | 'es' | 'fr' | 'de';

export type CodeLanguage =
  | 'typescript'
  | 'javascript'
  | 'python'
  | 'rust'
  | 'cpp'
  | 'go'
  | 'sql'
  | 'symbols';

export type SyntaxLanguage = CodeLanguage | 'plain';

export type TokenKind =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'comment'
  | 'operator'
  | 'type'
  | 'number'
  | 'function'
  | 'punctuation';

export type SessionStatus = 'idle' | 'running' | 'paused' | 'completed';

export type TypedCell =
  | null // untyped
  | { kind: 'typed'; char: string; correct: boolean }
  | { kind: 'auto-indent' };

export interface KeystrokeRecord {
  timestampMs: number; // relative to session start
  expected: string;
  actual: string;
  correct: boolean;
  index: number;
  latencyMs: number | null; // delta from previous keystroke
  prevChar: string | null;
}

export interface SecondBucket {
  second: number; // 1-indexed second
  netWpm: number;
  rawWpm: number;
  errors: number;
  charsTyped: number;
}

export interface CharTelemetry {
  attempts: number;
  errors: number;
  totalLatencyMs: number;
  latencyCount: number;
}

export interface BigramTelemetry {
  attempts: number;
  errors: number;
  totalLatencyMs: number;
  latencyCount: number;
}

export interface SessionSummary {
  id: string;
  timestamp: number;
  track: TrackMode;
  language: string; // e.g. 'en-200', 'typescript', 'adaptive', 'sandbox:python'
  languageLabel: string;
  snippetTitle?: string;
  practiceMode: PracticeMode;
  timeLimit: TimeLimit;
  elapsedMs: number;
  rawWpm: number;
  netWpm: number;
  accuracy: number;
  consistency: number;
  correctChars: number;
  incorrectChars: number;
  totalTypedChars: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  buckets: SecondBucket[];
  charStats: Record<string, CharTelemetry>;
  bigramStats: Record<string, BigramTelemetry>;
  isPersonalBest?: boolean;
}

export interface SandboxPreset {
  id: string;
  title: string;
  language: SyntaxLanguage;
  code: string;
  updatedAt: number;
}

export interface UserSettings {
  theme: ThemeId;
  practiceMode: PracticeMode;
  caretStyle: CaretStyle;
  soundProfile: SoundProfile;
  autoIndent: boolean;
  showKeyboard: boolean;
  showFingerZones: boolean;
  zenHud: boolean;
  punctuation: boolean;
  numbers: boolean;
  quotesMode: boolean;
  humanLanguage: HumanLanguage;
  codeLanguage: CodeLanguage;
  timeLimit: TimeLimit;
  drillStyle: 'prose' | 'code';
}

export interface PersistedData {
  version: 1;
  settings: UserSettings;
  sessions: SessionSummary[];
  charStats: Record<string, CharTelemetry>;
  bigramStats: Record<string, BigramTelemetry>;
  sandboxPresets: SandboxPreset[];
}

export interface CodeSnippet {
  id: string;
  language: CodeLanguage;
  title: string;
  description: string;
  code: string;
}

export interface QuoteItem {
  id: string;
  text: string;
  author: string;
}

export interface EngineState {
  target: string;
  cells: TypedCell[];
  cursor: number;
  status: SessionStatus;
  startTimeMs: number | null;
  pausedAccumulatedMs: number;
  pauseStartedMs: number | null;
  lastKeystrokeMs: number | null;
  lastExpectedChar: string | null;
  elapsedMs: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  keystrokes: KeystrokeRecord[];
  charStats: Record<string, CharTelemetry>;
  bigramStats: Record<string, BigramTelemetry>;
  strictErrorFlash: { char: string; seq: number } | null;
}

export interface EngineOptions {
  practiceMode: PracticeMode;
  autoIndent: boolean;
  isCodeLike: boolean;
  timeLimitSec: number | null; // null for snippet completion
}
