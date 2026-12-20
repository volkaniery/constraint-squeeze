import type { JuiceEvent } from '../types/game';

interface PixelOutcomeEffectsProps {
  event: JuiceEvent | null;
}

const WIN_PARTICLES = [
  { dx: '-86px', dy: '-54px', color: '#48D678' },
  { dx: '-58px', dy: '-76px', color: '#F0C43C' },
  { dx: '-24px', dy: '-82px', color: '#F2F0E8' },
  { dx: '18px', dy: '-86px', color: '#48D678' },
  { dx: '56px', dy: '-70px', color: '#F0C43C' },
  { dx: '88px', dy: '-48px', color: '#F2F0E8' },
  { dx: '96px', dy: '-8px', color: '#48D678' },
  { dx: '78px', dy: '34px', color: '#F0C43C' },
  { dx: '42px', dy: '54px', color: '#F2F0E8' },
  { dx: '-10px', dy: '62px', color: '#48D678' },
  { dx: '-52px', dy: '48px', color: '#F0C43C' },
  { dx: '-84px', dy: '26px', color: '#F2F0E8' },
  { dx: '-94px', dy: '-14px', color: '#48D678' },
  { dx: '0px', dy: '-94px', color: '#F0C43C' },
];

const LOSS_SHARDS = [
  { dx: '-64px', dy: '72px' },
  { dx: '-38px', dy: '90px' },
  { dx: '-12px', dy: '84px' },
  { dx: '16px', dy: '94px' },
  { dx: '42px', dy: '78px' },
  { dx: '68px', dy: '66px' },
  { dx: '-50px', dy: '58px' },
  { dx: '52px', dy: '56px' },
];

export function PixelOutcomeEffects({ event }: PixelOutcomeEffectsProps) {
  if (!event) return null;

  const isWin = event.kind === 'pass' || event.kind === 'finale';

  return (
    <div
      key={event.id}
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Inset Edge Vignette Flash */}
      <div
        className="absolute inset-0 animate-vignette-flash"
        style={{
          boxShadow: isWin
            ? 'inset 0 0 64px 10px rgba(72, 214, 120, 0.36)'
            : 'inset 0 0 64px 10px rgba(232, 82, 82, 0.42)',
        }}
      />

      {/* Center Burst Anchor */}
      <div className="absolute left-1/2 top-[42%]">
        {isWin ? (
          <>
            {WIN_PARTICLES.map((p, idx) => (
              <span
                key={idx}
                className="absolute w-2 h-2 animate-particle-burst"
                style={
                  {
                    backgroundColor: p.color,
                    '--dx': p.dx,
                    '--dy': p.dy,
                  } as React.CSSProperties
                }
              />
            ))}
            <div className="absolute left-0 top-0 whitespace-nowrap px-2.5 py-1 text-sm sm:text-base tracking-wider border-2 border-[var(--state-correct)] bg-[#091C10] text-[var(--state-correct)] animate-float-up tabular-nums">
              {event.label}
            </div>
          </>
        ) : (
          <>
            {LOSS_SHARDS.map((s, idx) => (
              <span
                key={idx}
                className="absolute w-2 h-2 bg-[var(--state-wrong)] animate-shard-fall"
                style={
                  {
                    '--dx': s.dx,
                    '--dy': s.dy,
                  } as React.CSSProperties
                }
              />
            ))}
            <div className="absolute left-0 top-0 whitespace-nowrap px-2.5 py-1 text-sm sm:text-base tracking-wider border-2 border-[var(--state-wrong)] bg-[#1F0909] text-[var(--state-wrong)] animate-drop-down tabular-nums">
              {event.label}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
