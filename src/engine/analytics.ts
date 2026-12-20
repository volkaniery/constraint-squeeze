import { track } from '@vercel/analytics';
import type { DomainId, EndReason } from '../types/game';

export function trackRunStarted(params: {
  mode: 'daily' | 'practice';
  domain: DomainId;
  editionNumber: number;
}): void {
  try {
    track('run_started', params);
  } catch {
    // Never break gameplay on analytics errors
  }
}

export function trackRunCompleted(params: {
  mode: 'daily' | 'practice';
  domain: DomainId;
  endReason: EndReason;
  score: number;
  strikesUsed: number;
  cleanRounds: number;
}): void {
  try {
    track('run_completed', params);
  } catch {
    // Ignore
  }
}

export function trackScoreShared(params: {
  mode: 'daily' | 'practice';
  domain: DomainId;
  score: number;
}): void {
  try {
    track('score_shared', params);
  } catch {
    // Ignore
  }
}
