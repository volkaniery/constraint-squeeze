import { describe, expect, it } from 'vitest';
import {
  MAX_FINALE_SURVIVORS,
  MAX_SHRINK_RATIO,
  MIN_FINALE_SURVIVORS,
  MIN_SHRINK_RATIO,
  TOTAL_ROUNDS,
} from '../constants';
import { getConstraintById } from '../constraints';
import {
  generateDailyPuzzle,
  getDomainForDate,
} from '../dailyGenerator';

describe('Deterministic Funnel Generator', () => {
  it('generates 120 consecutive daily puzzles satisfying all funnel invariants', () => {
    const base = new Date(Date.UTC(2026, 11, 18));
    for (let offset = 0; offset < 120; offset++) {
      const d = new Date(base.getTime() + offset * 86_400_000);
      const dateKey = d.toISOString().slice(0, 10);
      const puzzle = generateDailyPuzzle(dateKey);

      expect(puzzle.domain).toBe(getDomainForDate(dateKey));
      expect(puzzle.rounds).toHaveLength(TOTAL_ROUNDS);

      const usedGroups = new Set<string>();
      for (let i = 0; i < TOTAL_ROUNDS; i++) {
        const round = puzzle.rounds[i];
        const def = getConstraintById(round.constraintId);
        expect(def).toBeDefined();
        expect(usedGroups.has(def!.group)).toBe(false);
        usedGroups.add(def!.group);

        // Hall's nested solvability: |S_r| >= 6 - r (1-based) => TOTAL_ROUNDS - i
        expect(round.poolSize).toBeGreaterThanOrEqual(TOTAL_ROUNDS - i);

        if (i > 0) {
          const prevSize = puzzle.rounds[i - 1].poolSize;
          const ratio = round.poolSize / prevSize;
          expect(ratio).toBeGreaterThanOrEqual(MIN_SHRINK_RATIO);
          expect(ratio).toBeLessThanOrEqual(MAX_SHRINK_RATIO);
        }
      }

      const finalePool = puzzle.rounds[TOTAL_ROUNDS - 1].poolSize;
      expect(finalePool).toBeGreaterThanOrEqual(MIN_FINALE_SURVIVORS);
      expect(finalePool).toBeLessThanOrEqual(MAX_FINALE_SURVIVORS);
    }
  });

  it('is 100% deterministic for the same calendar date', () => {
    const a = generateDailyPuzzle('2026-12-25');
    const b = generateDailyPuzzle('2026-12-25');
    expect(a.domain).toBe(b.domain);
    expect(a.rounds.map((r) => r.constraintId)).toEqual(
      b.rounds.map((r) => r.constraintId),
    );
    expect(a.integrityToken).toBe(b.integrityToken);
  });
});
