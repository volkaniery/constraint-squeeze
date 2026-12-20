import { describe, expect, it } from 'vitest';
import { COUNTRIES } from '../../data/countries';
import { ELEMENTS } from '../../data/elements';
import type { RoundRecord } from '../../types/game';
import {
  detectSelfTrap,
  evaluateGuessAgainstStack,
  getValidPoolForRound,
} from '../constraints';
import { generateDailyPuzzle } from '../dailyGenerator';
import { searchDomainItems } from '../fuzzySearch';
import { computeTotalScore, countCleanRounds } from '../scoring';
import { buildWhatsAppShareText } from '../shareFormatter';

describe('Game Rules, Diagnostics, Self-Trap & Share Formatter', () => {
  it('computes escalating score with cumulative strike penalty and 0 floor', () => {
    const cleanRun: RoundRecord[] = [100, 150, 200, 250, 300].map((pts, i) => ({
      roundIndex: i,
      constraintId: `c${i}`,
      label: `Rule ${i}`,
      poolSize: 10,
      status: 'cleared_clean',
      clearedItemId: `id-${i}`,
      clearedItemName: `Item ${i}`,
      pointsAwarded: pts,
      attempts: [],
    }));
    expect(computeTotalScore(cleanRun, 0)).toBe(1000);
    expect(computeTotalScore(cleanRun, 1)).toBe(950);
    expect(computeTotalScore(cleanRun, 2)).toBe(900);
    expect(countCleanRounds(cleanRun)).toBe(5);

    const earlyFail: RoundRecord[] = [
      { ...cleanRun[0], pointsAwarded: 100 },
      { ...cleanRun[1], pointsAwarded: 0, status: 'failed' },
    ];
    expect(computeTotalScore(earlyFail, 3)).toBe(0); // 100 - 150 -> floored at 0
  });

  it('produces accurate rule-by-rule PASS/FAIL diagnostics', () => {
    const constraintIds = [
      'country_any',
      'country_europe',
      'country_landlocked',
    ];
    const france = COUNTRIES.find((c) => c.id === 'france')!;
    const evalRes = evaluateGuessAgainstStack(france, constraintIds, 2);
    expect(evalRes.passed).toBe(false);
    expect(evalRes.checks.map((c) => c.passed)).toEqual([true, true, false]);

    const switzerland = COUNTRIES.find((c) => c.id === 'switzerland')!;
    const passRes = evaluateGuessAgainstStack(switzerland, constraintIds, 2);
    expect(passRes.passed).toBe(true);
    expect(passRes.checks.every((c) => c.passed)).toBe(true);
  });

  it('detects Self-Trapped state and identifies which rounds burned the survivors', () => {
    const puzzle = generateDailyPuzzle('2026-12-18');
    const cIds = puzzle.rounds.map((r) => r.constraintId);
    const finalePool = getValidPoolForRound(puzzle.domain, cIds, 4);

    // Burn every single Round 5 survivor in earlier rounds
    const usedMap: Record<string, number> = {};
    finalePool.forEach((item, idx) => {
      usedMap[item.id] = (idx % 4) + 1;
    });

    const trap = detectSelfTrap(puzzle.domain, cIds, 4, usedMap);
    expect(trap.trapped).toBe(true);
    expect(trap.remainingUnused).toHaveLength(0);
    expect(trap.burnedBy).toHaveLength(finalePool.length);
  });

  it('fuzzy search supports aliases, typos, and lockout annotations without filtering rules', () => {
    const auMatches = searchDomainItems(ELEMENTS, 'Au', {}, {});
    expect(auMatches[0]?.item.id).toBe('gold');
    expect(auMatches[0]?.matchedAlias).toBe('Au');

    const ukMatches = searchDomainItems(
      COUNTRIES,
      'UK',
      { 'united-kingdom': 2 },
      {},
    );
    expect(ukMatches[0]?.item.id).toBe('united-kingdom');
    expect(ukMatches[0]?.usedInRound).toBe(2);

    const typoMatches = searchDomainItems(COUNTRIES, 'Switzrland', {}, {});
    expect(typoMatches[0]?.item.id).toBe('switzerland');
  });

  it('formats WhatsApp share card with <= 22 char monospace stat lines', () => {
    const puzzle = generateDailyPuzzle('2026-12-18');
    const records: RoundRecord[] = puzzle.rounds.map((r, i) => ({
      roundIndex: i,
      constraintId: r.constraintId,
      label: r.label,
      poolSize: r.poolSize,
      status: i === 3 ? 'cleared_strike' : 'cleared_clean',
      clearedItemId: `x-${i}`,
      clearedItemName: `Ans ${i}`,
      pointsAwarded: r.points,
      attempts: [],
    }));

    const share = buildWhatsAppShareText({
      puzzle,
      roundRecords: records,
      strikesUsed: 1,
      endReason: 'CLEARED',
      stats: {
        gamesPlayed: 5,
        gamesWon: 4,
        currentStreak: 3,
        bestStreak: 3,
        totalScoreSum: 4200,
        lastCompletedDateKey: '2026-12-18',
      },
    });

    expect(share).toContain('*CONSTRAINT SQUEEZE* #001');
    const codeBlockMatch = share.match(/```\n([\s\S]+?)\n```/);
    expect(codeBlockMatch).not.toBeNull();
    for (const line of codeBlockMatch![1].split('\n')) {
      expect(line.length, `line too wide: "${line}"`).toBeLessThanOrEqual(22);
    }
  });
});
