import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  trackRunCompleted,
  trackRunStarted,
} from '../engine/analytics';
import {
  MAX_MISTAKES,
  ROUND_DURATION_MS,
  ROUND_POINTS,
  TOTAL_ROUNDS,
} from '../engine/constants';
import {
  detectSelfTrap,
  evaluateGuessAgainstStack,
} from '../engine/constraints';
import {
  generateDailyPuzzle,
  getLocalDateKey,
  hydratePuzzleFromConstraintIds,
} from '../engine/dailyGenerator';
import { loadDailyPuzzleForDate } from '../engine/dailyLoader';
import { computeTotalScore, countCleanRounds } from '../engine/scoring';
import {
  clearPersistedDailyRun,
  loadLifetimeStats,
  loadMutedPreference,
  loadPersistedDailyRun,
  pruneOldDailyRuns,
  recordDailyCompletion,
  saveMutedPreference,
  savePersistedDailyRun,
} from '../engine/storage';
import { applyDomainTheme, type SceneThemeId } from '../styles/domainThemes';
import type {
  AttemptDiagnostic,
  BurnedSurvivorRef,
  DomainItem,
  EndReason,
  GamePhase,
  JuiceEvent,
  LifetimeStats,
  PersistedDailyRun,
  PuzzleSpec,
  RoundRecord,
} from '../types/game';

function createInitialRoundRecords(puzzle: PuzzleSpec): RoundRecord[] {
  return puzzle.rounds.map((r) => ({
    roundIndex: r.roundIndex,
    constraintId: r.constraintId,
    label: r.label,
    poolSize: r.poolSize,
    status: 'unreached',
    clearedItemId: null,
    clearedItemName: null,
    pointsAwarded: 0,
    attempts: [],
  }));
}

