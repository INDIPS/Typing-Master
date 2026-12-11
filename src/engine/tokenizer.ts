import type { SyntaxLanguage, TokenKind } from './types';

const KEYWORDS: Record<string, Set<string>> = {
  typescript: new Set([
    'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
    'default', 'else', 'enum', 'export', 'extends', 'false', 'finally', 'for',
    'from', 'function', 'if', 'implements', 'import', 'in', 'interface', 'keyof',
    'let', 'new', 'null', 'of', 'private', 'protected', 'public', 'readonly',
    'return', 'static', 'switch', 'this', 'throw', 'true', 'try', 'type',
    'typeof', 'undefined', 'while', 'as', 'satisfies',
  ]),
  javascript: new Set([
    'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
    'default', 'else', 'export', 'extends', 'false', 'finally', 'for', 'from',
    'function', 'if', 'import', 'in', 'let', 'new', 'null', 'of', 'return',
    'static', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'undefined',
    'var', 'while', 'yield',
  ]),
  python: new Set([
    'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue',
    'def', 'del', 'elif', 'else', 'except', 'False', 'finally', 'for', 'from',
    'global', 'if', 'import', 'in', 'is', 'lambda', 'None', 'nonlocal', 'not',
    'or', 'pass', 'raise', 'return', 'True', 'try', 'while', 'with', 'yield',
  ]),
  rust: new Set([
    'as', 'async', 'await', 'break', 'const', 'continue', 'crate', 'else',
    'enum', 'extern', 'false', 'fn', 'for', 'if', 'impl', 'in', 'let', 'loop',
    'match', 'mod', 'move', 'mut', 'pub', 'ref', 'return', 'self', 'Self',
    'static', 'struct', 'super', 'trait', 'true', 'type', 'unsafe', 'use',
    'where', 'while',
  ]),
  cpp: new Set([
    'auto', 'bool', 'break', 'case', 'catch', 'char', 'class', 'const',
    'constexpr', 'continue', 'default', 'delete', 'double', 'else', 'enum',
    'explicit', 'false', 'float', 'for', 'if', 'inline', 'int', 'long',
    'namespace', 'new', 'noexcept', 'nullptr', 'operator', 'override', 'private',
    'protected', 'public', 'return', 'short', 'sizeof', 'static', 'struct',
    'switch', 'template', 'this', 'throw', 'true', 'try', 'typename', 'using',
    'virtual', 'void', 'while',
  ]),
  go: new Set([
    'break', 'case', 'chan', 'const', 'continue', 'default', 'defer', 'else',
    'fallthrough', 'false', 'for', 'func', 'go', 'goto', 'if', 'import',
    'interface', 'map', 'nil', 'package', 'range', 'return', 'select', 'struct',
    'switch', 'true', 'type', 'var',
  ]),
  sql: new Set([
    'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON',
    'GROUP', 'BY', 'ORDER', 'HAVING', 'LIMIT', 'OFFSET', 'AS', 'WITH', 'AND',
    'OR', 'NOT', 'IN', 'IS', 'NULL', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
    'OVER', 'PARTITION', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
    'DISTINCT', 'UNION', 'ALL', 'DESC', 'ASC', 'RECURSIVE', 'CONFLICT', 'DO',
    'select', 'from', 'where', 'join', 'left', 'right', 'inner', 'on', 'group',
    'by', 'order', 'having', 'limit', 'as', 'with', 'and', 'or', 'not', 'in',
    'is', 'null', 'case', 'when', 'then', 'else', 'end', 'over', 'partition',
    'desc', 'asc', 'distinct',
  ]),
};

const BUILTIN_TYPES: Record<string, Set<string>> = {
  typescript: new Set([
    'string', 'number', 'boolean', 'void', 'never', 'unknown', 'any',
    'Promise', 'Record', 'Map', 'Set', 'Array', 'Partial', 'Readonly',
    'Error', 'Date', 'Result',
  ]),
  javascript: new Set(['Promise', 'Map', 'Set', 'Array', 'Object', 'Error', 'Proxy', 'WeakMap']),
  python: new Set([
    'int', 'str', 'float', 'bool', 'list', 'dict', 'tuple', 'set', 'Optional',
    'AsyncIterator', 'Callable', 'Generic', 'TypeVar', 'dataclass', 'deque',
  ]),
  rust: new Set([
    'i8', 'i16', 'i32', 'i64', 'isize', 'u8', 'u16', 'u32', 'u64', 'usize',
    'f32', 'f64', 'bool', 'char', 'str', 'String', 'Vec', 'Option', 'Result',
    'Box', 'Arc', 'Mutex', 'HashMap', 'Some', 'None', 'Ok', 'Err',
  ]),
  cpp: new Set([
    'std', 'size_t', 'uint32_t', 'int64_t', 'string', 'vector', 'array',
    'optional', 'unique_ptr', 'shared_ptr', 'pair', 'unordered_map',
  ]),
  go: new Set([
    'string', 'int', 'int64', 'uint', 'float64', 'bool', 'byte', 'rune',
    'error', 'any', 'Context', 'WaitGroup', 'Mutex',
  ]),
  sql: new Set([
    'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'RANK', 'DENSE_RANK', 'ROW_NUMBER',
    'COALESCE', 'LAG', 'LEAD', 'DATE_TRUNC', 'ROUND', 'NOW', 'INTERVAL',
  ]),
};

