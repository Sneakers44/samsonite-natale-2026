// Rich Web Audio festive sound effects engine (zero external audio dependencies)

class FestiveAudio {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Crisp metallic sleigh-bell jingle */
  public playSleighJingle(volume = 0.08) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [4186, 5274, 6271, 7458, 8860];
    freqs.forEach((f, i) => {
      this.tone(f, now + i * 0.008, 0.14, 'sine', volume * 0.25);
    });
  }

  /** Foil booster pack tear + sleigh bell sweep + rising sparkle */
  public playPackRip() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Foil crinkle/rip noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.34);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      const flutter = 0.65 + 0.35 * Math.sin(i * 0.09);
      data[i] = (Math.random() * 2 - 1) * env * flutter * 0.42;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(6200, now + 0.3);
    filter.Q.value = 1.3;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.34);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Rising holiday chimes
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      this.bellTone(freq, now + 0.12 + i * 0.055, 0.45, 0.12);
    });
    this.playSleighJingle(0.11);
  }

  /** Card flip whoosh + rarity-scaled holiday chime */
  public playCardReveal(rarity: 'common' | 'rare' | 'epic' | 'legendary') {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Subtle card whoosh
    this.noiseBurst(now, 0.08, 1200, 3200, 0.08);

    if (rarity === 'legendary') {
      // Full magical harp glissando + sleigh bells!
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98, 2093.0];
      notes.forEach((f, i) => {
        this.bellTone(f, now + i * 0.052, 0.85, 0.14);
      });
      setTimeout(() => this.playSleighJingle(0.12), 180);
    } else if (rarity === 'epic') {
      const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
      notes.forEach((f, i) => this.bellTone(f, now + i * 0.05, 0.55, 0.11));
    } else if (rarity === 'rare') {
      this.bellTone(659.25, now, 0.32, 0.1);
      this.bellTone(987.77, now + 0.06, 0.42, 0.11);
    } else {
      this.bellTone(587.33, now, 0.25, 0.085);
      this.bellTone(880.0, now + 0.045, 0.22, 0.06);
    }
  }

  /** Slot machine mechanical lever pull! */
  public playLeverPull() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Mechanical downward ratchet clunk
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.16);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    // Metallic spring snap + sleigh shake
    this.noiseBurst(now + 0.08, 0.07, 1600, 4000, 0.15);
    this.bellTone(740, now + 0.14, 0.18, 0.08);
    this.playSleighJingle(0.09);
  }

  /** Rapid wooden/metallic reel tick during slot spin */
  public playReelTick(pitchOffset = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(420 + pitchOffset * 35, now, 0.032, 'triangle', 0.065);
  }

  /** Heavy satisfying thud + holiday bell ping when each reel locks in (0, 1, 2) */
  public playReelStop(reelIndex: number, matchedSoFar = false) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Low thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.11);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);

    // Ascending chime per reel (higher excitement if 2 match!)
    const baseNotes = [523.25, 659.25, 783.99];
    const f = matchedSoFar ? baseNotes[reelIndex] * 1.25 : baseNotes[reelIndex];
    this.bellTone(f, now + 0.01, 0.32, matchedSoFar ? 0.14 : 0.09);
  }

  /** Near-miss gentle festive "ooooh!" when 2 of 3 match */
  public playNearMiss() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.bellTone(659.25, now, 0.25, 0.1);
    this.bellTone(587.33, now + 0.13, 0.35, 0.09);
  }

  /** HUGE CHRISTMAS JACKPOT FANFARE (Jingle Bells chorus burst + bells!) */
  public playChristmasJackpot() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Classic Jingle Bells opening motif: E-E-E, E-E-E, E-G-C-D-E!
    const motif: [number, number, number][] = [
      [659.25, 0.0, 0.14],
      [659.25, 0.14, 0.14],
      [659.25, 0.28, 0.26],
      [659.25, 0.54, 0.14],
      [659.25, 0.68, 0.14],
      [659.25, 0.82, 0.26],
      [659.25, 1.08, 0.14],
      [783.99, 1.22, 0.14],
      [523.25, 1.36, 0.18],
      [587.33, 1.54, 0.12],
      [659.25, 1.66, 0.65],
    ];
    motif.forEach(([freq, off, dur]) => {
      this.bellTone(freq, now + off, dur + 0.25, 0.16);
      this.tone(freq * 0.5, now + off, dur + 0.15, 'triangle', 0.07);
    });

    // Celebration coin/bell sparkles
    [0, 280, 560, 840, 1120, 1400, 1660].forEach((ms) => {
      setTimeout(() => this.playSleighJingle(0.11), ms);
    });
  }

  /** Magical Christmas Gift Box / Song Unlocked music-box glissando */
  public playGiftUnlock() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
    notes.forEach((f, i) => {
      this.bellTone(f, now + i * 0.07, 0.8, 0.13);
    });
    setTimeout(() => this.playSleighJingle(0.12), 250);
  }

  /** Cute heart pop */
  public playFavorite(added: boolean) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (added) {
      this.bellTone(783.99, now, 0.18, 0.09);
      this.bellTone(1046.5, now + 0.055, 0.28, 0.11);
    } else {
      this.tone(523.25, now, 0.12, 'sine', 0.06);
    }
  }

  /** Soft festive UI tap / tab switch */
  public playTap() {
    const ctx = this.getCtx();
    if (!ctx) return;
    this.bellTone(987.77, ctx.currentTime, 0.1, 0.055);
  }

  private bellTone(freq: number, start: number, dur: number, vol: number) {
    this.tone(freq, start, dur, 'sine', vol);
    this.tone(freq * 2, start, dur * 0.55, 'triangle', vol * 0.28);
    this.tone(freq * 3, start, dur * 0.25, 'sine', vol * 0.1);
  }

  private noiseBurst(start: number, dur: number, fStart: number, fEnd: number, vol: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const size = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, size, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < size; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / size) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(fStart, start);
    filt.frequency.exponentialRampToValueAtTime(fEnd, start + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    src.connect(filt);
    filt.connect(gain);
    gain.connect(ctx.destination);
    src.start(start);
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.03);
  }
}

export const festiveAudio = new FestiveAudio();
