import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { useState } from 'react';
import { AnswerInput } from './components/AnswerInput';
import { EntryScreen } from './components/EntryScreen';
import { FunnelStack } from './components/FunnelStack';
import { Header } from './components/Header';
import { HowToPlayModal } from './components/HowToPlayModal';
import { HudBar } from './components/HudBar';
import { CrossIcon, DomainPixelIcon } from './components/PixelIcons';
import { PixelOutcomeEffects } from './components/PixelOutcomeEffects';
import { PixelSceneBackground } from './components/PixelSceneBackground';
import { RoundHistoryStrip } from './components/RoundHistoryStrip';
import { SummaryScreen } from './components/SummaryScreen';
import { TimerBar } from './components/TimerBar';
import { MAX_MISTAKES, TOTAL_ROUNDS } from './engine/constants';
import { useGameState } from './hooks/useGameState';

export function App() {
  const [helpOpen, setHelpOpen] = useState(false);
  const game = useGameState(helpOpen);

  const isPlayPhase =
    game.phase === 'playing' ||
    game.phase === 'round_clear' ||
    game.phase === 'ending';
  const isFinalRound = game.currentRoundIndex === TOTAL_ROUNDS - 1;

  return (
    <>
      {/* Full-bleed Pixel-Art Backdrop (z-0, never -z-10) */}
      <PixelSceneBackground themeId={game.activeThemeId} />

      {/* Subtle Full-Screen CRT Scanlines */}
      <div className="crt-scanlines" aria-hidden="true" />

      {/* Pixel Burst & Vignette Juice Layer */}
      <PixelOutcomeEffects event={game.juiceEvent} />

      {/* Foreground Centered Single-Column Shell */}
      <div className="relative z-10 flex min-h-dvh flex-col items-center px-3 sm:px-6">
        <div className="w-full max-w-[540px] flex-1 flex flex-col gap-3">
          <Header
            mode={game.puzzle.mode}
            editionNumber={game.puzzle.editionNumber}
            muted={game.muted}
            onOpenHelp={() => setHelpOpen(true)}
            onToggleMute={game.toggleMute}
          />

          {game.phase !== 'entry' && (
            <HudBar
              roundRecords={game.roundRecords}
              currentRoundIndex={game.currentRoundIndex}
              phase={game.phase}
              score={game.currentScore}
            />
          )}

          {game.phase === 'entry' && (
            <div key="screen-entry" className="flex-1 flex flex-col animate-screen-enter">
              <EntryScreen
                editionNumber={game.puzzle.editionNumber}
                dateKey={game.puzzle.dateKey}
                domain={game.puzzle.domain}
                domainTitle={game.puzzle.domainTitle}
                onPlay={game.startDailyPlay}
              />
            </div>
          )}

          {isPlayPhase && (
            <main
              key="screen-play"
              className="flex-1 flex flex-col gap-3 pb-8 animate-screen-enter"
            >
              {/* Prominent Round Number, Centered Strikes X's & Domain Above Main Card */}
              <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                <h1 className="m-0 text-lg sm:text-xl tracking-wider text-[var(--text-primary)] tabular-nums">
                  ROUND {game.currentRoundIndex + 1} / {TOTAL_ROUNDS}
                </h1>

                <div
                  className="flex items-center gap-1.5"
                  aria-label={`${game.strikesUsed} of ${MAX_MISTAKES} strikes`}
                >
                  {Array.from({ length: MAX_MISTAKES }).map((_, i) => {
                    const struck = i < game.strikesUsed;
                    return (
                      <span
                        key={`${i}-${struck ? 'on' : 'off'}`}
                        className={`w-7 h-7 border-2 flex items-center justify-center rounded-[2px] ${
                          struck
                            ? 'border-[var(--state-wrong)] bg-[var(--state-wrong-tint)] text-[var(--state-wrong)] animate-strike-pop'
                            : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-muted)]/40'
                        }`}
                      >
                        <CrossIcon className="w-4 h-4" />
                      </span>
                    );
                  })}
                </div>

                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs tracking-widest text-[var(--cat-accent)]">
                  <DomainPixelIcon
                    domain={game.puzzle.domain}
                    className="w-3.5 h-3.5"
                  />
                  <span>{game.puzzle.domainTitle}</span>
                </div>
              </div>

              {/* Color-Shifting Timer Bar (No Numeric Countdown) */}
              <TimerBar
                remainingMs={game.remainingMs}
                paused={
                  game.phase === 'round_clear' ||
                  game.phase === 'ending' ||
                  helpOpen
                }
              />

              {/* Main Funnel & Input Card */}
              <section
                className={`pixel-panel p-3.5 sm:p-4 flex flex-col gap-3.5 ${
                  game.cardAnim === 'shake'
                    ? 'animate-pixel-shake'
                    : game.cardAnim === 'pop'
                      ? 'animate-pixel-pop'
                      : ''
                }`}
              >
                <FunnelStack
                  rounds={game.puzzle.rounds}
                  currentRoundIndex={game.currentRoundIndex}
                  lastDiagnostic={game.lastDiagnostic}
                  phase={game.phase === 'round_clear' ? 'round_clear' : 'playing'}
                />

                {game.phase === 'playing' && (
                  <AnswerInput
                    domain={game.puzzle.domain}
                    roundKey={`${game.puzzle.seedKey}:${game.currentRoundIndex}`}
                    usedItemIds={game.usedItemIds}
                    failedItemIds={game.failedItemIds}
                    disabled={helpOpen}
                    onConfirm={game.submitGuess}
                    onStagedChange={game.setStagedItem}
                  />
                )}

                {game.phase === 'round_clear' && (
                  <button
                    type="button"
                    onClick={game.advanceToNextRound}
                    className="pixel-btn pixel-btn-success w-full py-3 text-sm tracking-widest animate-funnel-enter"
                  >
                    {isFinalRound ? 'VIEW RESULTS' : 'NEXT ROUND'}
                  </button>
                )}

                {game.phase === 'ending' && (
                  <div className="w-full py-2.5 text-center text-xs sm:text-sm tracking-widest border-2 border-[var(--state-wrong)] bg-[var(--state-wrong-tint)] text-[var(--state-wrong)] animate-funnel-enter">
                    {game.endReason === 'SELF_TRAPPED'
                      ? 'SELF-TRAPPED — LOADING SUMMARY...'
                      : 'OUT OF STRIKES — LOADING SUMMARY...'}
                  </div>
                )}

                <RoundHistoryStrip roundRecords={game.roundRecords} />
              </section>
            </main>
          )}

          {game.phase === 'summary' && (
            <div key="screen-summary" className="flex-1 flex flex-col animate-screen-enter">
              <SummaryScreen
                puzzle={game.puzzle}
                roundRecords={game.roundRecords}
                strikesUsed={game.strikesUsed}
                usedItemIds={game.usedItemIds}
                endReason={game.endReason}
                selfTrappedBy={game.selfTrappedBy}
                lifetimeStats={game.lifetimeStats}
              />
            </div>
          )}

          {import.meta.env.DEV && (
            <div className="pb-4 flex justify-center">
              <button
                type="button"
                onClick={game.resetDailyForDev}
                className="pixel-btn px-3 py-1.5 text-[11px] tracking-widest text-[var(--text-muted)] hover:text-[var(--state-wrong)]"
              >
                DEV RESET
              </button>
            </div>
          )}
        </div>
      </div>

      <HowToPlayModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      <Analytics />
      <SpeedInsights />
    </>
  );
}

export default App;
