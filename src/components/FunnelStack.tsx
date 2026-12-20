import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import type { AttemptDiagnostic, FunnelRoundSpec } from '../types/game';
import { CheckIcon, CrossIcon } from './PixelIcons';

interface FunnelStackProps {
  rounds: FunnelRoundSpec[];
  currentRoundIndex: number;
  lastDiagnostic: AttemptDiagnostic | null;
  phase: 'playing' | 'round_clear';
}

export function FunnelStack({
  rounds,
  currentRoundIndex,
  lastDiagnostic,
  phase,
}: FunnelStackProps) {
  const activeRounds = rounds.slice(0, currentRoundIndex + 1);
  const currentPool = rounds[currentRoundIndex]?.poolSize ?? 0;
  const animatedPool = useAnimatedNumber(currentPool, 360);

  const checkByRound = new Map<number, boolean>();
  if (lastDiagnostic) {
    for (const c of lastDiagnostic.checks) {
      checkByRound.set(c.roundIndex, c.passed);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Live Pool Counter Bar */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="tracking-wider text-[var(--text-secondary)]">
          ACTIVE CONSTRAINTS
        </span>
        <span className="px-2 py-0.5 border border-[var(--cat-accent)] bg-[var(--cat-accent-tint)] text-[var(--cat-accent)] tabular-nums tracking-wider">
          {animatedPool} VALID
        </span>
      </div>

      {/* Visually Tightening Funnel List */}
      <div className="flex flex-col gap-1.5">
        {activeRounds.map((spec, idx) => {
          const isNewest = idx === currentRoundIndex;
          const checkResult = checkByRound.get(idx);
          const hasPass =
            (phase === 'round_clear' && lastDiagnostic?.passed) ||
            checkResult === true;
          const hasFail = checkResult === false;

          // Progressive visual squeeze (subtle tightening on each stacked round)
          const insetPx = idx * 6;

          let rowBorder = isNewest
            ? 'border-[var(--cat-accent)] bg-[var(--bg-elevated)]'
            : 'border-[var(--border-pixel)] bg-[var(--bg-panel-solid)]';
          if (hasPass) {
            rowBorder =
              'border-[var(--state-correct)] bg-[var(--state-correct-tint)]';
          } else if (hasFail) {
            rowBorder =
              'border-[var(--state-wrong)] bg-[var(--state-wrong-tint)]';
          }

          return (
            <div
              key={spec.constraintId}
              style={{
                marginLeft: `${insetPx}px`,
                marginRight: `${insetPx}px`,
              }}
              className={`px-2.5 py-2 border-2 rounded-[2px] flex items-center justify-between gap-2 transition-all duration-150 ${rowBorder} ${
                isNewest ? 'animate-funnel-enter' : ''
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`px-1.5 py-0.5 text-[10px] tabular-nums shrink-0 border ${
                    isNewest
                      ? 'border-[var(--cat-accent)] bg-[var(--cat-accent)] text-[var(--cat-accent-ink)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  R{idx + 1}
                </span>
                <span className="text-xs sm:text-sm text-[var(--text-primary)] leading-snug break-words">
                  {spec.label}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {hasPass && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] tracking-wider bg-[var(--state-correct)] text-[#07180D]">
                    <CheckIcon className="w-3 h-3" />
                    PASS
                  </span>
                )}
                {hasFail && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] tracking-wider bg-[var(--state-wrong)] text-[#1F0707]">
                    <CrossIcon className="w-3 h-3" />
                    FAIL
                  </span>
                )}
                {!hasPass && !hasFail && (
                  <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                    {spec.poolSize}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
