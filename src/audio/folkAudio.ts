import { CodexAuditionId } from '../i18n/translations';
import { PickupKind } from '../game/types';

/**
 * 100% Procedural Web Audio Hungarian Folk Score & Acoustic Instrument Synthesizer.
 * Zero external audio assets — everything is synthesized live in real time:
 *  - Táltos-Dob (frame drum) & Gardon (struck folk cello) rhythmic pulse
 *  - Cimbalom / Tamburica off-beat "esztam" chord accompaniment (Dm - C - Bb - A7)
 *  - Ornamented Hungarian Dorian/Minor Furulya (wooden flute) + Kóló octave sparkle
 *  - Subtle live ambient bonfire crackling scaled to Máglya warmth
 *  - Authentic Kereplő ratchet clacks, pitch-ascending Kolomp bell choir, Tülök war horn,
 *    Boss ice lance telegraphs, Farsangi Fánk pickups, and Cultural Codex Soundcheck!
 */
export class FolkAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private musicVolume = 0.65;
  private sfxVolume = 0.8;
  private crackleAccum = 0;

  // Hungarian D-Dorian / Harmonic Minor folk scale frequencies (Hz)
  private readonly folkScale = [293.66, 329.63, 349.23, 392.0, 440.0, 523.25, 587.33, 659.25];
  private readonly bellChoirScale = [440.0, 523.25, 587.33, 659.25, 783.99, 880.0];

  // Classic Hungarian folk chord progression (Dm, C, Bb, A7) for Cimbalom esztam
  private readonly esztamChords: number[][] = [
    [293.66, 349.23, 440.0], // Dm
    [261.63, 329.63, 392.0], // C
    [233.08, 293.66, 349.23], // Bb
    [220.0, 277.18, 329.63], // A major (authentic raised 7th tension!)
  ];

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);

      this.applyVolumes();
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 1.4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicVolume, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.03);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyVolumes();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicVolume(v: number): void {
    this.musicVolume = Math.max(0, Math.min(1, v));
    this.applyVolumes();
  }

  public setSfxVolume(v: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    this.applyVolumes();
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  /**
   * Subtle live procedural hearth fire crackle scaled to Máglya warmth.
   */
  public updateHearthAmbience(dt: number, bonfireRatio: number, active: boolean): void {
    if (!active || !this.ctx || !this.musicGain || this.muted || this.ctx.state !== 'running') {
      return;
    }
    this.crackleAccum -= dt;
    if (this.crackleAccum <= 0) {
      this.crackleAccum = 0.14 + Math.random() * 0.34;
      if (Math.random() < 0.35 + bonfireRatio * 0.45) {
        const t = this.ctx.currentTime;
        const freq = 1400 + Math.random() * 2800;
        const vol = (0.018 + bonfireRatio * 0.028) * (0.6 + Math.random() * 0.6);
        this.playNoiseBurst(this.musicGain, t, 0.018, freq, 3.2, vol);
      }
    }
  }

  /**
   * Called on every rhythm beat pulse to play the live adaptive Hungarian folk score:
   * Táltos-Dob + Gardon + Cimbalom Esztam + Ornamented Furulya + Kóló sparkle.
   */
  public playFolkBeat(
    beatIndex: number,
    measureBeat: number,
    intensity: number,
    isBoss: boolean,
    beatDuration: number,
    inKoloFrenzy = false
  ): void {
    if (!this.ctx || !this.musicGain || this.muted || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const halfBeat = Math.max(0.18, beatDuration * 0.5);

    // 1. Táltos-Dob low frame drum on downbeat (0) and driving beat 2
    if (measureBeat === 0 || (measureBeat === 2 && (intensity > 0.22 || isBoss || inKoloFrenzy))) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const startFreq = measureBeat === 0 ? (isBoss ? 104 : 124) : 98;
      const endFreq = measureBeat === 0 ? 46 : 52;
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.14);

      const amp = measureBeat === 0 ? 0.34 : 0.21;
      gain.gain.setValueAtTime(amp, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 0.24);
    }

    // 2. Gardon struck string / wooden rim on beats 1 & 3 (plus upbeat shaker in Kóló Frenzy)
    if (measureBeat === 1 || measureBeat === 3) {
      this.playNoiseBurst(this.musicGain, t, 0.045, 1350, 2.5, 0.13);
      const body = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(measureBeat === 1 ? 146.83 : 164.81, t);
      body.frequency.exponentialRampToValueAtTime(110, t + 0.08);
      bg.gain.setValueAtTime(0.11, t);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      body.connect(bg);
      bg.connect(this.musicGain);
      body.start(t);
      body.stop(t + 0.1);
    }

    if (inKoloFrenzy || isBoss) {
      // Crisp upbeat folk tambourine / gardon double-time sparkle
      this.playNoiseBurst(this.musicGain, t + halfBeat, 0.032, 4200, 2.2, inKoloFrenzy ? 0.095 : 0.065);
    }

    // 3. Hammered Cimbalom / Tamburica off-beat "esztam" chord chop!
    if (intensity > 0.25 || inKoloFrenzy || isBoss) {
      const measureIdx = Math.floor(beatIndex / 4);
      const chord = this.esztamChords[measureIdx % this.esztamChords.length];
      const chopTime = t + halfBeat;
      const chopVol = (inKoloFrenzy ? 0.058 : 0.034) + Math.min(0.025, intensity * 0.025);
      for (const freq of chord) {
        this.playCimbalomPluck(chopTime, freq, chopVol, 0.18);
      }
      if (isBoss && measureBeat % 2 === 0) {
        // Intense rapid tamburica tremolo accent during Boss Act
        this.playCimbalomPluck(t + halfBeat * 0.5, chord[0] * 2, 0.035, 0.12);
      }
    }

    // 4. Low folk drone hum on measure downbeats during high intensity or Boss
    if (measureBeat === 0 && (intensity > 0.35 || isBoss)) {
      const drone = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const dg = this.ctx.createGain();
      drone.type = 'sawtooth';
      drone.frequency.setValueAtTime(isBoss ? 73.42 : 146.83, t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isBoss ? 270 : 380, t);
      dg.gain.setValueAtTime(0.001, t);
      dg.gain.linearRampToValueAtTime(isBoss ? 0.11 : 0.055, t + 0.06);
      dg.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

      drone.connect(filter);
      filter.connect(dg);
      dg.connect(this.musicGain);
      drone.start(t);
      drone.stop(t + 0.58);
    }

    // 5. Adaptive Ornamented Hungarian Furulya (wooden flute) motif
    if (intensity > 0.18 || inKoloFrenzy) {
      const phrase = isBoss
        ? [0, -1, 2, 1, 0, -1, 4, 3, 2, 1, 0, -1, 5, 4, 2, 0]
        : inKoloFrenzy
          ? [4, 5, 6, 4, 7, 6, 5, 4, 6, 7, 6, 5, 4, 2, 4, 6]
          : [0, 2, 4, 3, 5, 4, 2, -1, 4, 6, 5, 4, 3, 2, 0, -1];
      const noteIdx = phrase[beatIndex % phrase.length];
      if (noteIdx >= 0) {
        const freq = this.folkScale[noteIdx] * (inKoloFrenzy ? 1.0 : 1.0);
        const flute = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const fg = this.ctx.createGain();
        flute.type = 'triangle';
        // Subtle traditional Hungarian grace-note ornament slide into the pitch
        flute.frequency.setValueAtTime(freq * 0.94, t);
        flute.frequency.exponentialRampToValueAtTime(freq, t + 0.022);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq * 1.45, t);
        filter.Q.value = 1.6;

        const vol = 0.045 + Math.min(0.075, intensity * 0.075) + (inKoloFrenzy ? 0.03 : 0);
        fg.gain.setValueAtTime(0.001, t);
        fg.gain.linearRampToValueAtTime(vol, t + 0.024);
        fg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

        flute.connect(filter);
        filter.connect(fg);
        fg.connect(this.musicGain);
        flute.start(t);
        flute.stop(t + 0.3);
      }
    }
  }

  private playCimbalomPluck(startTime: number, freq: number, volume: number, duration: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 1.003, startTime); // Authentic hammered string shimmer

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4.5, startTime);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.4, startTime + duration);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.02);
    osc2.stop(startTime + duration + 0.02);
  }

  /**
   * Kereplő: crisp rapid wooden cog ratchet burst.
   */
  public playKereplo(isPerfect: boolean, combo = 0): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    const clacks = isPerfect ? 4 : 3;
    for (let i = 0; i < clacks; i++) {
      const offset = i * 0.028;
      const pitch = 880 + i * 160 + (isPerfect ? 180 : 0);
      this.playNoiseBurst(this.sfxGain, t + offset, 0.026, pitch, 4.2, isPerfect ? 0.34 : 0.25);

      const wood = this.ctx.createOscillator();
      const wg = this.ctx.createGain();
      wood.type = 'triangle';
      wood.frequency.setValueAtTime(340 + i * 55, t + offset);
      wood.frequency.exponentialRampToValueAtTime(160, t + offset + 0.032);
      wg.gain.setValueAtTime(0.18, t + offset);
      wg.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.035);
      wood.connect(wg);
      wg.connect(this.sfxGain);
      wood.start(t + offset);
      wood.stop(t + offset + 0.04);
    }

    if (isPerfect) {
      const shimmerFreq = this.bellChoirScale[Math.min(combo % this.bellChoirScale.length, this.bellChoirScale.length - 1)];
      this.playResonantChime(shimmerFreq, 0.13);
    }
  }

  /**
   * Kolomp: authentic dual-partial wrought-iron cowbell + rising pitch on Busó Chain Echoes!
   */
  public playKolomp(isPerfect: boolean, chainDepth = 0): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    const baseFreq = this.bellChoirScale[Math.min(chainDepth, this.bellChoirScale.length - 1)];
    const ratio = 1.48;

    const partials = [baseFreq, baseFreq * ratio];
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(baseFreq * 1.35, t);
    filter.Q.value = 2.4;

    const env = this.ctx.createGain();
    const peak = isPerfect || chainDepth > 0 ? 0.3 : 0.22;
    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.001, t + (isPerfect ? 0.42 : 0.3));

    filter.connect(env);
    env.connect(this.sfxGain);

    for (const f of partials) {
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, t);
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + 0.44);
    }

    this.playNoiseBurst(this.sfxGain, t, 0.02, 2600, 3.0, 0.16);
    if (isPerfect || chainDepth > 0) {
      this.playResonantChime(baseFreq * 2, 0.1 + chainDepth * 0.02);
    }
  }

  /**
   * Tülök: deep resonant Danube war-horn brass blast.
   */
  public playTulok(isSolarFlare: boolean): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;

    const freqs = isSolarFlare ? [110, 164.81, 220] : [110, 146.83];
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, t);
    filter.frequency.exponentialRampToValueAtTime(isSolarFlare ? 1600 : 1100, t + 0.16);
    filter.frequency.exponentialRampToValueAtTime(340, t + 0.72);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(0.32, t + 0.07);
    env.gain.setValueAtTime(0.26, t + 0.36);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.78);

    filter.connect(env);
    env.connect(this.sfxGain);

    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 0.94, t);
      osc.frequency.exponentialRampToValueAtTime(f, t + 0.12);
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + 0.8);
    }

    if (isSolarFlare) {
      this.playBonfireFlare();
    }
  }

  /**
   * Interactive Cultural Codex soundcheck preview!
   */
  public auditionInstrument(id: CodexAuditionId): void {
    this.unlock();
    if (id === 'kereplo') {
      this.playKereplo(true, 2);
    } else if (id === 'kolomp') {
      this.playKolomp(true, 0);
      setTimeout(() => this.playKolomp(true, 1), 160);
      setTimeout(() => this.playKolomp(true, 2), 320);
    } else if (id === 'tulok') {
      this.playTulok(false);
    } else {
      this.playBonfireFlare();
    }
  }

  public playPickup(kind: PickupKind): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    if (kind === 'fank') {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((f, idx) => this.playResonantChime(f, 0.12, idx * 0.055, 0.28));
    } else {
      this.playBonfireFlare();
    }
  }

  public playKoloFrenzy(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const notes = [293.66, 440.0, 587.33, 739.99, 880.0];
    notes.forEach((f, idx) => this.playResonantChime(f, 0.13, idx * 0.055, 0.42));
  }

  public playBeamTelegraph(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(1280, t + 0.65);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.55);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.75);
  }

  public playBeamFire(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    this.playNoiseBurst(this.sfxGain, t, 0.28, 2200, 1.4, 0.26);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.28);
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.32);
  }

  public playBossPhaseTwo(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playFrostShatter();
    this.playTulok(false);
  }

  public playDash(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    this.playNoiseBurst(this.sfxGain, t, 0.13, 620, 1.2, 0.18);
  }

  public playFrostShatter(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = [1174.66, 1567.98, 2093.0];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + idx * 0.025);
      g.gain.setValueAtTime(0.11, t + idx * 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.025 + 0.18);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t + idx * 0.025);
      osc.stop(t + idx * 0.025 + 0.2);
    });
    this.playNoiseBurst(this.sfxGain, t, 0.07, 3600, 1.8, 0.14);
  }

  public playBonfireFlare(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    this.playNoiseBurst(this.sfxGain, t, 0.45, 420, 0.9, 0.24);
    const chord = [293.66, 440.0, 587.33, 739.99];
    chord.forEach((f, idx) => {
      this.playResonantChime(f, 0.09, idx * 0.045, 0.5);
    });
  }

  public playBrazierIgnite(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const notes = [392.0, 523.25, 659.25, 783.99];
    notes.forEach((f, idx) => {
      this.playResonantChime(f, 0.11, idx * 0.055, 0.36);
    });
  }

  public playBonfireHit(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(62, t + 0.18);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  public playActClear(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const fanfare = [293.66, 349.23, 440.0, 587.33, 659.25, 880.0];
    fanfare.forEach((f, i) => {
      this.playResonantChime(f, 0.13, i * 0.085, 0.55);
    });
  }

  /**
   * Celebratory D-Major Spring Bloom fanfare with radiant chord swell!
   */
  public playSpringVictory(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const melody = [293.66, 369.99, 440.0, 587.33, 523.25, 587.33, 739.99, 880.0, 1174.66];
    melody.forEach((f, i) => {
      this.playResonantChime(f, 0.13, i * 0.105, 0.78);
    });
    // Radiant warm D-major chord pad underneath
    const t = this.ctx.currentTime;
    for (const f of [146.83, 220.0, 293.66, 369.99]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 2.45);
    }
  }

  private playResonantChime(freq: number, volume: number, delay = 0, duration = 0.32): void {
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  private playNoiseBurst(
    target: AudioNode,
    startTime: number,
    duration: number,
    centerFreq: number,
    q: number,
    volume: number
  ): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, startTime);
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(target);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }
}
