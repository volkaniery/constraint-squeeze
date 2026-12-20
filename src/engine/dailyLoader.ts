import type { DomainId, PuzzleSpec } from '../types/game';
import {
  computeIntegrityToken,
  generateDailyPuzzle,
  getDomainForDate,
  getEditionNumber,
  hydratePuzzleFromConstraintIds,
} from './dailyGenerator';

export interface ScheduledDayJson {
  editionNumber: number;
  domain: DomainId;
  constraintIds: string[];
  poolCounts: number[];
  integrityToken: string;
}

export type MonthlyScheduleMap = Record<string, ScheduledDayJson>;

const monthCache = new Map<string, MonthlyScheduleMap | null>();

async function fetchMonthSchedule(
  monthKey: string,
): Promise<MonthlyScheduleMap | null> {
  if (monthCache.has(monthKey)) {
    return monthCache.get(monthKey) ?? null;
  }

  try {
    const base = import.meta.env.BASE_URL ?? '/';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    const res = await fetch(`${normalizedBase}daily/${monthKey}.json`, {
      cache: 'default',
    });
    if (!res.ok) {
      monthCache.set(monthKey, null);
      return null;
    }
    const data = (await res.json()) as MonthlyScheduleMap;
    monthCache.set(monthKey, data);
    return data;
  } catch {
    return null;
  }
}

export async function loadDailyPuzzleForDate(dateKey: string): Promise<PuzzleSpec> {
  const monthKey = dateKey.slice(0, 7);
  const monthData = await fetchMonthSchedule(monthKey);
  const scheduled = monthData?.[dateKey];

  if (scheduled && scheduled.domain === getDomainForDate(dateKey)) {
    const expectedToken = computeIntegrityToken(
      scheduled.domain,
      scheduled.constraintIds,
    );
    if (scheduled.integrityToken === expectedToken) {
      const hydrated = hydratePuzzleFromConstraintIds({
        mode: 'daily',
        dateKey,
        editionNumber: getEditionNumber(dateKey),
        domain: scheduled.domain,
        constraintIds: scheduled.constraintIds,
        seedKey: `constraint-squeeze-monthly:${dateKey}`,
      });
      if (hydrated) return hydrated;
    }
  }

  return generateDailyPuzzle(dateKey);
}
