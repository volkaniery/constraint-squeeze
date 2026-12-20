import { TOTAL_ROUNDS } from '../engine/constants';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import type { GamePhase, RoundRecord } from '../types/game';

interface HudBarProps {
  roundRecords: RoundRecord[];
  currentRoundIndex: number;
  phase: GamePhase;
  score: number;
}

export function HudBar({
  roundRecords,
  currentRoundIndex,
  phase,
  score,
}: HudBarProps) {
  const animatedScore = useAnimatedNumber(score, 420);

  return (
    <div className="pixel-panel px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
      {/* Left: 5 Round Progress Squares */}
      <div className="flex items-center gap-1.5" aria-label="Round progress">
        {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => {
          const rec = roundRecords[idx];
          const isActive =
            (phase === 'playing' || phase === 'round_clear') &&
            idx === currentRoundIndex &&
            rec?.status === 'unreached';

          let cls = 'border-[var(--border-strong)] bg-transparent';
          if (rec?.status === 'cleared_clean') {
            cls = 'border-[var(--state-correct)] bg-[var(--state-correct)]';
          } else if (rec?.status === 'cleared_strike') {
            cls = 'border-[var(--state-warn)] bg-[var(--state-warn)]';
          } else if (rec?.status === 'failed' || rec?.status === 'self_trapped') {
            cls = 'border-[var(--state-wrong)] bg-[var(--state-wrong)]';
          } else if (isActive) {
            cls = 'border-[var(--cat-accent)] bg-[var(--cat-accent)]';
          }

          return (
            <span
              key={idx}
              title={`Round ${idx + 1}`}
              className={`inline-block w-3.5 h-3.5 border-2 rounded-[1px] ${cls}`}
            />
          );
        })}
      </div>

      {/* Right: Animated Score */}
      <div className="flex items-baseline gap-1 tabular-nums">
        <span className="text-sm sm:text-base text-[var(--text-primary)]">
          {animatedScore}
        </span>
        <span className="text-[11px] text-[var(--text-muted)]">PTS</span>
      </div>
    </div>
  );
}
