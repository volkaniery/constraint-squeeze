import { ROUND_DURATION_MS } from '../engine/constants';

interface TimerBarProps {
  remainingMs: number;
  paused: boolean;
}

export function TimerBar({ remainingMs, paused }: TimerBarProps) {
  const ratio = Math.max(0, Math.min(1, remainingMs / ROUND_DURATION_MS));
  const pct = ratio * 100;

  let fillColor = 'var(--state-correct)';
  if (ratio <= 0.25) {
    fillColor = 'var(--state-wrong)';
  } else if (ratio <= 0.5) {
    fillColor = 'var(--state-warn)';
  }

  return (
    <div
      className="w-full h-2.5 bg-[var(--bg-elevated)] border-2 border-[var(--border-pixel)] rounded-[2px] overflow-hidden"
      role="progressbar"
      aria-label="Round timer"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
    >
      <div
        className="h-full"
        style={{
          width: `${pct}%`,
          backgroundColor: fillColor,
          opacity: paused ? 0.5 : 1,
          transition: 'background-color 120ms steps(2)',
        }}
      />
    </div>
  );
}
