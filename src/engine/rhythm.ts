export type BeatGrade = 'perfect' | 'good' | 'off';

export interface BeatPulseEvent {
  beatIndex: number;
  measureBeat: number; // 0..3
  isDownbeat: boolean;
}

export interface TimingEvaluation {
  grade: BeatGrade;
  offset: number; // 0 = dead on beat, 0.5 = half-beat off
}

/**
 * Táltos-Dob Rhythm Clock.
 * Drives synchronized Hungarian folk drumbeats, visual beat rings,
 * and generous rhythm-resonance timing evaluation.
 */
export class RhythmEngine {
  private bpm = 106;
  private elapsedBeatFloat = 0;
  private lastBeatIndex = -1;
  private pendingPulse: BeatPulseEvent | null = null;
  private beatFlash = 0;

  public reset(bpm = 106): void {
    this.bpm = bpm;
    this.elapsedBeatFloat = 0;
    this.lastBeatIndex = -1;
    this.pendingPulse = null;
    this.beatFlash = 0;
  }

  public setBpm(bpm: number): void {
    this.bpm = Math.max(84, Math.min(144, bpm));
  }

  public getBpm(): number {
    return this.bpm;
  }

  public getBeatDuration(): number {
    return 60 / this.bpm;
  }

  /**
   * Current position inside the beat cycle in [0, 1).
   * Values close to 0 or 1 represent being right on the drumbeat.
   */
  public getBeatPhase(): number {
    return this.elapsedBeatFloat - Math.floor(this.elapsedBeatFloat);
  }

  /**
   * Distance to the nearest beat in [0, 0.5].
   */
  public getDistanceToBeat(): number {
    const p = this.getBeatPhase();
    return Math.min(p, 1 - p);
  }

  /**
   * Decaying pulse intensity [0..1] for smooth visual breathing on each beat.
   */
  public getBeatFlash(): number {
    return this.beatFlash;
  }

  public getBeatIndex(): number {
    return Math.max(0, this.lastBeatIndex);
  }

  public update(dt: number): void {
    const beatsPerSec = this.bpm / 60;
    this.elapsedBeatFloat += dt * beatsPerSec;
    const currentIndex = Math.floor(this.elapsedBeatFloat);
    if (currentIndex > this.lastBeatIndex) {
      this.lastBeatIndex = currentIndex;
      const measureBeat = currentIndex % 4;
      this.pendingPulse = {
        beatIndex: currentIndex,
        measureBeat,
        isDownbeat: measureBeat === 0,
      };
      this.beatFlash = 1;
    } else {
      this.beatFlash = Math.max(0, this.beatFlash - dt * 3.8);
    }
  }

  public consumeBeatPulse(): BeatPulseEvent | null {
    const p = this.pendingPulse;
    this.pendingPulse = null;
    return p;
  }

  /**
   * Evaluates a player's instrument strike against the current drumbeat.
   * Deliberately generous so rhythm feels joyful and empowering rather than punishing.
   */
  public evaluateTiming(windowScale = 1): TimingEvaluation {
    const offset = this.getDistanceToBeat();
    const perfectWindow = Math.min(0.32, 0.17 * windowScale);
    const goodWindow = Math.min(0.42, 0.29 * windowScale);
    if (offset <= perfectWindow) {
      return { grade: 'perfect', offset };
    }
    if (offset <= goodWindow) {
      return { grade: 'good', offset };
    }
    return { grade: 'off', offset };
  }
}
