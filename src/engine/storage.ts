import type { LifetimeStats, PersistedDailyRun } from '../types/game';

const RUN_PREFIX = 'cs:daily:v1:';
const STATS_KEY = 'cs:stats:v1';
const MUTED_KEY = 'cs:muted:v1';
const MAX_STORED_DAYS = 30;

const memoryStore = new Map<string, string>();

function safeGet(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback to in-memory store
  }
  return memoryStore.get(key) ?? null;
}

function safeSet(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore quota / private browsing errors
  }
}

function safeRemove(key: string): void {
  memoryStore.delete(key);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore
  }
}

function daysBetweenDateKeys(earlier: string, later: string): number {
  const [y1, m1, d1] = earlier.split('-').map(Number);
  const [y2, m2, d2] = later.split('-').map(Number);
  const t1 = Date.UTC(y1 || 2026, (m1 || 1) - 1, d1 || 1);
  const t2 = Date.UTC(y2 || 2026, (m2 || 1) - 1, d2 || 1);
  return Math.round((t2 - t1) / 86_400_000);
}

export function pruneOldDailyRuns(todayKey: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const keysToDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(RUN_PREFIX)) {
        const dateKey = k.slice(RUN_PREFIX.length);
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
          if (daysBetweenDateKeys(dateKey, todayKey) > MAX_STORED_DAYS) {
            keysToDelete.push(k);
          }
        }
      }
    }
    for (const k of keysToDelete) {
      safeRemove(k);
    }
  } catch {
    // Ignore
  }
}

export function loadPersistedDailyRun(dateKey: string): PersistedDailyRun | null {
  const raw = safeGet(`${RUN_PREFIX}${dateKey}`);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PersistedDailyRun;
    if (
      parsed &&
      parsed.version === 1 &&
      parsed.runDateKey === dateKey &&
      Array.isArray(parsed.constraintIds) &&
      Array.isArray(parsed.roundRecords)
    ) {
      return parsed;
    }
  } catch {
    // Ignore malformed JSON
  }
  return null;
}

export function savePersistedDailyRun(run: PersistedDailyRun): void {
  safeSet(`${RUN_PREFIX}${run.runDateKey}`, JSON.stringify(run));
}

export function clearPersistedDailyRun(dateKey: string): void {
  safeRemove(`${RUN_PREFIX}${dateKey}`);
}

export function loadMutedPreference(): boolean {
  return safeGet(MUTED_KEY) === '1';
}

export function saveMutedPreference(muted: boolean): void {
  safeSet(MUTED_KEY, muted ? '1' : '0');
}

export function getDefaultLifetimeStats(): LifetimeStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    bestStreak: 0,
    totalScoreSum: 0,
    lastCompletedDateKey: null,
  };
}

export function loadLifetimeStats(): LifetimeStats {
  const raw = safeGet(STATS_KEY);
  if (!raw) return getDefaultLifetimeStats();
  try {
    const parsed = JSON.parse(raw) as Partial<LifetimeStats>;
    return {
      gamesPlayed: Number(parsed.gamesPlayed) || 0,
      gamesWon: Number(parsed.gamesWon) || 0,
      currentStreak: Number(parsed.currentStreak) || 0,
      bestStreak: Number(parsed.bestStreak) || 0,
      totalScoreSum: Number(parsed.totalScoreSum) || 0,
      lastCompletedDateKey:
        typeof parsed.lastCompletedDateKey === 'string'
          ? parsed.lastCompletedDateKey
          : null,
    };
  } catch {
    return getDefaultLifetimeStats();
  }
}

export function recordDailyCompletion(
  dateKey: string,
  won: boolean,
  finalScore: number,
): LifetimeStats {
  const current = loadLifetimeStats();
  if (current.lastCompletedDateKey === dateKey) {
    return current; // Idempotent guard
  }

  let nextStreak = 0;
  if (won) {
    if (
      current.lastCompletedDateKey &&
      daysBetweenDateKeys(current.lastCompletedDateKey, dateKey) === 1
    ) {
      nextStreak = current.currentStreak + 1;
    } else {
      nextStreak = 1;
    }
  }

  const next: LifetimeStats = {
    gamesPlayed: current.gamesPlayed + 1,
    gamesWon: current.gamesWon + (won ? 1 : 0),
    currentStreak: nextStreak,
    bestStreak: Math.max(current.bestStreak, nextStreak),
    totalScoreSum: current.totalScoreSum + Math.max(0, finalScore),
    lastCompletedDateKey: dateKey,
  };

  safeSet(STATS_KEY, JSON.stringify(next));
  return next;
}
