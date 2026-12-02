class SoundService {
  private audioCtx: AudioContext | null = null;
  private isEnabled: boolean = true;

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('lanverse_sound_enabled');
      this.isEnabled = saved !== null ? saved === 'true' : true;
    }
  }

  private getContext(): AudioContext | null {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('lanverse_sound_enabled', enabled ? 'true' : 'false');
    }
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  public playClick(): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {}
  }

  public playMove(): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {}
  }

  public playBlockadeWall(): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + 0.11);
      gain.gain.setValueAtTime(0.13, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch {}
  }

  private playFlipSevenCue(notes: number[], waveform: OscillatorType, spacing: number, duration: number, volume: number): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      notes.forEach((frequency, index) => {
        const start = ctx.currentTime + index * spacing;
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = waveform;
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
      });
    } catch {}
  }

  public playFlipSevenDraw(): void {
    this.playFlipSevenCue([620, 880], 'triangle', 0.045, 0.09, 0.08);
  }

  public playFlipSevenModifier(): void {
    this.playFlipSevenCue([392, 587, 784], 'sawtooth', 0.055, 0.14, 0.055);
  }

  public playFlipSevenSecondChance(): void {
    this.playFlipSevenCue([660, 990, 1320], 'sine', 0.07, 0.22, 0.09);
  }

  public playFlipSevenFreeze(): void {
    this.playFlipSevenCue([880, 660, 440], 'sine', 0.065, 0.2, 0.08);
  }

  public playFlipSevenFlipThree(): void {
    this.playFlipSevenCue([330, 494, 740], 'square', 0.08, 0.11, 0.045);
  }

  public playFlipSevenBust(): void {
    this.playFlipSevenCue([392, 311, 196], 'sawtooth', 0.07, 0.22, 0.08);
  }

  public playFlipSevenStay(): void {
    this.playFlipSevenCue([440, 659], 'triangle', 0.1, 0.22, 0.09);
  }

  public playFlipSevenSeven(): void {
    this.playFlipSevenCue([523, 659, 784, 1047, 1397], 'triangle', 0.085, 0.32, 0.095);
  }

  public playFlipSevenVictory(): void {
    this.playFlipSevenCue([523, 659, 784, 1047, 1568], 'sine', 0.105, 0.42, 0.12);
  }

  public playWerewolfNightfall(): void {
    this.playFlipSevenCue([196, 174, 147, 110], 'sawtooth', 0.12, 0.3, 0.05);
  }

  public playWerewolfDawn(): void {
    this.playFlipSevenCue([392, 523, 659, 784], 'sine', 0.085, 0.22, 0.075);
  }

  public playWerewolfRoleFlip(): void {
    this.playFlipSevenCue([330, 494, 740], 'triangle', 0.045, 0.12, 0.065);
  }

  public playWerewolfChat(): void {
    this.playFlipSevenCue([880, 1175], 'sine', 0.05, 0.08, 0.04);
  }

  public playWerewolfVote(): void {
    this.playFlipSevenCue([587, 440], 'square', 0.055, 0.1, 0.045);
  }

  public playWerewolfElimination(): void {
    this.playFlipSevenCue([392, 311, 233, 155], 'sawtooth', 0.08, 0.24, 0.065);
  }

  public playWerewolfRevenge(): void {
    this.playFlipSevenCue([440, 587, 880, 1175], 'triangle', 0.06, 0.18, 0.07);
  }

  public playWerewolfVillageVictory(): void {
    this.playFlipSevenCue([523, 659, 784, 1047, 1319], 'sine', 0.09, 0.34, 0.1);
  }

  public playWerewolfPackVictory(): void {
    this.playFlipSevenCue([220, 277, 330, 440, 587], 'sawtooth', 0.095, 0.3, 0.075);
  }

  public playLosersGambleLock(): void {
    this.playFlipSevenCue([440, 587, 880], 'triangle', 0.06, 0.13, 0.07);
  }

  public playLosersGambleReveal(): void {
    this.playFlipSevenCue([330, 440, 659, 880], 'sine', 0.075, 0.2, 0.08);
  }

  public playLosersGambleVictory(): void {
    this.playFlipSevenCue([196, 247, 330, 392, 523, 659], 'sawtooth', 0.085, 0.28, 0.07);
  }

  public playFutureKingdomSelect(): void {
    this.playFlipSevenCue([392, 523], 'triangle', 0.055, 0.12, 0.07);
  }

  public playFutureKingdomSeal(): void {
    this.playFlipSevenCue([392, 494, 587, 784], 'triangle', 0.07, 0.22, 0.09);
  }

  public playFutureKingdomReveal(): void {
    this.playFlipSevenCue([523, 659, 784, 1047], 'sine', 0.075, 0.25, 0.08);
  }

  public playFutureKingdomCombo(): void {
    this.playFlipSevenCue([330, 494, 659, 988], 'square', 0.055, 0.18, 0.055);
  }

  public playFutureKingdomEagle(): void {
    this.playFlipSevenCue([220, 330, 523, 784, 1175], 'triangle', 0.09, 0.32, 0.1);
  }

  public playTurn(): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch {}
  }

  public playCapture(): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch {}
  }

  public playCheck(): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.setValueAtTime(600, ctx.currentTime + 0.06);
      osc.frequency.setValueAtTime(800, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch {}
  }

  public playWin(): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.1);

        gain.gain.setValueAtTime(0.2, ctx.currentTime + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + idx * 0.1 + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.1);
        osc.stop(ctx.currentTime + idx * 0.1 + 0.25);
      });
    } catch {}
  }

  public playLoss(): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const notes = [440, 392, 349.23, 293.66]; // A4, G4, F4, D4
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);

        gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + idx * 0.12 + 0.2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.12);
        osc.stop(ctx.currentTime + idx * 0.12 + 0.2);
      });
    } catch {}
  }

  public playChat(): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.setValueAtTime(1200, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {}
  }

  public playReaction(): void {
    if (!this.isEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {}
  }
}

export const soundService = new SoundService();
