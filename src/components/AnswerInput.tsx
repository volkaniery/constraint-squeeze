import { useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { DOMAIN_META } from '../data';
import { searchDomainItems } from '../engine/fuzzySearch';
import type { DomainId, DomainItem } from '../types/game';
import { CheckIcon, CloseIcon } from './PixelIcons';

interface AnswerInputProps {
  domain: DomainId;
  roundKey: string;
  usedItemIds: Record<string, number>;
  failedItemIds: Record<string, number>;
  disabled: boolean;
  onConfirm: (item: DomainItem) => void;
  onStagedChange: (item: DomainItem | null) => void;
}

export function AnswerInput({
  domain,
  roundKey,
  usedItemIds,
  failedItemIds,
  disabled,
  onConfirm,
  onStagedChange,
}: AnswerInputProps) {
  const meta = DOMAIN_META[domain];
  const [query, setQuery] = useState('');
  const [stagedItem, setStagedItem] = useState<DomainItem | null>(null);
  const [highlightIdx, setHighlightIdx] = useState<number>(-1);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [invalidFlash, setInvalidFlash] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  // Reset on new round or domain change
  useEffect(() => {
    setQuery('');
    setStagedItem(null);
    setHighlightIdx(-1);
    setDropdownOpen(false);
    setInvalidFlash(false);
    onStagedChange(null);
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(id);
  }, [roundKey, domain, onStagedChange]);

  const matches = useMemo(
    () => searchDomainItems(meta.dataset, query, usedItemIds, failedItemIds, 7),
    [meta.dataset, query, usedItemIds, failedItemIds],
  );

  // Keep parent informed of staged candidate for timeout auto-lock
  useEffect(() => {
    onStagedChange(stagedItem);
  }, [stagedItem, onStagedChange]);

  const stageMatch = (item: DomainItem) => {
    soundEngine.playSelect();
    setStagedItem(item);
    setQuery(item.name);
    setDropdownOpen(false);
    setHighlightIdx(-1);
    setInvalidFlash(false);
  };

  const clearStaged = () => {
    setStagedItem(null);
    setQuery('');
    setHighlightIdx(-1);
    setDropdownOpen(false);
    inputRef.current?.focus();
  };

  const handleConfirm = () => {
    if (disabled) return;
    if (stagedItem) {
      if (
        usedItemIds[stagedItem.id] !== undefined ||
        failedItemIds[stagedItem.id] !== undefined
      ) {
        setInvalidFlash(true);
        soundEngine.playTick();
        return;
      }
      onConfirm(stagedItem);
      setQuery('');
      setStagedItem(null);
      setDropdownOpen(false);
      setHighlightIdx(-1);
      return;
    }

    // If user typed an exact available match without clicking, stage it first (Select -> Confirm)
    const exactAvailable = matches.find(
      (m) =>
        m.score >= 1000 && m.usedInRound === null && m.failedInRound === null,
    );
    if (exactAvailable) {
      stageMatch(exactAvailable.item);
      return;
    }

    setInvalidFlash(true);
    soundEngine.playTick();
  };

  const handleInputChange = (nextVal: string) => {
    setQuery(nextVal);
    setInvalidFlash(false);
    setDropdownOpen(nextVal.trim().length > 0);
    setHighlightIdx(-1);
    if (stagedItem && nextVal !== stagedItem.name) {
      setStagedItem(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (e.key === 'ArrowDown') {
      if (matches.length === 0) return;
      e.preventDefault();
      setDropdownOpen(true);
      let next = highlightIdx;
      for (let step = 0; step < matches.length; step++) {
        next = (next + 1) % matches.length;
        const m = matches[next];
        if (m.usedInRound === null && m.failedInRound === null) {
          setHighlightIdx(next);
          setStagedItem(m.item);
          soundEngine.playTick();
          break;
        }
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      if (matches.length === 0) return;
      e.preventDefault();
      setDropdownOpen(true);
      let prev = highlightIdx <= 0 ? matches.length : highlightIdx;
      for (let step = 0; step < matches.length; step++) {
        prev = (prev - 1 + matches.length) % matches.length;
        const m = matches[prev];
        if (m.usedInRound === null && m.failedInRound === null) {
          setHighlightIdx(prev);
          setStagedItem(m.item);
          soundEngine.playTick();
          break;
        }
      }
      return;
    }

    if (e.key === 'Escape') {
      setDropdownOpen(false);
      return;
    }

    if (e.key === 'Tab' && query.trim().length > 0 && matches.length > 0) {
      const firstEligible = matches.find(
        (m) => m.usedInRound === null && m.failedInRound === null,
      );
      if (firstEligible) {
        e.preventDefault();
        stageMatch(firstEligible.item);
        return;
      }
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      // If a candidate is staged, confirm it immediately
      if (stagedItem) {
        handleConfirm();
        return;
      }
      // Otherwise stage the top eligible match (Select -> Confirm)
      const firstEligible = matches.find(
        (m) => m.usedInRound === null && m.failedInRound === null,
      );
      if (firstEligible) {
        stageMatch(firstEligible.item);
      } else {
        setInvalidFlash(true);
        soundEngine.playTick();
      }
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          disabled={disabled}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => {
            if (query.trim().length > 0 && !stagedItem) {
              setDropdownOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={meta.placeholder}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label={`Search ${meta.title}`}
          aria-expanded={dropdownOpen && matches.length > 0}
          aria-autocomplete="list"
          className={`w-full px-3 py-2.5 pr-9 text-sm bg-[var(--bg-panel-solid)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border-2 rounded-[2px] outline-none ${
            invalidFlash
              ? 'border-[var(--state-wrong)]'
              : stagedItem
                ? 'border-[var(--cat-accent)]'
                : 'border-[var(--border-strong)] focus:border-[var(--cat-accent)]'
          }`}
        />

        {query.length > 0 && !disabled && (
          <button
            type="button"
            onClick={clearStaged}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer bg-transparent border-0"
          >
            <CloseIcon className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Unfiltered Fuzzy Autocomplete Dropdown */}
        {dropdownOpen && query.trim().length > 0 && (
          <div
            role="listbox"
            className="absolute left-0 right-0 top-full mt-1 z-30 border-2 border-[var(--border-strong)] bg-[var(--bg-panel-solid)] shadow-[0_6px_0_rgba(0,0,0,0.65)] max-h-[248px] overflow-y-auto divide-y divide-[var(--border-pixel)]"
          >
            {matches.length === 0 ? (
              <div className="px-3 py-2.5 text-xs text-[var(--text-muted)]">
                NO MATCH IN {meta.title}
              </div>
            ) : (
              matches.map((m, idx) => {
                const isLocked =
                  m.usedInRound !== null || m.failedInRound !== null;
                const isHighlighted =
                  idx === highlightIdx || stagedItem?.id === m.item.id;

                return (
                  <button
                    key={m.item.id}
                    type="button"
                    role="option"
                    aria-selected={isHighlighted}
                    disabled={isLocked}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (!isLocked) stageMatch(m.item);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 border-0 ${
                      isLocked
                        ? 'opacity-45 cursor-not-allowed bg-[var(--bg-panel-solid)] text-[var(--text-muted)]'
                        : isHighlighted
                          ? 'bg-[var(--cat-accent-tint)] text-[var(--cat-accent)] cursor-pointer'
                          : 'bg-[var(--bg-panel-solid)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer'
                    }`}
                  >
                    <span className="truncate flex items-center gap-2">
                      <span>{m.item.name}</span>
                      {m.matchedAlias && (
                        <span className="text-[11px] text-[var(--text-muted)]">
                          ({m.matchedAlias})
                        </span>
                      )}
                    </span>

                    {m.usedInRound !== null && (
                      <span className="shrink-0 px-1.5 py-0.5 text-[10px] border border-[var(--border-pixel)] text-[var(--text-muted)]">
                        USED IN R{m.usedInRound}
                      </span>
                    )}
                    {m.usedInRound === null && m.failedInRound !== null && (
                      <span className="shrink-0 px-1.5 py-0.5 text-[10px] border border-[var(--state-wrong)]/60 text-[var(--state-wrong)]">
                        FAILED R{m.failedInRound}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Staged Selection + CONFIRM CTA */}
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0 px-2.5 py-2 border-2 border-[var(--border-pixel)] bg-[var(--bg-panel-solid)] text-xs flex items-center justify-between gap-2">
          {stagedItem ? (
            <>
              <span className="truncate text-[var(--cat-accent)] flex items-center gap-1.5">
                <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{stagedItem.name.toUpperCase()}</span>
              </span>
              <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                STAGED
              </span>
            </>
          ) : (
            <span className="text-[var(--text-muted)] truncate">
              SELECT AN ENTRY TO STAGE
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={disabled || !stagedItem}
          className="pixel-btn pixel-btn-primary px-5 py-2 text-xs sm:text-sm tracking-widest shrink-0"
        >
          CONFIRM
        </button>
      </div>
    </div>
  );
}
