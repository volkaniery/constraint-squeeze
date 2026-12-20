import type { RoundRecord } from '../types/game';
import { STRIKE_PENALTY } from './constants';

export function computeTotalScore(
  roundRecords: RoundRecord[],
  strikesUsed: number,
): number {
  const earned = roundRecords.reduce((sum, r) => sum + r.pointsAwarded, 0);
  return Math.max(0, earned - strikesUsed * STRIKE_PENALTY);
}

export function countCleanRounds(roundRecords: RoundRecord[]): number {
  return roundRecords.filter((r) => r.status === 'cleared_clean').length;
}

export function countClearedRounds(roundRecords: RoundRecord[]): number {
  return roundRecords.filter(
    (r) => r.status === 'cleared_clean' || r.status === 'cleared_strike',
  ).length;
}
