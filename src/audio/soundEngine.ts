// 100% Procedural Retro Web Audio Engine (zero external audio files, zero buzzing drones)

// Cozy 4-bar major7 / pentatonic mid-register plucked music-box pattern (~96 BPM, 8th-note steps)
const MELODY_HZ = [
  523.25, // C5
  659.25, // E5
  783.99, // G5
  987.77, // B5
  783.99, // G5
  659.25, // E5
  587.33, // D5
  659.25, // E5
  440.0,  // A4
  523.25, // C5
  659.25, // E5
  880.0,  // A5
  659.25, // E5
  587.33, // D5
  698.46, // F5
  783.99, // G5
];

const BASS_DOWNBEAT_HZ: Record<number, number> = {
  0: 261.63,  // C4
  4: 246.94,  // B3
  8: 220.0,   // A3
  12: 196.0,  // G3
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private unlocked = false;
  private loopTimer: number | null = null;
  private stepIdx = 0;
  private lastTickAt = 0;
  private visibilityBound = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(muted ? 0.0001 : 0.85, now + 0.1);
    }
    if (muted) {
      this.stopMusicLoop();
    } else if (this.unlocked && typeof document !== 'undefined' && !document.hidden) {
      this.startMusicLoop();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlockAndStart(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0.0001 : 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.unlocked = true;
    this.bindVisibilityHandler();

    if (!this.muted) {
      this.startMusicLoop();
    }
  }

  private bindVisibilityHandler(): void {
    if (this.visibilityBound || typeof document === 'undefined') return;
    this.visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        this.stopMusicLoop();
        if (this.ctx.state === 'running') {
          void this.ctx.suspend();
        }
      } else if (this.unlocked) {
        if (this.ctx.state === 'suspended') {
          void this.ctx.resume();
        }
        if (!this.muted) {
          this.startMusicLoop();
        }
      }
    });
  }

  private startMusicLoop(): void {
    if (this.loopTimer !== null || typeof window === 'undefined') return;
    // 96 BPM -> 625ms/beat -> 312.5ms per 8th-note pluck
    const stepMs = 312;
    this.loopTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') {
        return;
      }
      const idx = this.stepIdx % MELODY_HZ.length;
      const now = this.ctx.currentTime;
      this.schedulePluck(MELODY_HZ[idx], now, 0.24, 0.032, 'triangle');

      const bassHz = BASS_DOWNBEAT_HZ[idx];
      if (bassHz) {
        this.schedulePluck(bassHz, now, 0.34, 0.026, 'sine');
      }
      this.stepIdx += 1;
    }, stepMs);
  }

  private stopMusicLoop(): void {
    if (this.loopTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private schedulePluck(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType,
    filterCutoff?: number,
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    if (filterCutoff) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterCutoff, startTime);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private canPlaySfx(): boolean {
    if (this.muted || !this.ctx || !this.masterGain) return false;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return true;
  }

  public playTick(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTickAt < 42) return;
    this.lastTickAt = nowMs;
    this.schedulePluck(680, this.ctx.currentTime, 0.045, 0.04, 'triangle');
  }

  public playSelect(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.schedulePluck(540, now, 0.06, 0.055, 'triangle');
    this.schedulePluck(720, now + 0.035, 0.07, 0.05, 'triangle');
  }

  public playConfirm(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Crisp low vault lock thud
    this.schedulePluck(185, now, 0.09, 0.11, 'sine');
    this.schedulePluck(370, now + 0.02, 0.07, 0.05, 'triangle');
  }

  public playCountdownTick(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Dry woodblock tick
    this.schedulePluck(840, now, 0.045, 0.06, 'triangle', 1600);
  }

  public playRoundClear(isFinale = false): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = isFinale
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
      : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((hz, i) => {
      this.schedulePluck(hz, now + i * 0.065, isFinale ? 0.28 : 0.2, 0.085, 'triangle');
    });
  }

  public playStrike(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Muted low-pass drop
    this.schedulePluck(310, now, 0.14, 0.09, 'sawtooth', 620);
    this.schedulePluck(220, now + 0.09, 0.22, 0.09, 'sawtooth', 500);
  }

  public playGameOver(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((hz, i) => {
      this.schedulePluck(hz, now + i * 0.11, 0.28, 0.075, 'triangle', 900);
    });
  }

  public playCopy(): void {
    if (!this.canPlaySfx() || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.schedulePluck(660, now, 0.08, 0.06, 'triangle');
    this.schedulePluck(990, now + 0.06, 0.12, 0.065, 'triangle');
  }
}

export const soundEngine = new SoundEngine();
