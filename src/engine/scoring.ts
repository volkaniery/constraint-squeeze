import type { RoundRecord } from '../types/game';

export function computeTotalScore(
  roundRecords: RoundRecord[],
  _strikesUsed = 0,
): number {
  return roundRecords.reduce((sum, r) => sum + r.pointsAwarded, 0);
}

export function countCleanRounds(roundRecords: RoundRecord[]): number {
  return roundRecords.filter((r) => r.status === 'cleared_clean').length;
}

export function countClearedRounds(roundRecords: RoundRecord[]): number {
  return roundRecords.filter(
    (r) => r.status === 'cleared_clean' || r.status === 'cleared_strike',
  ).length;
}
