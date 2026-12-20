import { formatEditionTag } from '../engine/dailyGenerator';
import {
  FunnelMarkIcon,
  HelpIcon,
  SpeakerOffIcon,
  SpeakerOnIcon,
} from './PixelIcons';

interface HeaderProps {
  mode: 'daily' | 'practice';
  editionNumber: number;
  muted: boolean;
  onOpenHelp: () => void;
  onToggleMute: () => void;
}

export function Header({
  mode,
  editionNumber,
  muted,
  onOpenHelp,
  onToggleMute,
}: HeaderProps) {
  const tag = mode === 'daily' ? formatEditionTag(editionNumber) : 'PRACTICE';

  return (
    <header className="w-full flex items-center justify-between gap-2 pt-3 pb-2">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-[var(--cat-accent)] shrink-0">
          <FunnelMarkIcon className="w-5 h-5" />
        </span>
        <span className="text-sm sm:text-base tracking-wider text-[var(--text-primary)] truncate">
          CONSTRAINT SQUEEZE
        </span>
        <span className="px-1.5 py-0.5 text-[11px] tabular-nums border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--cat-accent)] shrink-0">
          {tag}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenHelp}
          aria-label="How to play"
          title="How to play"
          className="pixel-btn w-8 h-8 p-0 text-[var(--text-primary)]"
        >
          <HelpIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio (M)' : 'Mute audio (M)'}
          title={muted ? 'Unmute audio (M)' : 'Mute audio (M)'}
          className="pixel-btn w-8 h-8 p-0 text-[var(--text-primary)]"
        >
          {muted ? (
            <SpeakerOffIcon className="w-4 h-4 text-[var(--text-muted)]" />
          ) : (
            <SpeakerOnIcon className="w-4 h-4 text-[var(--cat-accent)]" />
          )}
        </button>
      </div>
    </header>
  );
}
