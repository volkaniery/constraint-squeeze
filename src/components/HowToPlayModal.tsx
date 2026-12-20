import { useEffect } from 'react';
import { CloseIcon } from './PixelIcons';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ open, onClose }: HowToPlayModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/75"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-play-title"
    >
      <div
        className="pixel-panel-solid w-full max-w-[440px] max-h-[90dvh] overflow-y-auto p-5 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-[var(--border-pixel)]">
          <h2
            id="how-to-play-title"
            className="text-base tracking-wider text-[var(--cat-accent)]"
          >
            HOW TO PLAY
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="pixel-btn w-8 h-8 p-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <ol className="m-0 pl-0 list-none flex flex-col gap-3 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <li className="flex gap-2.5">
            <span className="shrink-0 w-6 h-6 border border-[var(--cat-accent)] bg-[var(--cat-accent-tint)] text-[var(--cat-accent)] flex items-center justify-center text-xs tabular-nums">
              1
            </span>
            <span>
              Survive <strong className="text-[var(--text-primary)]">5 rounds</strong> on one daily domain. Each round stacks a stricter rule onto all previous rules until only 2 to 5 valid answers survive.
            </span>
          </li>
          <li className="flex gap-2.5">
            <span className="shrink-0 w-6 h-6 border border-[var(--cat-accent)] bg-[var(--cat-accent-tint)] text-[var(--cat-accent)] flex items-center justify-center text-xs tabular-nums">
              2
            </span>
            <span>
              <strong className="text-[var(--text-primary)]">No reuse:</strong> once an answer clears a round, it is locked out for the rest of the run. Burn all Round 5 survivors early and you become <strong className="text-[var(--state-wrong)]">SELF-TRAPPED</strong>.
            </span>
          </li>
          <li className="flex gap-2.5">
            <span className="shrink-0 w-6 h-6 border border-[var(--cat-accent)] bg-[var(--cat-accent-tint)] text-[var(--cat-accent)] flex items-center justify-center text-xs tabular-nums">
              3
            </span>
            <span>
              Search the full domain list, select a match, and press <strong className="text-[var(--text-primary)]">CONFIRM</strong> before the color-shifting timer bar empties. Staged picks auto-lock on timeout.
            </span>
          </li>
          <li className="flex gap-2.5">
            <span className="shrink-0 w-6 h-6 border border-[var(--cat-accent)] bg-[var(--cat-accent-tint)] text-[var(--cat-accent)] flex items-center justify-center text-xs tabular-nums">
              4
            </span>
            <span>
              Earn <strong className="text-[var(--text-primary)]">100 / 150 / 200 / 250 / 300 PTS</strong> per round. You get <strong className="text-[var(--text-primary)]">2 strikes</strong>; a 3rd mistake ends the run and keeps your earned points.
            </span>
          </li>
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="pixel-btn pixel-btn-primary w-full py-2.5 text-sm tracking-widest mt-1"
        >
          GOT IT
        </button>
      </div>
    </div>
  );
}
