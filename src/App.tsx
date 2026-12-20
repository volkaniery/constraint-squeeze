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
    game.phase === 'playing' || game.phase === 'round_clear';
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
            <EntryScreen
              editionNumber={game.puzzle.editionNumber}
              dateKey={game.puzzle.dateKey}
              domain={game.puzzle.domain}
              domainTitle={game.puzzle.domainTitle}
              onPlay={game.startDailyPlay}
            />
          )}

          {isPlayPhase && (
            <main className="flex-1 flex flex-col gap-3 pb-8">
              {/* Prominent Round Number Above Main Card */}
              <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                <h1 className="m-0 text-lg sm:text-xl tracking-wider text-[var(--text-primary)] tabular-nums">
                  ROUND {game.currentRoundIndex + 1} / {TOTAL_ROUNDS}
                </h1>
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
                paused={game.phase === 'round_clear' || helpOpen}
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

                {game.phase === 'playing' ? (
                  <AnswerInput
                    domain={game.puzzle.domain}
                    roundKey={`${game.puzzle.seedKey}:${game.currentRoundIndex}`}
                    usedItemIds={game.usedItemIds}
                    failedItemIds={game.failedItemIds}
                    disabled={helpOpen}
                    onConfirm={game.submitGuess}
                    onStagedChange={game.setStagedItem}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={game.advanceToNextRound}
                    className="pixel-btn pixel-btn-success w-full py-3 text-sm tracking-widest"
                  >
                    {isFinalRound ? 'VIEW RESULTS' : 'NEXT ROUND'}
                  </button>
                )}

                <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-[var(--border-pixel)]">
                  <div className="min-w-0 flex-1">
                    <RoundHistoryStrip roundRecords={game.roundRecords} />
                  </div>
                  <div
                    className="flex items-center gap-1.5 shrink-0 ml-auto"
                    aria-label={`${game.strikesUsed} of ${MAX_MISTAKES} strikes`}
                  >
                    <span className="text-[10px] tracking-wider text-[var(--text-muted)]">
                      STRIKES
                    </span>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: MAX_MISTAKES }).map((_, i) => {
                        const struck = i < game.strikesUsed;
                        return (
                          <span
                            key={i}
                            className={`w-5 h-5 border flex items-center justify-center rounded-[1px] ${
                              struck
                                ? 'border-[var(--state-wrong)] bg-[var(--state-wrong-tint)] text-[var(--state-wrong)]'
                                : 'border-[var(--border-pixel)] bg-[var(--bg-panel-solid)] text-[var(--text-muted)]/35'
                            }`}
                          >
                            <CrossIcon className="w-3 h-3" />
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            </main>
          )}

          {game.phase === 'summary' && (
            <SummaryScreen
              puzzle={game.puzzle}
              roundRecords={game.roundRecords}
              strikesUsed={game.strikesUsed}
              usedItemIds={game.usedItemIds}
              endReason={game.endReason}
              selfTrappedBy={game.selfTrappedBy}
              lifetimeStats={game.lifetimeStats}
            />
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
