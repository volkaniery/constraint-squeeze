import type {
  EndReason,
  LifetimeStats,
  PuzzleSpec,
  RoundRecord,
  RoundStatus,
} from '../types/game';
import { MAX_MISTAKES, MAX_SCORE, TOTAL_ROUNDS } from './constants';
import { formatEditionTag } from './dailyGenerator';
import { computeTotalScore, countCleanRounds } from './scoring';

// Colored square emojis appear EXCLUSIVELY inside copied clipboard share text (never in rendered DOM)
function statusToShareSquare(status: RoundStatus): string {
  switch (status) {
    case 'cleared_clean':
      return '\u{1F7E9}'; // 🟩
    case 'cleared_strike':
      return '\u{1F7E8}'; // 🟨
    case 'failed':
    case 'self_trapped':
      return '\u{1F7E5}'; // 🟥
    case 'unreached':
      return '\u{2B1B}'; // ⬛
  }
}

function endReasonToStatusLabel(
  endReason: EndReason | null,
  roundRecords: RoundRecord[],
): string {
  if (endReason === 'CLEARED') return 'CLEARED 5/5';
  const stopIdx = roundRecords.findIndex(
    (r) => r.status === 'failed' || r.status === 'self_trapped',
  );
  const roundNum = stopIdx >= 0 ? stopIdx + 1 : TOTAL_ROUNDS;
  if (endReason === 'SELF_TRAPPED') return `TRAPPED @ R${roundNum}`;
  return `ENDED @ R${roundNum}`;
}

/**
 * Formats a WhatsApp-optimized share message:
 * - Bold title + zero-padded edition (#001 or PRACTICE)
 * - Date · Domain · Run status
 * - 5 colored square round strip
 * - Compact <= 22 char monospace stat block (never wraps on 360px mobile bubbles)
 */
export function buildWhatsAppShareText(params: {
  puzzle: PuzzleSpec;
  roundRecords: RoundRecord[];
  strikesUsed: number;
  endReason: EndReason | null;
  stats?: LifetimeStats;
}): string {
  const { puzzle, roundRecords, strikesUsed, endReason, stats } = params;
  const tag =
    puzzle.mode === 'daily'
      ? formatEditionTag(puzzle.editionNumber)
      : 'PRACTICE';

  const statusLabel = endReasonToStatusLabel(endReason, roundRecords);
  const totalScore = computeTotalScore(roundRecords, strikesUsed);
  const cleanCount = countCleanRounds(roundRecords);
  const finalePool = puzzle.rounds[TOTAL_ROUNDS - 1]?.poolSize ?? 0;

  const squares: string[] = [];
  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    const rec = roundRecords[i];
    squares.push(statusToShareSquare(rec ? rec.status : 'unreached'));
  }

  const statLines: string[] = [
    `SCORE       ${totalScore}/${MAX_SCORE}`,
    `CLEAN       ${cleanCount}/${TOTAL_ROUNDS}`,
    `STRIKES     ${strikesUsed}/${MAX_MISTAKES}`,
    `FINAL POOL  ${finalePool} LEFT`,
  ];

  if (puzzle.mode === 'daily' && stats && stats.currentStreak > 0) {
    statLines.push(`STREAK      ${stats.currentStreak}`);
  }

  return [
    `*CONSTRAINT SQUEEZE* ${tag}`,
    `${puzzle.dateKey} \u00B7 ${puzzle.domainTitle} \u00B7 ${statusLabel}`,
    '',
    squares.join(' '),
    '',
    '```',
    ...statLines,
    '```',
  ].join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
