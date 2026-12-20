import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  MAX_FINALE_SURVIVORS,
  MAX_SHRINK_RATIO,
  MIN_FINALE_SURVIVORS,
  MIN_SHRINK_RATIO,
  TOTAL_ROUNDS,
} from '../constants';
import { getConstraintById, getValidPoolForRound } from '../constraints';
import {
  buildChainFingerprint,
  buildFinaleFingerprint,
  computeIntegrityToken,
  getDomainForDate,
} from '../dailyGenerator';
import type { MonthlyScheduleMap } from '../dailyLoader';

const PUBLIC_DAILY_DIR = path.resolve(process.cwd(), 'public', 'daily');
const COOLDOWN_DAYS = 150;

function daysBetween(earlier: string, later: string): number {
  const [y1, m1, d1] = earlier.split('-').map(Number);
  const [y2, m2, d2] = later.split('-').map(Number);
  return Math.round(
    (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000,
  );
}

describe('Monthly Static Daily Schedules', () => {
  it('has at least 4 pre-generated monthly JSON files with valid, cooldown-compliant puzzles', () => {
    expect(fs.existsSync(PUBLIC_DAILY_DIR)).toBe(true);
    const files = fs
      .readdirSync(PUBLIC_DAILY_DIR)
      .filter((f) => /^\d{4}-\d{2}\.json$/.test(f))
      .sort();

    expect(files.length).toBeGreaterThanOrEqual(4);

    const allDays: Array<[string, MonthlyScheduleMap[string]]> = [];
    for (const file of files) {
      const content = JSON.parse(
        fs.readFileSync(path.join(PUBLIC_DAILY_DIR, file), 'utf8'),
      ) as MonthlyScheduleMap;
      for (const [dateKey, entry] of Object.entries(content)) {
        allDays.push([dateKey, entry]);
      }
    }

    allDays.sort(([a], [b]) => a.localeCompare(b));
    expect(allDays.length).toBeGreaterThanOrEqual(115);

    const lastChainDate = new Map<string, string>();
    const lastFinaleDate = new Map<string, string>();

    for (const [dateKey, entry] of allDays) {
      expect(entry.domain, `${dateKey} domain`).toBe(getDomainForDate(dateKey));
      expect(entry.constraintIds).toHaveLength(TOTAL_ROUNDS);
      expect(entry.integrityToken).toBe(
        computeIntegrityToken(entry.domain, entry.constraintIds),
      );

      const usedGroups = new Set<string>();
      const computedPools: number[] = [];

      for (let i = 0; i < TOTAL_ROUNDS; i++) {
        const def = getConstraintById(entry.constraintIds[i]);
        expect(def, `${dateKey} constraint ${entry.constraintIds[i]}`).toBeDefined();
        expect(usedGroups.has(def!.group)).toBe(false);
        usedGroups.add(def!.group);

        const pool = getValidPoolForRound(entry.domain, entry.constraintIds, i);
        computedPools.push(pool.length);

        if (i > 0) {
          const ratio = pool.length / computedPools[i - 1];
          expect(ratio).toBeGreaterThanOrEqual(MIN_SHRINK_RATIO);
          expect(ratio).toBeLessThanOrEqual(MAX_SHRINK_RATIO);
        }
      }

      expect(entry.poolCounts).toEqual(computedPools);
      const finaleCount = computedPools[TOTAL_ROUNDS - 1];
      expect(finaleCount).toBeGreaterThanOrEqual(MIN_FINALE_SURVIVORS);
      expect(finaleCount).toBeLessThanOrEqual(MAX_FINALE_SURVIVORS);

      // 150-day hard cooldown on chain & finale survivor pool
      const chainKey = buildChainFingerprint(entry.domain, entry.constraintIds);
      const prevChain = lastChainDate.get(chainKey);
      if (prevChain) {
        expect(
          daysBetween(prevChain, dateKey),
          `chain repeat too soon: ${chainKey} on ${prevChain} & ${dateKey}`,
        ).toBeGreaterThanOrEqual(COOLDOWN_DAYS);
      }
      lastChainDate.set(chainKey, dateKey);

      const finaleSurvivors = getValidPoolForRound(
        entry.domain,
        entry.constraintIds,
        TOTAL_ROUNDS - 1,
      );
      const finaleKey = buildFinaleFingerprint(entry.domain, finaleSurvivors);
      const prevFinale = lastFinaleDate.get(finaleKey);
      if (prevFinale) {
        expect(
          daysBetween(prevFinale, dateKey),
          `finale repeat too soon: ${finaleKey} on ${prevFinale} & ${dateKey}`,
        ).toBeGreaterThanOrEqual(COOLDOWN_DAYS);
      }
      lastFinaleDate.set(finaleKey, dateKey);
    }
  });
});
