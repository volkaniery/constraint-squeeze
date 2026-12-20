import { formatEditionTag } from '../engine/dailyGenerator';
import type { DomainId } from '../types/game';
import { DomainPixelIcon, FunnelMarkIcon } from './PixelIcons';

interface EntryScreenProps {
  editionNumber: number;
  dateKey: string;
  domain: DomainId;
  domainTitle: string;
  onPlay: () => void;
}

export function EntryScreen({
  editionNumber,
  dateKey,
  domain,
  domainTitle,
  onPlay,
}: EntryScreenProps) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center py-10">
      <div className="pixel-panel w-full max-w-[420px] px-6 py-9 flex flex-col items-center text-center gap-6">
        <div className="w-14 h-14 border-2 border-[var(--cat-accent)] bg-[var(--cat-accent-tint)] flex items-center justify-center text-[var(--cat-accent)]">
          <FunnelMarkIcon className="w-8 h-8" />
        </div>

        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-xs tracking-widest text-[var(--text-secondary)] tabular-nums">
            <span>{formatEditionTag(editionNumber)}</span>
            <span>·</span>
            <span>{dateKey}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl tracking-wider text-[var(--text-primary)] leading-tight break-words">
            CONSTRAINT SQUEEZE
          </h1>

          <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs tracking-widest text-[var(--cat-accent)]">
            <DomainPixelIcon domain={domain} className="w-3.5 h-3.5" />
            <span>{domainTitle}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onPlay}
          className="pixel-btn pixel-btn-primary w-full max-w-[220px] py-3 text-base tracking-widest"
        >
          PLAY
        </button>
      </div>
    </main>
  );
}
