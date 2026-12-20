import { useEffect, useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { trackScoreShared } from '../engine/analytics';
import { MAX_SCORE, TOTAL_ROUNDS } from '../engine/constants';
import { getValidPoolForRound } from '../engine/constraints';
import {
  formatCountdownHMS,
  getMsUntilLocalMidnight,
} from '../engine/dailyGenerator';
import { computeTotalScore, countCleanRounds } from '../engine/scoring';
import {
  buildWhatsAppShareText,
  copyTextToClipboard,
} from '../engine/shareFormatter';
import type {
  BurnedSurvivorRef,
  EndReason,
  LifetimeStats,
  PuzzleSpec,
  RoundRecord,
} from '../types/game';
import {
  CheckIcon,
  ChevronIcon,
  CrossIcon,
  DomainPixelIcon,
  ShareIcon,
} from './PixelIcons';

interface SummaryScreenProps {
  puzzle: PuzzleSpec;
  roundRecords: RoundRecord[];
  strikesUsed: number;
  usedItemIds: Record<string, number>;
  endReason: EndReason | null;
  selfTrappedBy: BurnedSurvivorRef[];
  lifetimeStats: LifetimeStats;
}

export function SummaryScreen({
  puzzle,
  roundRecords,
  strikesUsed,
  usedItemIds,
  endReason,
  selfTrappedBy,
  lifetimeStats,
}: SummaryScreenProps) {
  const [copied, setCopied] = useState(false);
  const [survivorsOpen, setSurvivorsOpen] = useState(false);
  const [countdownText, setCountdownText] = useState(() =>
    formatCountdownHMS(getMsUntilLocalMidnight()),
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdownText(formatCountdownHMS(getMsUntilLocalMidnight()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const totalScore = computeTotalScore(roundRecords, strikesUsed);
  const cleanRounds = countCleanRounds(roundRecords);
  const constraintIds = useMemo(
    () => puzzle.rounds.map((r) => r.constraintId),
    [puzzle.rounds],
  );

  const finaleSurvivors = useMemo(
    () =>
      getValidPoolForRound(puzzle.domain, constraintIds, TOTAL_ROUNDS - 1).sort(
        (a, b) => a.name.localeCompare(b.name),
      ),
    [puzzle.domain, constraintIds],
  );

  const handleShare = async () => {
    const text = buildWhatsAppShareText({
      puzzle,
      roundRecords,
      strikesUsed,
      endReason,
      stats: lifetimeStats,
    });
    const ok = await copyTextToClipboard(text);
    if (ok) {
      soundEngine.playCopy();
      setCopied(true);
      trackScoreShared({
        mode: puzzle.mode,
        domain: puzzle.domain,
        score: totalScore,
      });
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const winRate =
    lifetimeStats.gamesPlayed > 0
      ? Math.round((lifetimeStats.gamesWon / lifetimeStats.gamesPlayed) * 100)
      : 0;
  const avgScore =
    lifetimeStats.gamesPlayed > 0
      ? Math.round(lifetimeStats.totalScoreSum / lifetimeStats.gamesPlayed)
      : 0;

  let badgeText = 'CLEARED';
  let badgeCls =
    'border-[var(--state-correct)] bg-[var(--state-correct-tint)] text-[var(--state-correct)]';
  if (endReason === 'OUT_OF_STRIKES') {
    badgeText = 'OUT OF STRIKES';
    badgeCls =
      'border-[var(--state-wrong)] bg-[var(--state-wrong-tint)] text-[var(--state-wrong)]';
  } else if (endReason === 'SELF_TRAPPED') {
    badgeText = 'SELF-TRAPPED';
    badgeCls =
      'border-[var(--state-warn)] bg-[var(--state-warn-tint)] text-[var(--state-warn)]';
  }

  return (
    <main className="flex-1 flex flex-col gap-3.5 py-2 pb-8">
      {/* Main Outcome Card */}
      <section className="pixel-panel p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex flex-col gap-1.5">
            <span
              className={`self-start px-2 py-0.5 text-xs tracking-widest border-2 ${badgeCls}`}
            >
              {badgeText}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <DomainPixelIcon domain={puzzle.domain} className="w-3.5 h-3.5" />
              <span>{puzzle.domainTitle}</span>
              <span>·</span>
              <span className="tabular-nums">
                CLEAN {cleanRounds}/{TOTAL_ROUNDS}
              </span>
            </div>
          </div>

          <div className="text-right tabular-nums">
            <div className="text-2xl sm:text-3xl text-[var(--text-primary)] leading-none">
              {totalScore}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-1">
              OUT OF {MAX_SCORE}
            </div>
          </div>
        </div>

        {/* Self-Trapped Blame Callout */}
        {endReason === 'SELF_TRAPPED' && selfTrappedBy.length > 0 && (
          <div className="p-3 border-2 border-[var(--state-warn)] bg-[var(--state-warn-tint)] text-xs flex flex-col gap-1.5">
            <div className="text-[var(--state-warn)] tracking-wider">
              ZERO UNUSED SURVIVORS LEFT
            </div>
            <div className="text-[var(--text-primary)] leading-relaxed">
              Every remaining valid answer was already burned earlier:{' '}
              {selfTrappedBy
                .map((b) => `${b.itemName} (R${b.burnedInRound})`)
                .join(', ')}
              .
            </div>
          </div>
        )}

        {/* Primary Share CTA */}
        <button
          type="button"
          onClick={handleShare}
          className={`pixel-btn w-full py-2.5 text-sm tracking-widest ${
            copied ? 'pixel-btn-success' : 'pixel-btn-primary'
          }`}
        >
          {copied ? (
            <>
              <CheckIcon className="w-4 h-4" />
              COPIED
            </>
          ) : (
            <>
              <ShareIcon className="w-4 h-4" />
              SHARE
            </>
          )}
        </button>

        {/* Persistent Lifetime Stats Strip (Daily) */}
        <div className="grid grid-cols-5 gap-1.5 pt-2 border-t-2 border-[var(--border-pixel)] text-center tabular-nums">
          <div className="p-1.5 bg-[var(--bg-panel-solid)] border border-[var(--border-pixel)]">
            <div className="text-sm text-[var(--text-primary)]">
              {lifetimeStats.gamesPlayed}
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">PLAYED</div>
          </div>
          <div className="p-1.5 bg-[var(--bg-panel-solid)] border border-[var(--border-pixel)]">
            <div className="text-sm text-[var(--text-primary)]">{winRate}%</div>
            <div className="text-[10px] text-[var(--text-muted)]">WIN</div>
          </div>
          <div className="p-1.5 bg-[var(--bg-panel-solid)] border border-[var(--border-pixel)]">
            <div className="text-sm text-[var(--cat-accent)]">
              {lifetimeStats.currentStreak}
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">STREAK</div>
          </div>
          <div className="p-1.5 bg-[var(--bg-panel-solid)] border border-[var(--border-pixel)]">
            <div className="text-sm text-[var(--text-primary)]">
              {lifetimeStats.bestStreak}
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">BEST</div>
          </div>
          <div className="p-1.5 bg-[var(--bg-panel-solid)] border border-[var(--border-pixel)]">
            <div className="text-sm text-[var(--text-primary)]">{avgScore}</div>
            <div className="text-[10px] text-[var(--text-muted)]">AVG</div>
          </div>
        </div>

        {/* Next Daily Countdown */}
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)] pt-1">
          <span>NEXT DAILY PUZZLE</span>
          <span className="tabular-nums text-[var(--text-secondary)]">
            {countdownText}
          </span>
        </div>
      </section>

      {/* Stacked Prompts Breakdown */}
      <section className="pixel-panel p-4 flex flex-col gap-2.5">
        <div className="text-xs tracking-wider text-[var(--text-secondary)]">
          PROMPTS
        </div>

        <div className="flex flex-col gap-2">
          {puzzle.rounds.map((spec, idx) => {
            const rec = roundRecords[idx];
            const wrongAttempts =
              rec?.attempts.filter((a) => !a.passed) ?? [];

            let statusTag = 'UNREACHED';
            let statusCls = 'text-[var(--text-muted)]';
            if (rec?.status === 'cleared_clean') {
              statusTag = `+${rec.pointsAwarded}`;
              statusCls = 'text-[var(--state-correct)]';
            } else if (rec?.status === 'cleared_strike') {
              statusTag = `+${rec.pointsAwarded}`;
              statusCls = 'text-[var(--state-warn)]';
            } else if (rec?.status === 'failed') {
              statusTag = 'FAILED';
              statusCls = 'text-[var(--state-wrong)]';
            } else if (rec?.status === 'self_trapped') {
              statusTag = 'TRAPPED';
              statusCls = 'text-[var(--state-warn)]';
            }

            return (
              <div
                key={spec.constraintId}
                className="p-2.5 border border-[var(--border-pixel)] bg-[var(--bg-panel-solid)] flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-primary)] break-words">
                    {spec.label}
                  </span>
                  <span className={`shrink-0 tabular-nums ${statusCls}`}>
                    {statusTag}
                  </span>
                </div>

                {rec?.clearedItemName && (
                  <div className="flex items-center gap-1.5 text-xs text-[var(--state-correct)]">
                    <CheckIcon className="w-3 h-3 shrink-0" />
                    <span>{rec.clearedItemName}</span>
                  </div>
                )}

                {wrongAttempts.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--state-wrong)]">
                    {wrongAttempts.map((att, aIdx) => (
                      <span key={aIdx} className="inline-flex items-center gap-1">
                        <CrossIcon className="w-3 h-3 shrink-0" />
                        <span>{att.isTimeout ? 'TIME UP' : att.itemName}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Collapsible Round 5 Survivors Drawer */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setSurvivorsOpen((prev) => !prev)}
            aria-expanded={survivorsOpen}
            className="pixel-btn w-full px-3 py-2 text-xs justify-between tracking-wider"
          >
            <span>
              FINAL SURVIVORS ({finaleSurvivors.length})
            </span>
            <ChevronIcon className="w-4 h-4" rotated={survivorsOpen} />
          </button>

          {survivorsOpen && (
            <div className="mt-2 border-2 border-[var(--border-pixel)] bg-[var(--bg-panel-solid)] divide-y divide-[var(--border-pixel)]">
              {finaleSurvivors.map((item) => {
                const usedRound = usedItemIds[item.id];
                return (
                  <div
                    key={item.id}
                    className="px-3 py-2 text-xs flex items-center justify-between gap-2"
                  >
                    <span className="text-[var(--text-primary)]">
                      {item.name}
                    </span>
                    {usedRound !== undefined ? (
                      <span className="px-1.5 py-0.5 text-[10px] border border-[var(--cat-accent)] bg-[var(--cat-accent-tint)] text-[var(--cat-accent)]">
                        USED IN R{usedRound}
                      </span>
                    ) : (
                      <span className="text-[10px] text-[var(--state-correct)]">
                        SURVIVOR
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
