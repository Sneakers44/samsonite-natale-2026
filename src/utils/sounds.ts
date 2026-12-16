// Pure Web Audio synthesized festive sound effects (zero audio files to load)

class FestiveAudio {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playPackRip() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp foil tear noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.35;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(5200, now + 0.25);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Rising festive sleigh-bell sparkle
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.tone(freq, now + 0.14 + i * 0.055, 0.35, 'triangle', 0.11);
    });
  }

  public playCardReveal(rarity: 'common' | 'rare' | 'epic' | 'legendary') {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (rarity === 'legendary') {
      // Magical holiday harp fanfare!
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
      notes.forEach((f, i) => {
        this.tone(f, now + i * 0.055, 0.65, 'sine', 0.14);
        this.tone(f * 2, now + i * 0.055 + 0.01, 0.32, 'triangle', 0.04);
      });
    } else if (rarity === 'epic') {
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((f, i) => this.tone(f, now + i * 0.05, 0.42, 'triangle', 0.11));
    } else if (rarity === 'rare') {
      this.tone(659.25, now, 0.26, 'sine', 0.09);
      this.tone(987.77, now + 0.06, 0.32, 'sine', 0.09);
    } else {
      this.tone(523.25, now, 0.18, 'sine', 0.07);
    }
  }

  public playTap() {
    const ctx = this.getCtx();
    if (!ctx) return;
    this.tone(880, ctx.currentTime, 0.07, 'sine', 0.05);
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }
}

export const festiveAudio = new FestiveAudio();
