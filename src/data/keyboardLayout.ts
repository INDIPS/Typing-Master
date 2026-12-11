export type FingerZone =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export type FingerGroup = 'pinky' | 'ring' | 'middle' | 'index' | 'thumb';

export interface KeyDef {
  id: string;
  label: string;
  shiftLabel?: string;
  width?: number; // in key units (1 = standard letter key)
  finger: FingerZone;
  group: FingerGroup;
  hand: 'left' | 'right' | 'both';
  /** Characters that map to this physical key without Shift */
  chars?: string[];
  /** Characters that map to this physical key with Shift */
  shiftChars?: string[];
}

export const KEYBOARD_ROWS: KeyDef[][] = [
  [
    { id: '`', label: '`', shiftLabel: '~', finger: 'left-pinky', group: 'pinky', hand: 'left', chars: ['`'], shiftChars: ['~'] },
    { id: '1', label: '1', shiftLabel: '!', finger: 'left-pinky', group: 'pinky', hand: 'left', chars: ['1'], shiftChars: ['!'] },
    { id: '2', label: '2', shiftLabel: '@', finger: 'left-ring', group: 'ring', hand: 'left', chars: ['2'], shiftChars: ['@'] },
    { id: '3', label: '3', shiftLabel: '#', finger: 'left-middle', group: 'middle', hand: 'left', chars: ['3'], shiftChars: ['#'] },
    { id: '4', label: '4', shiftLabel: '$', finger: 'left-index', group: 'index', hand: 'left', chars: ['4'], shiftChars: ['$'] },
    { id: '5', label: '5', shiftLabel: '%', finger: 'left-index', group: 'index', hand: 'left', chars: ['5'], shiftChars: ['%'] },
    { id: '6', label: '6', shiftLabel: '^', finger: 'right-index', group: 'index', hand: 'right', chars: ['6'], shiftChars: ['^'] },
    { id: '7', label: '7', shiftLabel: '&', finger: 'right-index', group: 'index', hand: 'right', chars: ['7'], shiftChars: ['&'] },
    { id: '8', label: '8', shiftLabel: '*', finger: 'right-middle', group: 'middle', hand: 'right', chars: ['8'], shiftChars: ['*'] },
    { id: '9', label: '9', shiftLabel: '(', finger: 'right-ring', group: 'ring', hand: 'right', chars: ['9'], shiftChars: ['('] },
    { id: '0', label: '0', shiftLabel: ')', finger: 'right-pinky', group: 'pinky', hand: 'right', chars: ['0'], shiftChars: [')'] },
    { id: '-', label: '-', shiftLabel: '_', finger: 'right-pinky', group: 'pinky', hand: 'right', chars: ['-'], shiftChars: ['_'] },
    { id: '=', label: '=', shiftLabel: '+', finger: 'right-pinky', group: 'pinky', hand: 'right', chars: ['='], shiftChars: ['+'] },
    { id: 'Backspace', label: 'Bksp', width: 2, finger: 'right-pinky', group: 'pinky', hand: 'right' },
  ],
  [
    { id: 'Tab', label: 'Tab', width: 1.5, finger: 'left-pinky', group: 'pinky', hand: 'left', chars: ['\t'] },
    { id: 'q', label: 'Q', finger: 'left-pinky', group: 'pinky', hand: 'left', chars: ['q'], shiftChars: ['Q'] },
    { id: 'w', label: 'W', finger: 'left-ring', group: 'ring', hand: 'left', chars: ['w'], shiftChars: ['W'] },
    { id: 'e', label: 'E', finger: 'left-middle', group: 'middle', hand: 'left', chars: ['e', 'é', 'è', 'ê'], shiftChars: ['E', 'É', 'È', 'Ê'] },
    { id: 'r', label: 'R', finger: 'left-index', group: 'index', hand: 'left', chars: ['r'], shiftChars: ['R'] },
    { id: 't', label: 'T', finger: 'left-index', group: 'index', hand: 'left', chars: ['t'], shiftChars: ['T'] },
    { id: 'y', label: 'Y', finger: 'right-index', group: 'index', hand: 'right', chars: ['y'], shiftChars: ['Y'] },
    { id: 'u', label: 'U', finger: 'right-index', group: 'index', hand: 'right', chars: ['u', 'ú', 'ü', 'û'], shiftChars: ['U', 'Ú', 'Ü', 'Û'] },
    { id: 'i', label: 'I', finger: 'right-middle', group: 'middle', hand: 'right', chars: ['i', 'í', 'î'], shiftChars: ['I', 'Í', 'Î'] },
    { id: 'o', label: 'O', finger: 'right-ring', group: 'ring', hand: 'right', chars: ['o', 'ó', 'ö', 'ô'], shiftChars: ['O', 'Ó', 'Ö', 'Ô'] },
    { id: 'p', label: 'P', finger: 'right-pinky', group: 'pinky', hand: 'right', chars: ['p'], shiftChars: ['P'] },
    { id: '[', label: '[', shiftLabel: '{', finger: 'right-pinky', group: 'pinky', hand: 'right', chars: ['['], shiftChars: ['{'] },
    { id: ']', label: ']', shiftLabel: '}', finger: 'right-pinky', group: 'pinky', hand: 'right', chars: [']'], shiftChars: ['}'] },
    { id: '\\', label: '\\', shiftLabel: '|', width: 1.5, finger: 'right-pinky', group: 'pinky', hand: 'right', chars: ['\\'], shiftChars: ['|'] },
  ],
  [
    { id: 'Caps', label: 'Caps', width: 1.75, finger: 'left-pinky', group: 'pinky', hand: 'left' },
    { id: 'a', label: 'A', finger: 'left-pinky', group: 'pinky', hand: 'left', chars: ['a', 'á', 'à', 'ä', 'â'], shiftChars: ['A', 'Á', 'À', 'Ä', 'Â'] },
    { id: 's', label: 'S', finger: 'left-ring', group: 'ring', hand: 'left', chars: ['s', 'ß'], shiftChars: ['S'] },
    { id: 'd', label: 'D', finger: 'left-middle', group: 'middle', hand: 'left', chars: ['d'], shiftChars: ['D'] },
    { id: 'f', label: 'F', finger: 'left-index', group: 'index', hand: 'left', chars: ['f'], shiftChars: ['F'] },
    { id: 'g', label: 'G', finger: 'left-index', group: 'index', hand: 'left', chars: ['g'], shiftChars: ['G'] },
    { id: 'h', label: 'H', finger: 'right-index', group: 'index', hand: 'right', chars: ['h'], shiftChars: ['H'] },
    { id: 'j', label: 'J', finger: 'right-index', group: 'index', hand: 'right', chars: ['j'], shiftChars: ['J'] },
    { id: 'k', label: 'K', finger: 'right-middle', group: 'middle', hand: 'right', chars: ['k'], shiftChars: ['K'] },
    { id: 'l', label: 'L', finger: 'right-ring', group: 'ring', hand: 'right', chars: ['l'], shiftChars: ['L'] },
    { id: ';', label: ';', shiftLabel: ':', finger: 'right-pinky', group: 'pinky', hand: 'right', chars: [';'], shiftChars: [':'] },
    { id: "'", label: "'", shiftLabel: '"', finger: 'right-pinky', group: 'pinky', hand: 'right', chars: ["'"], shiftChars: ['"'] },
    { id: 'Enter', label: 'Enter ↵', width: 2.25, finger: 'right-pinky', group: 'pinky', hand: 'right', chars: ['\n'] },
  ],
  [
    { id: 'ShiftLeft', label: 'Shift', width: 2.25, finger: 'left-pinky', group: 'pinky', hand: 'left' },
    { id: 'z', label: 'Z', finger: 'left-pinky', group: 'pinky', hand: 'left', chars: ['z'], shiftChars: ['Z'] },
    { id: 'x', label: 'X', finger: 'left-ring', group: 'ring', hand: 'left', chars: ['x'], shiftChars: ['X'] },
    { id: 'c', label: 'C', finger: 'left-middle', group: 'middle', hand: 'left', chars: ['c', 'ç'], shiftChars: ['C', 'Ç'] },
    { id: 'v', label: 'V', finger: 'left-index', group: 'index', hand: 'left', chars: ['v'], shiftChars: ['V'] },
    { id: 'b', label: 'B', finger: 'left-index', group: 'index', hand: 'left', chars: ['b'], shiftChars: ['B'] },
    { id: 'n', label: 'N', finger: 'right-index', group: 'index', hand: 'right', chars: ['n', 'ñ'], shiftChars: ['N', 'Ñ'] },
    { id: 'm', label: 'M', finger: 'right-index', group: 'index', hand: 'right', chars: ['m'], shiftChars: ['M'] },
    { id: ',', label: ',', shiftLabel: '<', finger: 'right-middle', group: 'middle', hand: 'right', chars: [','], shiftChars: ['<'] },
    { id: '.', label: '.', shiftLabel: '>', finger: 'right-ring', group: 'ring', hand: 'right', chars: ['.'], shiftChars: ['>'] },
    { id: '/', label: '/', shiftLabel: '?', finger: 'right-pinky', group: 'pinky', hand: 'right', chars: ['/'], shiftChars: ['?'] },
    { id: 'ShiftRight', label: 'Shift', width: 2.75, finger: 'right-pinky', group: 'pinky', hand: 'right' },
  ],
  [
    { id: 'Space', label: 'Space', width: 7.5, finger: 'thumb', group: 'thumb', hand: 'both', chars: [' '] },
  ],
];

export interface KeyLookupResult {
  keyId: string;
  needsShift: boolean;
  shiftSide: 'ShiftLeft' | 'ShiftRight' | null;
  finger: FingerZone;
}

const CHAR_LOOKUP = new Map<string, KeyLookupResult>();

for (const row of KEYBOARD_ROWS) {
  for (const key of row) {
    if (key.chars) {
      for (const ch of key.chars) {
        CHAR_LOOKUP.set(ch, {
          keyId: key.id,
          needsShift: false,
          shiftSide: null,
          finger: key.finger,
        });
      }
    }
    if (key.shiftChars) {
      for (const ch of key.shiftChars) {
        CHAR_LOOKUP.set(ch, {
          keyId: key.id,
          needsShift: true,
          // Recommend opposite hand Shift for ergonomic touch typing
          shiftSide: key.hand === 'left' ? 'ShiftRight' : 'ShiftLeft',
          finger: key.finger,
        });
      }
    }
  }
}

export function lookupKeyForChar(ch: string | null): KeyLookupResult | null {
  if (!ch) return null;
  return CHAR_LOOKUP.get(ch) ?? null;
}

export function getKeyAllChars(key: KeyDef): string[] {
  return [...(key.chars ?? []), ...(key.shiftChars ?? [])];
}