export function useGameState(timerPausedExternally = false) {
  const pinnedDateKey = useMemo(() => {
    const today = getLocalDateKey();
    pruneOldDailyRuns(today);
    return today;
  }, []);

  const initialBootstrap = useMemo(() => {
    const persisted = loadPersistedDailyRun(pinnedDateKey);
    if (persisted) {
      const hydrated = hydratePuzzleFromConstraintIds({
        mode: 'daily',
        dateKey: persisted.runDateKey,
        editionNumber: persisted.editionNumber,
        domain: persisted.domain,
        constraintIds: persisted.constraintIds,
        seedKey: `constraint-squeeze-persisted:${persisted.runDateKey}`,
      });
      if (hydrated) {
        return { puzzle: hydrated, persisted };
      }
    }
    return { puzzle: generateDailyPuzzle(pinnedDateKey), persisted: null };
  }, [pinnedDateKey]);

  const [puzzle, setPuzzle] = useState<PuzzleSpec>(initialBootstrap.puzzle);
  const [phase, setPhase] = useState<GamePhase>(
    () => initialBootstrap.persisted?.phase ?? 'entry',
  );
  const [currentRoundIndex, setCurrentRoundIndex] = useState<number>(
    () => initialBootstrap.persisted?.currentRoundIndex ?? 0,
  );
  const [roundDeadlineMs, setRoundDeadlineMs] = useState<number | null>(
    () => initialBootstrap.persisted?.roundDeadlineMs ?? null,
  );
  const [remainingMs, setRemainingMs] = useState<number>(() => {
    if (
      initialBootstrap.persisted?.phase === 'playing' &&
      initialBootstrap.persisted.roundDeadlineMs
    ) {
      return Math.max(0, initialBootstrap.persisted.roundDeadlineMs - Date.now());
    }
    return ROUND_DURATION_MS;
  });

  const [strikesUsed, setStrikesUsed] = useState<number>(
    () => initialBootstrap.persisted?.strikesUsed ?? 0,
  );
  const [usedItemIds, setUsedItemIds] = useState<Record<string, number>>(
    () => initialBootstrap.persisted?.usedItemIds ?? {},
  );
  const [failedItemIds, setFailedItemIds] = useState<Record<string, number>>(
    () => initialBootstrap.persisted?.failedItemIds ?? {},
  );
  const [roundRecords, setRoundRecords] = useState<RoundRecord[]>(
    () =>
      initialBootstrap.persisted?.roundRecords ??
      createInitialRoundRecords(initialBootstrap.puzzle),
  );
  const [lastDiagnostic, setLastDiagnostic] = useState<AttemptDiagnostic | null>(
    () => initialBootstrap.persisted?.lastDiagnostic ?? null,
  );
  const [endReason, setEndReason] = useState<EndReason | null>(
    () => initialBootstrap.persisted?.endReason ?? null,
  );
  const [selfTrappedBy, setSelfTrappedBy] = useState<BurnedSurvivorRef[]>(
    () => initialBootstrap.persisted?.selfTrappedBy ?? [],
  );

  const [lifetimeStats, setLifetimeStats] = useState<LifetimeStats>(() =>
    loadLifetimeStats(),
  );
  const [muted, setMuted] = useState<boolean>(() => {
    const m = loadMutedPreference();
    soundEngine.setMuted(m);
    return m;
  });

  const [juiceEvent, setJuiceEvent] = useState<JuiceEvent | null>(null);
  const [cardAnim, setCardAnim] = useState<'none' | 'shake' | 'pop'>('none');

  const stagedItemRef = useRef<DomainItem | null>(null);
  const lastWarnSecRef = useRef<number | null>(null);
  const juiceIdRef = useRef<number>(1);
  const timeoutHandledForDeadlineRef = useRef<number | null>(null);
  const endTransitionTimerRef = useRef<number | null>(null);

  const setStagedItem = useCallback((item: DomainItem | null) => {
    stagedItemRef.current = item;
  }, []);

  // Load scheduled static /daily/YYYY-MM.json while still on Entry screen
  useEffect(() => {
    if (puzzle.mode !== 'daily' || phase !== 'entry') return;
    let cancelled = false;
    void loadDailyPuzzleForDate(pinnedDateKey).then((loaded) => {
      if (!cancelled && loaded.seedKey !== puzzle.seedKey) {
        setPuzzle(loaded);
        setRoundRecords(createInitialRoundRecords(loaded));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pinnedDateKey, phase, puzzle.mode, puzzle.seedKey]);

  // Apply dynamic pixel theme palette
  const activeThemeId: SceneThemeId =
    phase === 'playing' || phase === 'round_clear' || phase === 'ending'
      ? puzzle.domain
      : 'default';

  useEffect(() => {
    applyDomainTheme(activeThemeId);
  }, [activeThemeId]);

  // Helper to persist daily run synchronously
  const persistDaily = useCallback(
    (snapshot: Omit<PersistedDailyRun, 'version'>) => {
      if (puzzle.mode !== 'daily') return;
      savePersistedDailyRun({ version: 1, ...snapshot });
    },
    [puzzle.mode],
  );

  const triggerJuice = useCallback(
    (kind: JuiceEvent['kind'], label: string) => {
      const id = juiceIdRef.current++;
      setJuiceEvent({ id, kind, label });
      if (kind === 'pass' || kind === 'finale') {
        setCardAnim('pop');
      } else {
        setCardAnim('shake');
      }
      window.setTimeout(() => {
        setCardAnim('none');
      }, 360);
    },
    [],
  );

  const finalizeRun = useCallback(
    (params: {
      reason: EndReason;
      nextRecords: RoundRecord[];
      nextStrikes: number;
      nextUsed: Record<string, number>;
      nextFailed: Record<string, number>;
      nextDiagnostic: AttemptDiagnostic | null;
      trappedBy: BurnedSurvivorRef[];
      roundIndex: number;
      delayMs?: number;
    }) => {
      const {
        reason,
        nextRecords,
        nextStrikes,
        nextUsed,
        nextFailed,
        nextDiagnostic,
        trappedBy,
        roundIndex,
        delayMs = 0,
      } = params;

      const finalScore = computeTotalScore(nextRecords, nextStrikes);
      const cleanCount = countCleanRounds(nextRecords);

      setEndReason(reason);
      setSelfTrappedBy(trappedBy);
      setRoundDeadlineMs(null);

      if (endTransitionTimerRef.current !== null) {
        window.clearTimeout(endTransitionTimerRef.current);
        endTransitionTimerRef.current = null;
      }

      if (delayMs > 0) {
        setPhase('ending');
        endTransitionTimerRef.current = window.setTimeout(() => {
          endTransitionTimerRef.current = null;
          setPhase('summary');
        }, delayMs);
      } else {
        setPhase('summary');
      }

      if (puzzle.mode === 'daily') {
        const updatedStats = recordDailyCompletion(
          puzzle.dateKey,
          reason === 'CLEARED',
          finalScore,
        );
        setLifetimeStats(updatedStats);
        savePersistedDailyRun({
          version: 1,
          runDateKey: puzzle.dateKey,
          editionNumber: puzzle.editionNumber,
          domain: puzzle.domain,
          constraintIds: puzzle.rounds.map((r) => r.constraintId),
          phase: 'summary',
          currentRoundIndex: roundIndex,
          roundDeadlineMs: null,
          strikesUsed: nextStrikes,
          usedItemIds: nextUsed,
          failedItemIds: nextFailed,
          roundRecords: nextRecords,
          lastDiagnostic: nextDiagnostic,
          endReason: reason,
          selfTrappedBy: trappedBy,
        });
      }

      trackRunCompleted({
        mode: puzzle.mode,
        domain: puzzle.domain,
        endReason: reason,
        score: finalScore,
        strikesUsed: nextStrikes,
        cleanRounds: cleanCount,
      });
    },
    [puzzle],
  );

  const startDailyPlay = useCallback(() => {
    soundEngine.unlockAndStart();
    soundEngine.playConfirm();
    const deadline = Date.now() + ROUND_DURATION_MS;
    const freshRecords = createInitialRoundRecords(puzzle);
    lastWarnSecRef.current = null;
    timeoutHandledForDeadlineRef.current = null;

    setRoundRecords(freshRecords);
    setCurrentRoundIndex(0);
    setStrikesUsed(0);
    setUsedItemIds({});
    setFailedItemIds({});
    setLastDiagnostic(null);
    setEndReason(null);
    setSelfTrappedBy([]);
    setRoundDeadlineMs(deadline);
    setRemainingMs(ROUND_DURATION_MS);
    setPhase('playing');

    persistDaily({
      runDateKey: puzzle.dateKey,
      editionNumber: puzzle.editionNumber,
      domain: puzzle.domain,
      constraintIds: puzzle.rounds.map((r) => r.constraintId),
      phase: 'playing',
      currentRoundIndex: 0,
      roundDeadlineMs: deadline,
      strikesUsed: 0,
      usedItemIds: {},
      failedItemIds: {},
      roundRecords: freshRecords,
      lastDiagnostic: null,
      endReason: null,
      selfTrappedBy: [],
    });

    trackRunStarted({
      mode: puzzle.mode,
      domain: puzzle.domain,
      editionNumber: puzzle.editionNumber,
    });
  }, [persistDaily, puzzle]);

  const submitGuess = useCallback(
    (item: DomainItem) => {
      if (phase !== 'playing') return;
      if (
        usedItemIds[item.id] !== undefined ||
        failedItemIds[item.id] !== undefined
      ) {
        return;
      }

      const constraintIds = puzzle.rounds.map((r) => r.constraintId);
      const evaluation = evaluateGuessAgainstStack(
        item,
        constraintIds,
        currentRoundIndex,
      );

      const diagnostic: AttemptDiagnostic = {
        itemId: item.id,
        itemName: item.name,
        passed: evaluation.passed,
        checks: evaluation.checks,
      };

      const nextRecords = roundRecords.map((rec, idx) => {
        if (idx !== currentRoundIndex) return rec;
        const attempts = [...rec.attempts, diagnostic];
        if (evaluation.passed) {
          const hadStrikeThisRound = rec.attempts.some((a) => !a.passed);
          return {
            ...rec,
            status: hadStrikeThisRound
              ? ('cleared_strike' as const)
              : ('cleared_clean' as const),
            clearedItemId: item.id,
            clearedItemName: item.name,
            pointsAwarded: ROUND_POINTS[idx],
            attempts,
          };
        }
        return { ...rec, attempts };
      });

      setLastDiagnostic(diagnostic);
      setRoundRecords(nextRecords);
      stagedItemRef.current = null;

      if (evaluation.passed) {
        const isFinale = currentRoundIndex === TOTAL_ROUNDS - 1;
        soundEngine.playConfirm();
        soundEngine.playRoundClear(isFinale);

        const nextUsed = {
          ...usedItemIds,
          [item.id]: currentRoundIndex + 1,
        };
        setUsedItemIds(nextUsed);
        setRoundDeadlineMs(null);
        setPhase('round_clear');
        triggerJuice(
          isFinale ? 'finale' : 'pass',
          `+${ROUND_POINTS[currentRoundIndex]} PTS`,
        );

        persistDaily({
          runDateKey: puzzle.dateKey,
          editionNumber: puzzle.editionNumber,
          domain: puzzle.domain,
          constraintIds,
          phase: 'round_clear',
          currentRoundIndex,
          roundDeadlineMs: null,
          strikesUsed,
          usedItemIds: nextUsed,
          failedItemIds,
          roundRecords: nextRecords,
          lastDiagnostic: diagnostic,
          endReason: isFinale ? 'CLEARED' : null,
          selfTrappedBy: [],
        });

        if (isFinale && puzzle.mode === 'daily') {
          const finalScore = computeTotalScore(nextRecords, strikesUsed);
          setLifetimeStats(
            recordDailyCompletion(puzzle.dateKey, true, finalScore),
          );
        }
        return;
      }

      // Invalid guess -> consume 1 strike
      const nextStrikes = strikesUsed + 1;
      const nextFailed = {
        ...failedItemIds,
        [item.id]: currentRoundIndex + 1,
      };
      setStrikesUsed(nextStrikes);
      setFailedItemIds(nextFailed);

      if (nextStrikes >= MAX_MISTAKES) {
        soundEngine.playGameOver();
        triggerJuice('gameover', 'OUT OF STRIKES');
        const finalRecords = nextRecords.map((rec, idx) =>
          idx === currentRoundIndex ? { ...rec, status: 'failed' as const } : rec,
        );
        setRoundRecords(finalRecords);
        finalizeRun({
          reason: 'OUT_OF_STRIKES',
          nextRecords: finalRecords,
          nextStrikes,
          nextUsed: usedItemIds,
          nextFailed,
          nextDiagnostic: diagnostic,
          trappedBy: [],
          roundIndex: currentRoundIndex,
          delayMs: 1150,
        });
        return;
      }

      // Strike survived -> reset 45s timer for retry
      soundEngine.playStrike();
      triggerJuice('strike', 'STRIKE');
      const nextDeadline = Date.now() + ROUND_DURATION_MS;
      lastWarnSecRef.current = null;
      timeoutHandledForDeadlineRef.current = null;
      setRoundDeadlineMs(nextDeadline);
      setRemainingMs(ROUND_DURATION_MS);

      persistDaily({
        runDateKey: puzzle.dateKey,
        editionNumber: puzzle.editionNumber,
        domain: puzzle.domain,
        constraintIds,
        phase: 'playing',
        currentRoundIndex,
        roundDeadlineMs: nextDeadline,
        strikesUsed: nextStrikes,
        usedItemIds,
        failedItemIds: nextFailed,
        roundRecords: nextRecords,
        lastDiagnostic: diagnostic,
        endReason: null,
        selfTrappedBy: [],
      });
    },
    [
      currentRoundIndex,
      failedItemIds,
      finalizeRun,
      persistDaily,
      phase,
      puzzle,
      roundRecords,
      strikesUsed,
      triggerJuice,
      usedItemIds,
    ],
  );

  const handleTimeout = useCallback(() => {
    if (phase !== 'playing') return;

    // Auto-lock staged candidate if one is selected and eligible
    const staged = stagedItemRef.current;
    if (
      staged &&
      usedItemIds[staged.id] === undefined &&
      failedItemIds[staged.id] === undefined
    ) {
      submitGuess(staged);
      return;
    }

    const constraintIds = puzzle.rounds.map((r) => r.constraintId);
    const timeoutDiag: AttemptDiagnostic = {
      itemId: null,
      itemName: 'TIME UP',
      passed: false,
      isTimeout: true,
      checks: [],
    };

    const nextStrikes = strikesUsed + 1;
    const nextRecords = roundRecords.map((rec, idx) =>
      idx === currentRoundIndex
        ? { ...rec, attempts: [...rec.attempts, timeoutDiag] }
        : rec,
    );

    setLastDiagnostic(timeoutDiag);
    setStrikesUsed(nextStrikes);

    if (nextStrikes >= MAX_MISTAKES) {
      soundEngine.playGameOver();
      triggerJuice('gameover', 'TIME UP');
      const finalRecords = nextRecords.map((rec, idx) =>
        idx === currentRoundIndex ? { ...rec, status: 'failed' as const } : rec,
      );
      setRoundRecords(finalRecords);
      finalizeRun({
        reason: 'OUT_OF_STRIKES',
        nextRecords: finalRecords,
        nextStrikes,
        nextUsed: usedItemIds,
        nextFailed: failedItemIds,
        nextDiagnostic: timeoutDiag,
        trappedBy: [],
        roundIndex: currentRoundIndex,
        delayMs: 1150,
      });
      return;
    }

    soundEngine.playStrike();
    triggerJuice('timeout', 'TIME UP');
    const nextDeadline = Date.now() + ROUND_DURATION_MS;
    lastWarnSecRef.current = null;
    timeoutHandledForDeadlineRef.current = null;
    setRoundRecords(nextRecords);
    setRoundDeadlineMs(nextDeadline);
    setRemainingMs(ROUND_DURATION_MS);

    persistDaily({
      runDateKey: puzzle.dateKey,
      editionNumber: puzzle.editionNumber,
      domain: puzzle.domain,
      constraintIds,
      phase: 'playing',
      currentRoundIndex,
      roundDeadlineMs: nextDeadline,
      strikesUsed: nextStrikes,
      usedItemIds,
      failedItemIds,
      roundRecords: nextRecords,
      lastDiagnostic: timeoutDiag,
      endReason: null,
      selfTrappedBy: [],
    });
  }, [
    currentRoundIndex,
    failedItemIds,
    finalizeRun,
    persistDaily,
    phase,
    puzzle,
    roundRecords,
    strikesUsed,
    submitGuess,
    triggerJuice,
    usedItemIds,
  ]);

  const advanceToNextRound = useCallback(() => {
    if (phase !== 'round_clear') return;

    if (currentRoundIndex >= TOTAL_ROUNDS - 1) {
      finalizeRun({
        reason: 'CLEARED',
        nextRecords: roundRecords,
        nextStrikes: strikesUsed,
        nextUsed: usedItemIds,
        nextFailed: failedItemIds,
        nextDiagnostic: lastDiagnostic,
        trappedBy: [],
        roundIndex: currentRoundIndex,
      });
      return;
    }

    const nextIdx = currentRoundIndex + 1;
    const constraintIds = puzzle.rounds.map((r) => r.constraintId);

    // Self-Trapped check on entering next round
    const trap = detectSelfTrap(puzzle.domain, constraintIds, nextIdx, usedItemIds);
    if (trap.trapped) {
      soundEngine.playGameOver();
      triggerJuice('gameover', 'SELF-TRAPPED');
      const trappedRecords = roundRecords.map((rec, idx) =>
        idx === nextIdx ? { ...rec, status: 'self_trapped' as const } : rec,
      );
      setCurrentRoundIndex(nextIdx);
      setRoundRecords(trappedRecords);
      setLastDiagnostic(null);
      finalizeRun({
        reason: 'SELF_TRAPPED',
        nextRecords: trappedRecords,
        nextStrikes: strikesUsed,
        nextUsed: usedItemIds,
        nextFailed: failedItemIds,
        nextDiagnostic: null,
        trappedBy: trap.burnedBy,
        roundIndex: nextIdx,
        delayMs: 1150,
      });
      return;
    }

    soundEngine.playSelect();
    const nextDeadline = Date.now() + ROUND_DURATION_MS;
    lastWarnSecRef.current = null;
    timeoutHandledForDeadlineRef.current = null;

    setCurrentRoundIndex(nextIdx);
    setLastDiagnostic(null);
    setRoundDeadlineMs(nextDeadline);
    setRemainingMs(ROUND_DURATION_MS);
    setPhase('playing');

    persistDaily({
      runDateKey: puzzle.dateKey,
      editionNumber: puzzle.editionNumber,
      domain: puzzle.domain,
      constraintIds,
      phase: 'playing',
      currentRoundIndex: nextIdx,
      roundDeadlineMs: nextDeadline,
      strikesUsed,
      usedItemIds,
      failedItemIds,
      roundRecords,
      lastDiagnostic: null,
      endReason: null,
      selfTrappedBy: [],
    });
  }, [
    currentRoundIndex,
    failedItemIds,
    finalizeRun,
    lastDiagnostic,
    persistDaily,
    phase,
    puzzle,
    roundRecords,
    strikesUsed,
    triggerJuice,
    usedItemIds,
  ]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      saveMutedPreference(next);
      return next;
    });
  }, []);

  const resetDailyForDev = useCallback(() => {
    if (endTransitionTimerRef.current !== null) {
      window.clearTimeout(endTransitionTimerRef.current);
      endTransitionTimerRef.current = null;
    }
    clearPersistedDailyRun(pinnedDateKey);
    const freshDaily = generateDailyPuzzle(pinnedDateKey);
    lastWarnSecRef.current = null;
    timeoutHandledForDeadlineRef.current = null;
    stagedItemRef.current = null;

    setPuzzle(freshDaily);
    setRoundRecords(createInitialRoundRecords(freshDaily));
    setCurrentRoundIndex(0);
    setStrikesUsed(0);
    setUsedItemIds({});
    setFailedItemIds({});
    setLastDiagnostic(null);
    setEndReason(null);
    setSelfTrappedBy([]);
    setRoundDeadlineMs(null);
    setRemainingMs(ROUND_DURATION_MS);
    setPhase('entry');
  }, [pinnedDateKey]);

  // Persisted wall-clock timer loop via requestAnimationFrame
  useEffect(() => {
    if (phase !== 'playing' || roundDeadlineMs === null || timerPausedExternally) {
      return;
    }

    let rafId = 0;

    const tick = () => {
      const rem = Math.max(0, roundDeadlineMs - Date.now());
      setRemainingMs(rem);

      const secLeft = Math.ceil(rem / 1000);
      if (secLeft >= 1 && secLeft <= 5 && lastWarnSecRef.current !== secLeft) {
        lastWarnSecRef.current = secLeft;
        soundEngine.playCountdownTick();
      }

      if (rem <= 0) {
        if (timeoutHandledForDeadlineRef.current !== roundDeadlineMs) {
          timeoutHandledForDeadlineRef.current = roundDeadlineMs;
          handleTimeout();
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, roundDeadlineMs, timerPausedExternally, handleTimeout]);

  // Global keyboard shortcuts: M = mute (outside inputs), Enter = advance on round_clear
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (!inInput && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        toggleMute();
        return;
      }

      if (phase === 'round_clear' && e.key === 'Enter' && !timerPausedExternally) {
        e.preventDefault();
        advanceToNextRound();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceToNextRound, phase, timerPausedExternally, toggleMute]);

  const currentScore = useMemo(
    () => computeTotalScore(roundRecords, strikesUsed),
    [roundRecords, strikesUsed],
  );

  return {
    puzzle,
    phase,
    activeThemeId,
    currentRoundIndex,
    remainingMs,
    strikesUsed,
    usedItemIds,
    failedItemIds,
    roundRecords,
    lastDiagnostic,
    endReason,
    selfTrappedBy,
    lifetimeStats,
    muted,
    juiceEvent,
    cardAnim,
    currentScore,
    startDailyPlay,
    submitGuess,
    advanceToNextRound,
    toggleMute,
    resetDailyForDev,
    setStagedItem,
  };
}
