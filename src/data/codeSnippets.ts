import type { CodeLanguage, CodeSnippet } from '../engine/types';

export const CODE_LANGUAGE_META: Record<
  CodeLanguage,
  { label: string; short: string; ext: string }
> = {
  typescript: { label: 'TypeScript', short: 'TS', ext: '.ts' },
  javascript: { label: 'JavaScript', short: 'JS', ext: '.js' },
  python: { label: 'Python', short: 'PY', ext: '.py' },
  rust: { label: 'Rust', short: 'RS', ext: '.rs' },
  cpp: { label: 'C++', short: 'C++', ext: '.cpp' },
  go: { label: 'Go', short: 'GO', ext: '.go' },
  sql: { label: 'SQL', short: 'SQL', ext: '.sql' },
  symbols: { label: 'Symbol & Regex Gauntlet', short: 'SYM', ext: '.re' },
};

export const CODE_SNIPPETS: CodeSnippet[] = [
  // TypeScript
  {
    id: 'ts-result-pipe',
    language: 'typescript',
    title: 'Typed Async Retry & Result Wrapper',
    description: 'Generic Result union with exponential backoff retry helper.',
    code: `type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E };

export async function withRetry<T>(
  task: () => Promise<T>,
  maxAttempts = 3,
  baseDelayMs = 120
): Promise<Result<T>> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const value = await task();
      return { ok: true, value };
    } catch (err) {
      if (attempt === maxAttempts) {
        return { ok: false, error: err instanceof Error ? err : new Error(String(err)) };
      }
      await new Promise((resolve) => setTimeout(resolve, baseDelayMs * 2 ** (attempt - 1)));
    }
  }
  return { ok: false, error: new Error("Unreachable retry state") };
}`,
  },
  {
    id: 'ts-lru-cache',
    language: 'typescript',
    title: 'O(1) Generic LRU Cache',
    description: 'Map-backed Least Recently Used cache preserving insertion order.',
    code: `export class LruCache<K, V> {
  private readonly store = new Map<K, V>();

  constructor(private readonly capacity: number) {}

  get(key: K): V | undefined {
    const value = this.store.get(key);
    if (value === undefined) return undefined;
    this.store.delete(key);
    this.store.set(key, value);
    return value;
  }

  set(key: K, value: V): void {
    if (this.store.has(key)) this.store.delete(key);
    this.store.set(key, value);
    if (this.store.size > this.capacity) {
      const oldest = this.store.keys().next().value;
      if (oldest !== undefined) this.store.delete(oldest);
    }
  }
}`,
  },

  // JavaScript
  {
    id: 'js-concurrency-pool',
    language: 'javascript',
    title: 'Bounded Async Concurrency Pool',
    description: 'Executes promise factories with a fixed maximum worker concurrency.',
    code: `export async function mapPool(items, concurrency, mapper) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await mapper(items[current], current);
    }
  }

  const count = Math.min(concurrency, items.length);
  await Promise.all(Array.from({ length: count }, () => worker()));
  return results;
}`,
  },
  {
    id: 'js-debounce',
    language: 'javascript',
    title: 'Cancellable Debounce Utility',
    description: 'Closure-based debounce function supporting manual cancel and flush.',
    code: `export function debounce(fn, delayMs = 150) {
  let timerId = null;

  function debounced(...args) {
    if (timerId !== null) clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(this, args);
    }, delayMs);
  }

  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}`,
  },

  // Python
  {
    id: 'py-graph-bfs',
    language: 'python',
    title: 'Shortest Path Breadth-First Search',
    description: 'Deque-based unweighted graph shortest path reconstruction.',
    code: `from collections import deque
from typing import Optional

def shortest_path(graph: dict[str, list[str]], start: str, goal: str) -> Optional[list[str]]:
  if start == goal:
    return [start]
  queue: deque[tuple[str, list[str]]] = deque([(start, [start])])
  visited: set[str] = {start}

  while queue:
    node, path = queue.popleft()
    for neighbor in graph.get(node, []):
      if neighbor == goal:
        return path + [neighbor]
      if neighbor not in visited:
        visited.add(neighbor)
        queue.append((neighbor, path + [neighbor]))
  return None`,
  },
  {
    id: 'py-async-batcher',
    language: 'python',
    title: 'Async Stream Chunk Batcher',
    description: 'Async generator yielding fixed-size batches from an async iterator.',
    code: `from dataclasses import dataclass
from typing import AsyncIterator, TypeVar

T = TypeVar("T")

@dataclass(frozen=True)
class BatchStats:
  batches: int
  items: int

async def chunked_stream(source: AsyncIterator[T], size: int) -> AsyncIterator[list[T]]:
  buffer: list[T] = []
  async for item in source:
    buffer.append(item)
    if len(buffer) >= size:
      yield buffer
      buffer = []
  if buffer:
    yield buffer`,
  },

  // Rust
  {
    id: 'rs-ring-buffer',
    language: 'rust',
    title: 'Fixed-Capacity Ring Buffer',
    description: 'Generic circular queue using Option slots and modular indexing.',
    code: `pub struct RingBuffer<T> {
  slots: Vec<Option<T>>,
  head: usize,
  len: usize,
}

impl<T> RingBuffer<T> {
  pub fn new(capacity: usize) -> Self {
    let mut slots = Vec::with_capacity(capacity);
    slots.resize_with(capacity, || None);
    Self { slots, head: 0, len: 0 }
  }

  pub fn push(&mut self, value: T) -> Result<(), T> {
    if self.len == self.slots.len() {
      return Err(value);
    }
    let tail = (self.head + self.len) % self.slots.len();
    self.slots[tail] = Some(value);
    self.len += 1;
    Ok(())
  }
}`,
  },
  {
    id: 'rs-word-freq',
    language: 'rust',
    title: 'Iterator Top-K Word Frequency',
    description: 'Idiomatic HashMap entry API with descending frequency sort.',
    code: `use std::collections::HashMap;

pub fn top_k_words(input: &str, k: usize) -> Vec<(String, usize)> {
  let mut counts: HashMap<String, usize> = HashMap::new();
  for token in input.split_whitespace() {
    let clean = token.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase();
    if !clean.is_empty() {
      *counts.entry(clean).or_insert(0) += 1;
    }
  }
  let mut pairs: Vec<(String, usize)> = counts.into_iter().collect();
  pairs.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
  pairs.truncate(k);
  pairs
}`,
  },

  // C++
  {
    id: 'cpp-binary-search',
    language: 'cpp',
    title: 'Template Lower-Bound Binary Search',
    description: 'Zero-overflow midpoint search returning std::optional index.',
    code: `#include <optional>
#include <vector>

template <typename T>
std::optional<size_t> binary_search_index(const std::vector<T>& items, const T& target) {
  size_t left = 0;
  size_t right = items.size();

  while (left < right) {
    const size_t mid = left + (right - left) / 2;
    if (items[mid] == target) {
      return mid;
    }
    if (items[mid] < target) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }
  return std::nullopt;
}`,
  },
  {
    id: 'cpp-raii-guard',
    language: 'cpp',
    title: 'RAII Scope Exit Guard',
    description: 'Move-only scope guard invoking cleanup functor on destruction.',
    code: `#include <utility>

template <typename Fn>
class ScopeGuard {
public:
  explicit ScopeGuard(Fn fn) noexcept : fn_(std::move(fn)), active_(true) {}
  ScopeGuard(const ScopeGuard&) = delete;
  ScopeGuard& operator=(const ScopeGuard&) = delete;

  void dismiss() noexcept { active_ = false; }

  ~ScopeGuard() {
    if (active_) {
      fn_();
    }
  }

private:
  Fn fn_;
  bool active_;
};`,
  },

  // Go
  {
    id: 'go-worker-pool',
    language: 'go',
    title: 'Context-Aware Worker Pool',
    description: 'Concurrent job dispatcher using goroutines, channels, and sync.WaitGroup.',
    code: `package pool

import (
  "context"
  "sync"
)

func RunWorkers(ctx context.Context, workers int, jobs <-chan int, out chan<- int) {
  var wg sync.WaitGroup
  for i := 0; i < workers; i++ {
    wg.Add(1)
    go func() {
      defer wg.Done()
      for {
        select {
        case <-ctx.Done():
          return
        case job, ok := <-jobs:
          if !ok {
            return
          }
          out <- job * job
        }
      }
    }()
  }
  wg.Wait()
}`,
  },
  {
    id: 'go-ttl-cache',
    language: 'go',
    title: 'Mutex-Protected Read-Through Map',
    description: 'Thread-safe generic cache with RWMutex fast-path read locking.',
    code: `package cache

import "sync"

type Store[K comparable, V any] struct {
  mu    sync.RWMutex
  items map[K]V
}

func NewStore[K comparable, V any]() *Store[K, V] {
  return &Store[K, V]{items: make(map[K]V)}
}

func (s *Store[K, V]) Get(key K) (V, bool) {
  s.mu.RLock()
  defer s.mu.RUnlock()
  val, ok := s.items[key]
  return val, ok
}`,
  },

  // SQL
  {
    id: 'sql-cohort-window',
    language: 'sql',
    title: 'Rolling 7-Day Revenue Window CTE',
    description: 'Common Table Expression with partition ranking and moving average.',
    code: `WITH daily_revenue AS (
  SELECT
    DATE_TRUNC('day', created_at) AS day,
    region,
    SUM(amount_cents) / 100.0 AS gross_usd,
    COUNT(DISTINCT customer_id) AS active_buyers
  FROM orders
  WHERE status = 'paid'
    AND created_at >= NOW() - INTERVAL '30 days'
  GROUP BY 1, 2
)
SELECT
  day,
  region,
  ROUND(gross_usd, 2) AS gross_usd,
  ROUND(AVG(gross_usd) OVER (
    PARTITION BY region
    ORDER BY day
    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
  ), 2) AS rolling_7d_avg
FROM daily_revenue
ORDER BY day DESC, gross_usd DESC;`,
  },
  {
    id: 'sql-top-per-group',
    language: 'sql',
    title: 'Top-3 Performers Per Department',
    description: 'DENSE_RANK window filter joining aggregate telemetry rows.',
    code: `WITH ranked_sessions AS (
  SELECT
    user_id,
    language,
    net_wpm,
    accuracy,
    DENSE_RANK() OVER (
      PARTITION BY language
      ORDER BY net_wpm DESC, accuracy DESC
    ) AS rank_in_lang
  FROM typing_sessions
  WHERE accuracy >= 95.0
)
SELECT user_id, language, net_wpm, accuracy
FROM ranked_sessions
WHERE rank_in_lang <= 3
ORDER BY language ASC, rank_in_lang ASC;`,
  },

  // Symbol & Regex Gauntlet
  {
    id: 'sym-regex-gauntlet',
    language: 'symbols',
    title: 'Operators, Brackets & Regex Patterns',
    description: 'High-density bracket pairs, arrows, logical operators, and regex syntax.',
    code: `const rx = /^(?:[a-z0-9_.-]+)@([a-z0-9-]+\\.)+[a-z]{2,6}$/i;
const ok = (a !== b && c >= 0) || (x?.y ?? [1, 2, 3]);
type MapFn<T, U> = (item: T, idx: number) => Result<U, Error>;
std::vector<std::pair<int, int>> edges = {{0, 1}, {1, 2}, {2, 0}};
const path = \`/api/v2/users/\${id}?sort=desc&limit=25#top\`;
match (lhs, rhs) { (Some(x), Some(y)) if x != y => x ^ y, _ => 0 }`,
  },
  {
    id: 'sym-brackets-drill',
    language: 'symbols',
    title: 'Delimiter & Pointer Syntax Gauntlet',
    description: 'Alternating curly braces, generics, slices, pipes, and shell flags.',
    code: `{} [] () => !== === && || :: <> <= >= -> <- ?? ?. += -= *= /=
arr[i + 1] = (ptr->next != nullptr) ? (*ptr).val & 0xFF : ~0;
SELECT COALESCE(meta->>'tier', 'free') FROM users WHERE id != $1;
grep -rnIE 'foo|bar' ./src --exclude-dir={node_modules,dist}`,
  },
];

export function getSnippetsByLanguage(language: CodeLanguage): CodeSnippet[] {
  return CODE_SNIPPETS.filter((s) => s.language === language);
}