const OPERATOR_CHARS = new Set(['+', '-', '*', '/', '%', '=', '!', '<', '>', '&', '|', '^', '~', '?', ':']);
const PUNCTUATION_CHARS = new Set(['(', ')', '[', ']', '{', '}', ',', ';', '.']);

function fillRange(tokens: TokenKind[], start: number, end: number, kind: TokenKind) {
  for (let i = start; i < end && i < tokens.length; i++) {
    tokens[i] = kind;
  }
}

function isIdentStart(ch: string): boolean {
  return /[A-Za-z_$]/.test(ch);
}

function isIdentPart(ch: string): boolean {
  return /[A-Za-z0-9_$]/.test(ch);
}

/**
 * Character-accurate 1:1 tokenizer.
 * Guarantees tokens.length === code.length so character span alignment never drifts.
 */
export function tokenizeCode(code: string, language: SyntaxLanguage): TokenKind[] {
  const len = code.length;
  const tokens = new Array<TokenKind>(len).fill('plain');

  if (language === 'plain' || len === 0) {
    return tokens;
  }

  if (language === 'symbols') {
    for (let i = 0; i < len; i++) {
      const ch = code[i];
      if (OPERATOR_CHARS.has(ch) || ch === '\\' || ch === '@' || ch === '#') {
        tokens[i] = 'operator';
      } else if (PUNCTUATION_CHARS.has(ch)) {
        tokens[i] = 'punctuation';
      } else if (/[0-9]/.test(ch)) {
        tokens[i] = 'number';
      } else if (ch === '"' || ch === "'" || ch === '`') {
        tokens[i] = 'string';
      } else if (/[A-Za-z_]/.test(ch)) {
        tokens[i] = 'keyword';
      }
    }
    return tokens;
  }

  const kwSet = KEYWORDS[language] ?? new Set<string>();
  const typeSet = BUILTIN_TYPES[language] ?? new Set<string>();
  const usesHashComments = language === 'python';
  const usesDashComments = language === 'sql';
  const usesSlashComments =
    language === 'typescript' ||
    language === 'javascript' ||
    language === 'rust' ||
    language === 'cpp' ||
    language === 'go';

  let i = 0;
  while (i < len) {
    const ch = code[i];
    const next = i + 1 < len ? code[i + 1] : '';

    // Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\n') {
      i++;
      continue;
    }

    // Line comments
    if (
      (usesSlashComments && ch === '/' && next === '/') ||
      (usesHashComments && ch === '#') ||
      (usesDashComments && ch === '-' && next === '-')
    ) {
      const start = i;
      while (i < len && code[i] !== '\n') i++;
      fillRange(tokens, start, i, 'comment');
      continue;
    }

    // Block comments /* ... */
    if ((usesSlashComments || usesDashComments) && ch === '/' && next === '*') {
      const start = i;
      i += 2;
      while (i < len && !(code[i] === '*' && code[i + 1] === '/')) i++;
      if (i < len) i += 2;
      fillRange(tokens, start, i, 'comment');
      continue;
    }

    // Preprocessor / Decorators / Attributes (#include, @dataclass, #[derive])
    if (
      (language === 'cpp' && ch === '#') ||
      (language === 'python' && ch === '@')
    ) {
      const start = i;
      i++;
      while (i < len && isIdentPart(code[i])) i++;
      fillRange(tokens, start, i, 'keyword');
      continue;
    }

    // Strings ('...', "...", `...`)
    if (ch === '"' || ch === "'" || ch === '`') {
      // Rust lifetime like 'a shouldn't swallow the whole line
      if (language === 'rust' && ch === "'" && i + 2 < len && code[i + 2] !== "'") {
        const start = i;
        i++;
        while (i < len && isIdentPart(code[i])) i++;
        fillRange(tokens, start, i, 'type');
        continue;
      }

      const quote = ch;
      const start = i;
      i++;
      while (i < len) {
        if (code[i] === '\\' && i + 1 < len) {
          i += 2;
          continue;
        }
        if (code[i] === quote) {
          i++;
          break;
        }
        if (quote !== '`' && code[i] === '\n') {
          break;
        }
        i++;
      }
      fillRange(tokens, start, i, 'string');
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      const start = i;
      i++;
      while (i < len && /[0-9a-fA-FxXoObB._]/.test(code[i])) i++;
      fillRange(tokens, start, i, 'number');
      continue;
    }

    // Identifiers, keywords, types, functions
    if (isIdentStart(ch)) {
      const start = i;
      i++;
      while (i < len && isIdentPart(code[i])) i++;
      const word = code.slice(start, i);

      let kind: TokenKind = 'plain';
      if (kwSet.has(word)) {
        kind = 'keyword';
      } else if (typeSet.has(word)) {
        kind = 'type';
      } else if (code[i] === '(' || (language === 'rust' && code[i] === '!')) {
        kind = 'function';
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word) && language !== 'sql') {
        kind = 'type';
      }

      fillRange(tokens, start, i, kind);
      continue;
    }

    // Operators & punctuation
    if (OPERATOR_CHARS.has(ch)) {
      tokens[i] = 'operator';
      i++;
      continue;
    }

    if (PUNCTUATION_CHARS.has(ch)) {
      tokens[i] = 'punctuation';
      i++;
      continue;
    }

    i++;
  }

  return tokens;
}
