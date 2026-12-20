import type { RoundRecord } from '../types/game';

interface RoundHistoryStripProps {
  roundRecords: RoundRecord[];
}

export function RoundHistoryStrip({ roundRecords }: RoundHistoryStripProps) {
  const locked = roundRecords.filter((r) => r.clearedItemName !== null);
  if (locked.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      <span className="text-[10px] tracking-wider text-[var(--text-muted)] mr-0.5">
        LOCKED:
      </span>
      {locked.map((rec) => (
        <span
          key={rec.roundIndex}
          className="px-2 py-0.5 text-[11px] border border-[var(--border-pixel)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] max-w-full truncate"
        >
          <span className="text-[var(--cat-accent)] mr-1">
            R{rec.roundIndex + 1}
          </span>
          {rec.clearedItemName}
        </span>
      ))}
    </div>
  );
}
