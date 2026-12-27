import { FolkAudioEngine } from '../audio/folkAudio';
import { ActConfig, CAMPAIGN_ACTS, generateEndlessAct } from '../data/acts';
import {
  applyBlessingToModifiers,
  createDefaultModifiers,
  pickDraftChoices,
} from '../data/blessings';
import { InputSnapshot } from '../engine/input';
import { angleBetween, clamp, dist, lerp } from '../engine/math';
import { BeatGrade, RhythmEngine } from '../engine/rhythm';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import {
  doesWaveHitEnemy,
  findChainResonators,
  resolveEnemyWaveHit,
} from './acoustic';
import {
  AcousticWave,
  BONFIRE_RADIUS,
  BONFIRE_X,
  BONFIRE_Y,
  BlessingId,
  BusoAlly,
  ChainArcVisual,
  EmberPatch,
  EnemyEntity,
  EnemyKind,
  FloatingText,
  Footprint,
  FrostGustProjectile,
  GameMode,
  GamePhase,
  GameSettings,
  GameStateSnapshot,
  Particle,
  PendingChainEcho,
  PlayerState,
  RIVER_SHORE_X,
  RunStats,
  SpringBlossom,
  StoneBrazier,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './types';

const HIGH_SCORE_KEY = 'busojaras_mohacs_best_score_v1';

export class GameEngine {
  public phase: GamePhase = 'title';
  public mode: GameMode = 'campaign';
  public locale: Locale = 'en';

  public readonly rhythm = new RhythmEngine();
  public readonly audio: FolkAudioEngine;
  public settings: GameSettings = {
    reducedShake: false,
    showBeatGuide: true,
  };

  public player: PlayerState;
  public allies: BusoAlly[] = [];
  public braziers: StoneBrazier[] = [];
  public enemies: EnemyEntity[] = [];
  public waves: AcousticWave[] = [];
  public pendingEchoes: PendingChainEcho[] = [];
  public chainArcs: ChainArcVisual[] = [];
  public frostGusts: FrostGustProjectile[] = [];
  public emberPatches: EmberPatch[] = [];
  public particles: Particle[] = [];
  public footprints: Footprint[] = [];
  public floatingTexts: FloatingText[] = [];
  public blossoms: SpringBlossom[] = [];

  public bonfireHp = 100;
  public readonly bonfireMaxHp = 100;
  public bonfireHitFlash = 0;
  public bonfireFlareGlow = 0;
  public thawProgress = 0.04;
  public visualThaw = 0.04;

  public currentAct: ActConfig = CAMPAIGN_ACTS[0];
  public spawnQueue: EnemyKind[] = [];
  public spawnTimer = 0;
  public actIntroTimer = 0;
  public victoryBloomTimer = 0;
  public worldTime = 0;
  public screenShake = 0;
  public hitStopTimer = 0;

  public draftChoices: BlessingId[] = [];
  public tutorialStep = 0;
  public stats: RunStats;

  private nextEntityId = 1;
  private footprintTimer = 0;
  private footprintLeft = true;
  private pendingDoubleClackTimer = 0;
  private pendingDoubleClackAngle = 0;
  private pendingDoubleClackPerfect = false;
  private onStateChange?: (snap: GameStateSnapshot) => void;

  constructor(audio: FolkAudioEngine, onStateChange?: (snap: GameStateSnapshot) => void) {
    this.audio = audio;
    this.onStateChange = onStateChange;
    this.player = this.createInitialPlayer();
    this.stats = this.createInitialStats();
    this.setupSquareDecor();
    this.initTitleDiorama();
  }

  private loadBestScore(): number {
    try {
      const raw = localStorage.getItem(HIGH_SCORE_KEY);
      const parsed = raw ? Number.parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    } catch {
      return 0;
    }
  }

  private saveBestScore(score: number): void {
    try {
      localStorage.setItem(HIGH_SCORE_KEY, String(score));
    } catch {
      // Ignore storage failures in private browsing
    }
  }

  private createInitialPlayer(): PlayerState {
    return {
      x: BONFIRE_X - 95,
      y: BONFIRE_Y + 35,
      vx: 0,
      vy: 0,
      radius: 21,
      facingAngle: 0,
      walkCycle: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashMaxCooldown: 1.35,
      dashDirX: 1,
      dashDirY: 0,
      invulnTimer: 0,
      kereploCooldown: 0,
      kereploMaxCooldown: 0.34,
      kolompCooldown: 0,
      kolompMaxCooldown: 1.55,
      spiritCharge: 35,
      activeInstrument: 'kereplo',
      instrumentAnimTimer: 0,
      hurtFlash: 0,
      modifiers: createDefaultModifiers(),
      blessings: [],
    };
  }

  private createInitialStats(): RunStats {
    return {
      score: 0,
      bestScore: this.loadBestScore(),
      isNewBest: false,
      combo: 0,
      maxCombo: 0,
      comboTimer: 0,
      perfectBeats: 0,
      goodBeats: 0,
      chainEchoes: 0,
      spiritsBanished: 0,
      actsCleared: 0,
      endlessWave: 1,
    };
  }

  private setupSquareDecor(): void {
    this.braziers = [
      { id: 'brazier_nw', x: 255, y: 195, lit: false, warmth: 0, echoFlash: 0, pulseCooldown: 0 },
      { id: 'brazier_sw', x: 265, y: 545, lit: false, warmth: 0, echoFlash: 0, pulseCooldown: 0 },
      { id: 'brazier_e', x: 875, y: 390, lit: true, warmth: 1, echoFlash: 0, pulseCooldown: 0 },
    ];

    this.blossoms = [];
    const petalColors = ['#ffd6e0', '#fff0b3', '#ffb3c6', '#ffe066', '#e6f5b0'];
    for (let i = 0; i < 65; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 82 + Math.sqrt(i / 65) * 390;
      const bx = BONFIRE_X + Math.cos(a) * r;
      const by = BONFIRE_Y + Math.sin(a) * r * 0.72;
      if (bx > 70 && bx < RIVER_SHORE_X - 45 && by > 65 && by < WORLD_HEIGHT - 65) {
        this.blossoms.push({
          x: bx,
          y: by,
          color: petalColors[i % petalColors.length],
          size: 5 + (i % 4) * 1.8,
          bloom: 0,
          petals: 5 + (i % 2),
          angle: a,
        });
      }
    }
  }

  private initTitleDiorama(): void {
    this.allies = [];
    this.spawnBusoAlly(0.5);
    this.spawnBusoAlly(2.6);
    this.spawnBusoAlly(4.5);
    this.thawProgress = 0.24;
    this.visualThaw = 0.24;
    this.rhythm.reset(102);
  }

  public spawnBusoAlly(preferredAngle?: number): void {
    const idx = this.allies.length;
    const angle = preferredAngle ?? (idx * 2.1 + 0.7) % (Math.PI * 2);
    const orbitRadius = 158 + (idx % 2) * 34;
    const x = clamp(BONFIRE_X + Math.cos(angle) * orbitRadius, 120, RIVER_SHORE_X - 95);
    const y = clamp(BONFIRE_Y + Math.sin(angle) * orbitRadius, 110, WORLD_HEIGHT - 110);
    this.allies.push({
      id: `ally_${idx + 1}`,
      x,
      y,
      homeAngle: angle,
      orbitRadius,
      facingAngle: angle + Math.PI / 2,
      maskVariant: idx % 4,
      walkCycle: idx * 1.3,
      echoFlash: 0,
      echoCooldown: 0,
      bobOffset: idx * 1.7,
    });
  }

  public startNewRun(mode: GameMode): void {
    this.mode = mode;
    this.player = this.createInitialPlayer();
    this.stats = this.createInitialStats();
    this.bonfireHp = this.bonfireMaxHp;
    this.bonfireHitFlash = 0;
    this.bonfireFlareGlow = 0;
    this.enemies = [];
    this.waves = [];
    this.pendingEchoes = [];
    this.chainArcs = [];
    this.frostGusts = [];
    this.emberPatches = [];
    this.particles = [];
    this.footprints = [];
    this.floatingTexts = [];
    this.allies = [];
    this.draftChoices = [];
    this.tutorialStep = mode === 'campaign' ? 0 : -1;
    this.setupSquareDecor();

    // Start with 2 friendly Busó troupe allies so Bell Chains work from Act 1!
    this.spawnBusoAlly(-0.65);
    this.spawnBusoAlly(2.15);

    const firstAct = mode === 'campaign' ? CAMPAIGN_ACTS[0] : generateEndlessAct(1);
    this.beginAct(firstAct);
  }

  private beginAct(act: ActConfig): void {
    this.currentAct = act;
    this.spawnQueue = [...act.queue];
    this.spawnTimer = 0.9;
    this.enemies = [];
    this.frostGusts = [];
    this.pendingEchoes = [];
    this.rhythm.setBpm(act.bpm);
    this.thawProgress = Math.max(this.thawProgress, act.thawStart);
    this.phase = 'act_intro';
    this.actIntroTimer = 2.65;
    this.emitSnapshot();
  }

  public selectBlessing(id: BlessingId): void {
    if (this.phase !== 'draft') return;
    this.player.blessings.push(id);
    applyBlessingToModifiers(this.player.modifiers, id);

    if (id === 'recruit_buso') {
      this.spawnBusoAlly();
      this.addFloatingText(
        BONFIRE_X,
        BONFIRE_Y - 75,
        this.t().feedback.troupeJoined,
        '#ffd166',
        1.2
      );
    } else if (id === 'brazier_ward') {
      for (const b of this.braziers) {
        b.lit = true;
        b.warmth = 1;
        b.echoFlash = 1;
      }
      this.bonfireHp = Math.min(this.bonfireMaxHp, this.bonfireHp + 25);
      this.audio.playBrazierIgnite();
    }

    this.audio.playBonfireFlare();
    // Slight warmth restoration between acts
    this.bonfireHp = Math.min(this.bonfireMaxHp, this.bonfireHp + 14);
    this.player.spiritCharge = Math.min(100, this.player.spiritCharge + 25);

    if (this.mode === 'campaign') {
      const nextIndex = this.currentAct.actNumber; // 1-based -> next index
      const nextAct = CAMPAIGN_ACTS[nextIndex];
      if (nextAct) {
        this.beginAct(nextAct);
      } else {
        this.triggerVictoryBloom();
      }
    } else {
      this.stats.endlessWave += 1;
      this.beginAct(generateEndlessAct(this.stats.endlessWave));
    }
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.emitSnapshot();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.emitSnapshot();
    }
  }

  public returnToTitle(): void {
    this.phase = 'title';
    this.enemies = [];
    this.waves = [];
    this.frostGusts = [];
    this.pendingEchoes = [];
    this.chainArcs = [];
    this.initTitleDiorama();
    this.emitSnapshot();
  }

  public dismissTutorial(): void {
    this.tutorialStep = -1;
    this.emitSnapshot();
  }

  public setLocale(locale: Locale): void {
    this.locale = locale;
    this.emitSnapshot();
  }

  private t() {
    return TRANSLATIONS[this.locale];
  }

  public update(dt: number, input: InputSnapshot): void {
    const clampedDt = Math.min(dt, 0.05);
    this.worldTime += clampedDt;

    // Gentle snow & bonfire ambient particles in all non-paused phases
    if (this.phase !== 'paused' && this.phase !== 'draft') {
      this.spawnAmbientParticles(clampedDt);
      this.updateParticles(clampedDt);
    }

    if (this.phase === 'title') {
      this.rhythm.update(clampedDt);
      this.rhythm.consumeBeatPulse();
      this.updateAllies(clampedDt, true);
      return;
    }

    if (this.phase === 'paused' || this.phase === 'draft' || this.phase === 'victory' || this.phase === 'defeat') {
      if (this.phase === 'paused' && input.pausePressed) {
        this.togglePause();
      }
      return;
    }

    if (this.phase === 'victory_bloom') {
      this.updateVictoryBloom(clampedDt);
      return;
    }

    if (input.pausePressed && (this.phase === 'playing' || this.phase === 'act_intro')) {
      this.togglePause();
      return;
    }

    // Hitstop gives juicy weight on big breaks & resonance
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - clampedDt);
      return;
    }

    // Rhythm beat clock & live folk drumbeat
    this.rhythm.update(clampedDt);
    const beatPulse = this.rhythm.consumeBeatPulse();
    if (beatPulse) {
      const intensity = clamp(
        0.2 + this.thawProgress * 0.55 + Math.min(0.35, this.stats.combo * 0.025),
        0,
        1
      );
      this.audio.playFolkBeat(
        beatPulse.beatIndex,
        beatPulse.measureBeat,
        intensity,
        this.currentAct.isBossAct
      );
    }

    // Decay transient visual timers
    this.screenShake = Math.max(0, this.screenShake - clampedDt * 24);
    this.bonfireHitFlash = Math.max(0, this.bonfireHitFlash - clampedDt * 3);
    this.bonfireFlareGlow = Math.max(0, this.bonfireFlareGlow - clampedDt * 1.4);
    this.visualThaw = lerp(this.visualThaw, this.thawProgress, clampedDt * 2.2);

    if (this.stats.comboTimer > 0) {
      this.stats.comboTimer -= clampedDt;
      if (this.stats.comboTimer <= 0) {
        this.stats.combo = 0;
      }
    }

    // Act intro banner countdown (player can already move & warm up!)
    if (this.phase === 'act_intro') {
      this.actIntroTimer -= clampedDt;
      this.updatePlayer(clampedDt, input);
      this.updateAllies(clampedDt, false);
      this.updateAcousticWaves(clampedDt);
      this.updatePendingEchoes(clampedDt);
      this.updateFloatingTexts(clampedDt);
      if (this.actIntroTimer <= 0) {
        this.phase = 'playing';
        this.emitSnapshot();
      }
      return;
    }

    // Main gameplay step
    this.updatePlayer(clampedDt, input);
    this.updateAllies(clampedDt, false);
    this.updateBraziers(clampedDt);
    this.updateSpawning(clampedDt);
    this.updatePendingEchoes(clampedDt);
    this.updateAcousticWaves(clampedDt);
    this.updateEmberPatches(clampedDt);
    this.updateEnemies(clampedDt);
    this.updateFrostGusts(clampedDt);
    this.updateFloatingTexts(clampedDt);
    this.updateFootprints(clampedDt);
    this.updateBlossoms(clampedDt);

    // Passive spirit regen from lit braziers + bonfire
    const litCount = this.braziers.filter((b) => b.lit).length;
    this.player.spiritCharge = Math.min(
      100,
      this.player.spiritCharge + (1.4 + litCount * 0.65) * this.player.modifiers.tulokChargeMult * clampedDt
    );

    // Check loss condition
    if (this.bonfireHp <= 0) {
      this.bonfireHp = 0;
      this.finalizeScore();
      this.phase = 'defeat';
      this.emitSnapshot();
      return;
    }

    // Check Act completion
    if (this.spawnQueue.length === 0 && this.enemies.length === 0) {
      this.handleActCleared();
    }
  }

  private updateVictoryBloom(dt: number): void {
    this.victoryBloomTimer -= dt;
    this.thawProgress = 1;
    this.visualThaw = lerp(this.visualThaw, 1, dt * 1.8);
    this.bonfireFlareGlow = Math.max(0.6, this.bonfireFlareGlow);
    this.updateAllies(dt, true);
    this.updateBlossoms(dt * 3.5);
    this.updateFloatingTexts(dt);

    // Burst joyful spring petals across Mohács!
    if (Math.random() < 0.7) {
      const petalColors = ['#ffd6e0', '#ffe066', '#ffb3c6', '#fff3c4', '#c5f2b3'];
      this.particles.push({
        x: Math.random() * WORLD_WIDTH,
        y: -12,
        vx: -24 - Math.random() * 40,
        vy: 45 + Math.random() * 55,
        size: 5 + Math.random() * 5,
        color: petalColors[Math.floor(Math.random() * petalColors.length)],
        alpha: 0.95,
        life: 0,
        maxLife: 4.5,
        kind: 'petal',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 4,
      });
    }

    if (this.victoryBloomTimer <= 0) {
      this.finalizeScore();
      this.phase = 'victory';
      this.emitSnapshot();
    }
  }

  private handleActCleared(): void {
    this.audio.playActClear();
    this.stats.actsCleared += 1;
    this.thawProgress = Math.max(this.thawProgress, this.currentAct.thawTarget);
    this.addScore(450 + Math.round(this.bonfireHp * 4));
    this.addFloatingText(
      BONFIRE_X,
      BONFIRE_Y - 90,
      this.t().feedback.waveCleared,
      '#ffe066',
      1.35
    );

    if (this.mode === 'campaign' && this.currentAct.actNumber >= CAMPAIGN_ACTS.length) {
      this.triggerVictoryBloom();
      return;
    }

    this.draftChoices = pickDraftChoices(this.player.blessings, 3);
    if (this.draftChoices.length === 0) {
      // Fallback if all blessings maxed in deep endless
      this.stats.endlessWave += 1;
      this.beginAct(generateEndlessAct(this.stats.endlessWave));
      return;
    }
    this.phase = 'draft';
    this.emitSnapshot();
  }

  private triggerVictoryBloom(): void {
    this.audio.playSpringVictory();
    this.victoryBloomTimer = 4.2;
    this.phase = 'victory_bloom';
    this.bonfireFlareGlow = 1.6;
    this.spawnRingParticles(BONFIRE_X, BONFIRE_Y, 44, '#ffd166', 'gold', 240);
    this.emitSnapshot();
  }

  private finalizeScore(): void {
    if (this.stats.score > this.stats.bestScore) {
      this.stats.bestScore = this.stats.score;
      this.stats.isNewBest = true;
      this.saveBestScore(this.stats.score);
    }
  }

  private updatePlayer(dt: number, input: InputSnapshot): void {
    const p = this.player;
    p.kereploCooldown = Math.max(0, p.kereploCooldown - dt);
    p.kolompCooldown = Math.max(0, p.kolompCooldown - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    p.instrumentAnimTimer = Math.max(0, p.instrumentAnimTimer - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt * 4);

    // Delayed second clack from Horned Willow Mask blessing
    if (this.pendingDoubleClackTimer > 0) {
      this.pendingDoubleClackTimer -= dt;
      if (this.pendingDoubleClackTimer <= 0) {
        this.spawnKereploWave(this.pendingDoubleClackAngle, this.pendingDoubleClackPerfect, 'good', true);
      }
    }

    // Aiming
    if (input.usingMouseAim) {
      p.facingAngle = angleBetween(p.x, p.y, input.aimX, input.aimY);
    } else if (Math.abs(input.moveX) > 0.05 || Math.abs(input.moveY) > 0.05) {
      p.facingAngle = Math.atan2(input.moveY, input.moveX);
    }

    // Dash trigger
    if (input.dashPressed && p.dashCooldown <= 0 && p.dashTimer <= 0) {
      const dx = Math.abs(input.moveX) > 0.05 || Math.abs(input.moveY) > 0.05 ? input.moveX : Math.cos(p.facingAngle);
      const dy = Math.abs(input.moveX) > 0.05 || Math.abs(input.moveY) > 0.05 ? input.moveY : Math.sin(p.facingAngle);
      const len = Math.hypot(dx, dy) || 1;
      p.dashDirX = dx / len;
      p.dashDirY = dy / len;
      p.dashTimer = 0.19;
      p.invulnTimer = 0.28;
      p.dashCooldown = p.dashMaxCooldown * p.modifiers.dashCooldownMult;
      this.audio.playDash();
      this.spawnRingParticles(p.x, p.y, 12, '#e8f1fa', 'snow', 120);
    }

    // Movement velocity
    const baseSpeed = 248 * p.modifiers.moveSpeedMult;
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vx = p.dashDirX * 620;
      p.vy = p.dashDirY * 620;
      if (p.modifiers.dashEmberTrail && Math.random() < 0.7) {
        this.emberPatches.push({
          x: p.x,
          y: p.y,
          radius: 34,
          life: 0,
          maxLife: 2.8,
          tickTimer: 0,
        });
      }
    } else {
      const targetVx = input.moveX * baseSpeed;
      const targetVy = input.moveY * baseSpeed;
      p.vx = lerp(p.vx, targetVx, Math.min(1, dt * 16));
      p.vy = lerp(p.vy, targetVy, Math.min(1, dt * 16));
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Keep inside Mohács Square, away from deep Danube water and cleanly above the bottom instrument dock
    p.x = clamp(p.x, 58, RIVER_SHORE_X - 28);
    p.y = clamp(p.y, 76, WORLD_HEIGHT - 148);

    // Push player gently around central bonfire logs
    const dFire = dist(p.x, p.y, BONFIRE_X, BONFIRE_Y);
    const minFireDist = BONFIRE_RADIUS + p.radius + 4;
    if (dFire < minFireDist && dFire > 0.01) {
      const pushAngle = angleBetween(BONFIRE_X, BONFIRE_Y, p.x, p.y);
      p.x = BONFIRE_X + Math.cos(pushAngle) * minFireDist;
      p.y = BONFIRE_Y + Math.sin(pushAngle) * minFireDist;
    }

    // Walk animation & snowy footprints
    const speedMag = Math.hypot(p.vx, p.vy);
    if (speedMag > 25) {
      p.walkCycle += dt * (speedMag / 26);
      this.footprintTimer += dt * (speedMag / 55);
      if (this.footprintTimer >= 1) {
        this.footprintTimer = 0;
        const moveAng = Math.atan2(p.vy, p.vx);
        const side = this.footprintLeft ? 1 : -1;
        this.footprintLeft = !this.footprintLeft;
        this.footprints.push({
          x: p.x + Math.cos(moveAng + Math.PI / 2) * 7 * side,
          y: p.y + 12 + Math.sin(moveAng + Math.PI / 2) * 5 * side,
          angle: moveAng,
          alpha: 0.42,
          isLeft: this.footprintLeft,
        });
        if (this.footprints.length > 90) this.footprints.shift();
      }
    }

    // Instrument 1: KEREPLŐ (Wooden Clapper)
    if ((input.kereploPressed || input.kereploHeld) && p.kereploCooldown <= 0) {
      this.triggerKereplo();
    }

    // Instrument 2: KOLOMP (Iron Cowbell + Busó Troupe Chain)
    if (input.kolompPressed && p.kolompCooldown <= 0) {
      this.triggerKolomp();
    }

    // Instrument 3: TÜLÖK (Busó War Horn + Solar Bonfire Flare)
    if (input.tulokPressed && p.spiritCharge >= 100) {
      this.triggerTulok();
    }
  }

  private evaluateAndRewardBeat(x: number, y: number): BeatGrade {
    const timing = this.rhythm.evaluateTiming(this.player.modifiers.rhythmWindowMult);
    if (timing.grade === 'perfect') {
      this.stats.perfectBeats += 1;
      this.incrementCombo(1);
      this.player.spiritCharge = Math.min(
        100,
        this.player.spiritCharge + 7.5 * this.player.modifiers.tulokChargeMult
      );
      this.bonfireHp = Math.min(
        this.bonfireMaxHp,
        this.bonfireHp + 0.75 * this.player.modifiers.resonanceWarmthMult
      );
      this.addFloatingText(x, y - 34, this.t().feedback.perfect, '#ffd166', 0.95);
      this.spawnRingParticles(x, y, 8, '#ffd166', 'gold', 95);
    } else if (timing.grade === 'good') {
      this.stats.goodBeats += 1;
      this.player.spiritCharge = Math.min(
        100,
        this.player.spiritCharge + 4 * this.player.modifiers.tulokChargeMult
      );
      this.stats.comboTimer = Math.max(this.stats.comboTimer, 3.2);
    }
    return timing.grade;
  }

  private incrementCombo(amount: number): void {
    this.stats.combo += amount;
    this.stats.comboTimer = 4.6;
    if (this.stats.combo > this.stats.maxCombo) {
      this.stats.maxCombo = this.stats.combo;
    }
  }

  private addScore(basePoints: number): void {
    const mult = 1 + Math.min(2.5, this.stats.combo * 0.08);
    this.stats.score += Math.round(basePoints * mult);
  }

  private triggerKereplo(): void {
    const p = this.player;
    const grade = this.evaluateAndRewardBeat(p.x, p.y);
    const isPerfect = grade === 'perfect';

    p.activeInstrument = 'kereplo';
    p.instrumentAnimTimer = 0.28;
    p.kereploCooldown = p.kereploMaxCooldown * p.modifiers.kereploCooldownMult;

    this.audio.playKereplo(isPerfect);
    this.spawnKereploWave(p.facingAngle, isPerfect, grade, false);

    if (p.modifiers.kereploDoubleClack) {
      this.pendingDoubleClackTimer = 0.11;
      this.pendingDoubleClackAngle = p.facingAngle;
      this.pendingDoubleClackPerfect = isPerfect;
    }

    if (this.tutorialStep === 0) {
      this.tutorialStep = 1;
      this.emitSnapshot();
    }
  }

  private spawnKereploWave(
    angle: number,
    isPerfect: boolean,
    grade: BeatGrade,
    isEchoClack: boolean
  ): void {
    const p = this.player;
    const perfectMult = isPerfect ? 1.55 : grade === 'good' ? 1.18 : 1.0;
    const maxRadius = (isEchoClack ? 195 : 225) * p.modifiers.kereploRangeMult * (isPerfect ? 1.18 : 1);
    const halfAngle = 0.56 + p.modifiers.kereploArcBonus + (isPerfect ? 0.12 : 0);
    const baseDamage = isEchoClack ? 16 : 24;

    this.waves.push({
      id: this.nextEntityId++,
      kind: 'kereplo',
      x: p.x,
      y: p.y,
      angle,
      halfAngle,
      currentRadius: 24,
      maxRadius,
      speed: 780,
      damage: baseDamage * p.modifiers.kereploDamageMult * perfectMult,
      knockback: isPerfect ? 265 : 195,
      isPerfect,
      grade,
      chainDepth: 0,
      life: 0,
      maxLife: 0.42,
      hitEnemyIds: new Set(),
      armorBreak: p.modifiers.kereploArmorBreak && isPerfect,
      revealStalkers: false,
    });
  }

  private triggerKolomp(): void {
    const p = this.player;
    const grade = this.evaluateAndRewardBeat(p.x, p.y);
    const isPerfect = grade === 'perfect';

    p.activeInstrument = 'kolomp';
    p.instrumentAnimTimer = 0.4;
    p.kolompCooldown = p.kolompMaxCooldown;

    const maxRadius = 185 * p.modifiers.kolompRadiusMult * (isPerfect ? 1.24 : 1);
    const damage = 26 * p.modifiers.kolompDamageMult * (isPerfect ? 1.5 : 1);

    this.audio.playKolomp(isPerfect, 0);
    this.addShake(isPerfect ? 6 : 3.5);

    this.waves.push({
      id: this.nextEntityId++,
      kind: 'kolomp',
      x: p.x,
      y: p.y,
      angle: 0,
      halfAngle: Math.PI,
      currentRadius: 18,
      maxRadius,
      speed: 560,
      damage,
      knockback: isPerfect ? 240 : 175,
      isPerfect,
      grade,
      chainDepth: 0,
      life: 0,
      maxLife: 0.44,
      hitEnemyIds: new Set(),
      armorBreak: false,
      revealStalkers: true,
    });

    // Light cold Stone Braziers caught inside the Kolomp ring!
    this.checkBrazierIgnition(p.x, p.y, maxRadius + 24);

    // Trigger signature Busó Troupe & Lit Brazier Bell Chain!
    const visited = new Set<string>(['player']);
    const nextEchoes = findChainResonators(
      p.x,
      p.y,
      maxRadius,
      0,
      isPerfect,
      visited,
      this.allies,
      this.braziers
    );
    if (nextEchoes.length > 0) {
      this.pendingEchoes.push(...nextEchoes);
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.emitSnapshot();
      }
    }
  }

  private triggerTulok(): void {
    const p = this.player;
    const grade = this.evaluateAndRewardBeat(p.x, p.y);
    const isPerfect = grade === 'perfect';

    p.activeInstrument = 'tulok';
    p.instrumentAnimTimer = 0.55;
    p.spiritCharge = 0;

    const nearBonfire = dist(p.x, p.y, BONFIRE_X, BONFIRE_Y) <= 230 || isPerfect;
    this.audio.playTulok(nearBonfire);
    this.addShake(nearBonfire ? 12 : 8);
    this.hitStopTimer = 0.045;

    // Player's sweeping Tülök bass wave
    const maxRadius = nearBonfire ? 340 : 295;
    this.waves.push({
      id: this.nextEntityId++,
      kind: 'tulok',
      x: p.x,
      y: p.y,
      angle: p.facingAngle,
      halfAngle: Math.PI,
      currentRadius: 24,
      maxRadius,
      speed: 690,
      damage: (isPerfect ? 72 : 54) * p.modifiers.kereploDamageMult,
      knockback: 420,
      isPerfect: true,
      grade,
      chainDepth: 0,
      life: 0,
      maxLife: 0.55,
      hitEnemyIds: new Set(),
      armorBreak: true,
      revealStalkers: true,
    });

    this.checkBrazierIgnition(p.x, p.y, maxRadius);

    // Solar Bonfire Flare!
    if (nearBonfire) {
      const healAmount = 14 + p.modifiers.tulokHealBonus;
      this.bonfireHp = Math.min(this.bonfireMaxHp, this.bonfireHp + healAmount);
      this.bonfireFlareGlow = 1.4;
      this.addFloatingText(BONFIRE_X, BONFIRE_Y - 72, this.t().feedback.solarFlare, '#ffbe44', 1.3);
      this.spawnRingParticles(BONFIRE_X, BONFIRE_Y, 28, '#ff944d', 'ember', 210);

      this.waves.push({
        id: this.nextEntityId++,
        kind: 'solar_flare',
        x: BONFIRE_X,
        y: BONFIRE_Y,
        angle: 0,
        halfAngle: Math.PI,
        currentRadius: 42,
        maxRadius: 390,
        speed: 620,
        damage: 46,
        knockback: 380,
        isPerfect: true,
        grade: 'perfect',
        chainDepth: 1,
        life: 0,
        maxLife: 0.65,
        hitEnemyIds: new Set(),
        armorBreak: true,
        revealStalkers: true,
      });

      // Clear enemy frost gusts in the blast!
      this.frostGusts = [];
    }

    // Tülök also ignites a Bell Chain from nearby allies!
    const visited = new Set<string>(['player']);
    const echoes = findChainResonators(
      p.x,
      p.y,
      maxRadius * 0.9,
      0,
      true,
      visited,
      this.allies,
      this.braziers
    );
    this.pendingEchoes.push(...echoes);

    if (this.tutorialStep === 3) {
      this.tutorialStep = -1;
      this.emitSnapshot();
    }
  }

  private checkBrazierIgnition(x: number, y: number, radius: number): void {
    for (const b of this.braziers) {
      if (!b.lit && dist(x, y, b.x, b.y) <= radius) {
        b.lit = true;
        b.warmth = 1;
        b.echoFlash = 1;
        this.audio.playBrazierIgnite();
        this.addScore(150);
        this.bonfireHp = Math.min(this.bonfireMaxHp, this.bonfireHp + 6);
        this.addFloatingText(b.x, b.y - 42, this.t().feedback.brazierLit, '#ffbe44', 1.1);
        this.spawnRingParticles(b.x, b.y, 18, '#ff9f43', 'ember', 150);

        if (this.tutorialStep === 2) {
          this.tutorialStep = 3;
          this.emitSnapshot();
        }
      }
    }
  }

  private updatePendingEchoes(dt: number): void {
    for (let i = this.pendingEchoes.length - 1; i >= 0; i--) {
      const echo = this.pendingEchoes[i];
      echo.delay -= dt;
      if (echo.delay <= 0) {
        this.pendingEchoes.splice(i, 1);
        this.fireChainEcho(echo);
      }
    }

    for (let i = this.chainArcs.length - 1; i >= 0; i--) {
      const arc = this.chainArcs[i];
      arc.life += dt;
      if (arc.life >= arc.maxLife) {
        this.chainArcs.splice(i, 1);
      }
    }
  }

  private fireChainEcho(echo: PendingChainEcho): void {
    const ally = this.allies.find((a) => a.id === echo.resonatorId);
    const brazier = this.braziers.find((b) => b.id === echo.resonatorId);
    const ox = ally ? ally.x : brazier ? brazier.x : echo.toX;
    const oy = ally ? ally.y : brazier ? brazier.y : echo.toY;

    if (ally) {
      ally.echoFlash = 1;
      ally.echoCooldown = 0.85;
    } else if (brazier) {
      brazier.echoFlash = 1;
    }

    this.stats.chainEchoes += 1;
    this.incrementCombo(1);
    this.addScore(80 * echo.chainDepth);
    this.player.spiritCharge = Math.min(
      100,
      this.player.spiritCharge + 6 * this.player.modifiers.tulokChargeMult
    );

    this.audio.playKolomp(true, echo.chainDepth);
    this.chainArcs.push({
      x1: echo.fromX,
      y1: echo.fromY,
      x2: ox,
      y2: oy,
      life: 0,
      maxLife: 0.45,
      chainDepth: echo.chainDepth,
    });

    const maxRadius = (175 + echo.chainDepth * 16) * this.player.modifiers.kolompRadiusMult;
    const damage = (26 + echo.chainDepth * 10) * this.player.modifiers.kolompDamageMult;

    this.waves.push({
      id: this.nextEntityId++,
      kind: 'chain_echo',
      x: ox,
      y: oy,
      angle: 0,
      halfAngle: Math.PI,
      currentRadius: 16,
      maxRadius,
      speed: 580,
      damage,
      knockback: 230,
      isPerfect: true,
      grade: 'perfect',
      chainDepth: echo.chainDepth,
      life: 0,
      maxLife: 0.46,
      hitEnemyIds: new Set(),
      armorBreak: echo.chainDepth >= 2,
      revealStalkers: true,
    });

    this.addFloatingText(
      ox,
      oy - 40,
      `${this.t().feedback.chainEcho} ×${echo.chainDepth + 1}!`,
      '#ffe066',
      1.0 + Math.min(0.35, echo.chainDepth * 0.1)
    );
    this.spawnRingParticles(ox, oy, 14, '#ffd166', 'gold', 150);

    // Light any unlit brazier in the chain's wake!
    this.checkBrazierIgnition(ox, oy, maxRadius);

    // Continue chaining to further Busó Allies or Lit Braziers!
    const next = findChainResonators(
      ox,
      oy,
      maxRadius,
      echo.chainDepth,
      echo.isPerfect,
      echo.visitedIds,
      this.allies,
      this.braziers
    );
    this.pendingEchoes.push(...next);
  }

  private updateAcousticWaves(dt: number): void {
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.life += dt;
      w.currentRadius = Math.min(w.maxRadius, w.currentRadius + w.speed * dt);

      // Deflect enemy frost gusts with strong acoustic waves
      if (w.kind === 'tulok' || w.kind === 'solar_flare' || (w.kind === 'kereplo' && w.isPerfect)) {
        for (let g = this.frostGusts.length - 1; g >= 0; g--) {
          const gust = this.frostGusts[g];
          if (dist(w.x, w.y, gust.x, gust.y) <= w.currentRadius + gust.radius) {
            this.spawnRingParticles(gust.x, gust.y, 7, '#a8e6ff', 'frost', 90);
            this.frostGusts.splice(g, 1);
          }
        }
      }

      for (const enemy of this.enemies) {
        if (enemy.hp <= 0) continue;
        if (!doesWaveHitEnemy(w, enemy)) continue;

        w.hitEnemyIds.add(enemy.id);
        const res = resolveEnemyWaveHit(w, enemy);

        enemy.hp -= res.damageDealt;
        enemy.knockX += res.knockbackX;
        enemy.knockY += res.knockbackY;
        enemy.hitFlash = 1;
        if (res.stunApplied > 0) {
          enemy.stunTimer = Math.max(enemy.stunTimer, res.stunApplied);
        }

        if (res.revealedStalker) {
          this.addFloatingText(enemy.x, enemy.y - 30, this.t().feedback.revealed, '#a8e6ff', 0.95);
        }
        if (res.crackedArmor) {
          this.audio.playFrostShatter();
          this.addFloatingText(enemy.x, enemy.y - 34, this.t().feedback.armorCracked, '#7ce0ff', 1.0);
          this.spawnRingParticles(enemy.x, enemy.y, 14, '#b8f0ff', 'frost', 165);
        }
        if (res.sealBroken) {
          this.audio.playFrostShatter();
          this.audio.playBonfireFlare();
          this.addShake(11);
          this.hitStopTimer = 0.06;
          this.addScore(400);
          this.addFloatingText(enemy.x, enemy.y - 58, this.t().feedback.sealBroken, '#ffd166', 1.3);
          this.spawnRingParticles(enemy.x, enemy.y, 26, '#9be7ff', 'frost', 210);
        }

        // Hit sparks
        this.spawnRingParticles(
          enemy.x,
          enemy.y,
          w.isPerfect ? 8 : 4,
          w.isPerfect ? '#ffd166' : '#9be7ff',
          w.isPerfect ? 'gold' : 'frost',
          115
        );

        if (enemy.hp <= 0) {
          this.handleEnemyDefeated(enemy);
        }
      }

      if (w.life >= w.maxLife) {
        this.waves.splice(i, 1);
      }
    }
  }

  private handleEnemyDefeated(enemy: EnemyEntity): void {
    this.stats.spiritsBanished += 1;
    this.incrementCombo(1);
    this.audio.playFrostShatter();

    const baseScore =
      enemy.kind === 'boss_coffin'
        ? 2500
        : enemy.kind === 'glacier_warden' || enemy.kind === 'blizzard_howler'
          ? 240
          : enemy.kind === 'fog_stalker'
            ? 180
            : 120;
    this.addScore(baseScore);

    this.player.spiritCharge = Math.min(
      100,
      this.player.spiritCharge + (enemy.kind === 'boss_coffin' ? 100 : 8.5) * this.player.modifiers.tulokChargeMult
    );

    // Advance Spring Thaw dynamically per kill!
    const totalExpected = Math.max(1, this.currentAct.queue.length);
    const thawStep = (this.currentAct.thawTarget - this.currentAct.thawStart) / totalExpected;
    this.thawProgress = Math.min(this.currentAct.thawTarget, this.thawProgress + thawStep);

    const count = enemy.kind === 'boss_coffin' ? 45 : 16;
    this.spawnRingParticles(enemy.x, enemy.y, count, '#a5e8ff', 'frost', 175);
    this.spawnRingParticles(enemy.x, enemy.y, Math.round(count * 0.6), '#ffbe44', 'ember', 130);

    // If Boss dies, banish any remaining escort spirits immediately in a shockwave!
    if (enemy.kind === 'boss_coffin') {
      this.spawnQueue = [];
      for (const other of this.enemies) {
        if (other.id !== enemy.id && other.hp > 0) {
          other.hp = 0;
          this.spawnRingParticles(other.x, other.y, 12, '#ffd166', 'gold', 150);
        }
      }
    }
  }

  private updateAllies(dt: number, festiveDance: boolean): void {
    for (const ally of this.allies) {
      ally.echoFlash = Math.max(0, ally.echoFlash - dt * 2.4);
      ally.echoCooldown = Math.max(0, ally.echoCooldown - dt);

      const speed = festiveDance ? 0.45 : 0.24;
      ally.homeAngle += dt * speed;
      const targetX = clamp(
        BONFIRE_X + Math.cos(ally.homeAngle) * ally.orbitRadius,
        105,
        RIVER_SHORE_X - 85
      );
      const targetY = clamp(
        BONFIRE_Y + Math.sin(ally.homeAngle) * ally.orbitRadius * 0.84,
        100,
        WORLD_HEIGHT - 95
      );

      const dx = targetX - ally.x;
      const dy = targetY - ally.y;
      ally.x += dx * Math.min(1, dt * 3.2);
      ally.y += dy * Math.min(1, dt * 3.2);
      ally.facingAngle = Math.atan2(dy, dx);
      ally.walkCycle += dt * (festiveDance ? 6.5 : 4.2);
    }
  }

  private updateBraziers(dt: number): void {
    for (const b of this.braziers) {
      b.echoFlash = Math.max(0, b.echoFlash - dt * 2.4);
      b.warmth = lerp(b.warmth, b.lit ? 1 : 0, dt * 3.5);

      if (b.lit && this.player.modifiers.brazierHeatPulse) {
        b.pulseCooldown -= dt;
        if (b.pulseCooldown <= 0) {
          b.pulseCooldown = 3.2;
          this.waves.push({
            id: this.nextEntityId++,
            kind: 'brazier_pulse',
            x: b.x,
            y: b.y,
            angle: 0,
            halfAngle: Math.PI,
            currentRadius: 16,
            maxRadius: 130,
            speed: 320,
            damage: 14,
            knockback: 120,
            isPerfect: false,
            grade: 'good',
            chainDepth: 0,
            life: 0,
            maxLife: 0.45,
            hitEnemyIds: new Set(),
            armorBreak: false,
            revealStalkers: true,
          });
        }
      }
    }
  }

  private updateEmberPatches(dt: number): void {
    for (let i = this.emberPatches.length - 1; i >= 0; i--) {
      const patch = this.emberPatches[i];
      patch.life += dt;
      patch.tickTimer -= dt;
      if (patch.tickTimer <= 0) {
        patch.tickTimer = 0.35;
        for (const e of this.enemies) {
          if (e.hp > 0 && dist(patch.x, patch.y, e.x, e.y) <= patch.radius + e.radius) {
            e.hp -= 10;
            e.hitFlash = 0.6;
            if (e.hp <= 0) this.handleEnemyDefeated(e);
          }
        }
      }
      if (patch.life >= patch.maxLife) {
        this.emberPatches.splice(i, 1);
      }
    }
  }

  private updateSpawning(dt: number): void {
    if (this.spawnQueue.length === 0) return;

    // For Boss act, keep spawning light escorts while boss is alive if queue drains
    if (this.enemies.length >= this.currentAct.maxConcurrent) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const nextKind = this.spawnQueue.shift();
      if (nextKind) {
        this.spawnEnemy(nextKind);
      }
      this.spawnTimer = this.currentAct.spawnInterval;
    }
  }

  private spawnEnemy(kind: EnemyKind): void {
    // Spawn from Danube riverbank (right) or snowy perimeter streets (top/bottom/left)
    let x = RIVER_SHORE_X + 20;
    let y = BONFIRE_Y;

    if (kind === 'boss_coffin') {
      x = RIVER_SHORE_X - 24;
      y = BONFIRE_Y;
    } else {
      const roll = Math.random();
      if (roll < 0.48) {
        // Danube ice shore
        x = RIVER_SHORE_X + 18;
        y = 110 + Math.random() * (WORLD_HEIGHT - 220);
      } else if (roll < 0.68) {
        // North lane
        x = 90 + Math.random() * (RIVER_SHORE_X - 180);
        y = 26;
      } else if (roll < 0.88) {
        // South lane
        x = 90 + Math.random() * (RIVER_SHORE_X - 180);
        y = WORLD_HEIGHT - 26;
      } else {
        // West alley
        x = 24;
        y = 110 + Math.random() * (WORLD_HEIGHT - 220);
      }
    }

    const waveScale = this.mode === 'endless' ? 1 + (this.stats.endlessWave - 1) * 0.14 : 1;

    const specs: Record<
      EnemyKind,
      { hp: number; speed: number; radius: number; shield: number; cloaked: boolean }
    > = {
      wraith: { hp: 42, speed: 82, radius: 18, shield: 0, cloaked: false },
      fog_stalker: { hp: 50, speed: 94, radius: 19, shield: 0, cloaked: true },
      glacier_warden: { hp: 92, speed: 56, radius: 25, shield: 48, cloaked: false },
      blizzard_howler: { hp: 66, speed: 68, radius: 21, shield: 0, cloaked: false },
      frost_snuffer: { hp: 38, speed: 112, radius: 16, shield: 0, cloaked: false },
      boss_coffin: { hp: 460, speed: 34, radius: 46, shield: 0, cloaked: false },
    };

    const s = specs[kind];
    const entity: EnemyEntity = {
      id: this.nextEntityId++,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      knockX: 0,
      knockY: 0,
      radius: s.radius,
      hp: Math.round(s.hp * waveScale),
      maxHp: Math.round(s.hp * waveScale),
      speed: s.speed,
      facingAngle: angleBetween(x, y, BONFIRE_X, BONFIRE_Y),
      cloaked: s.cloaked,
      revealTimer: 0,
      shieldHp: Math.round(s.shield * waveScale),
      maxShieldHp: Math.round(s.shield * waveScale),
      stunTimer: 0,
      hitFlash: 0,
      attackCooldown: 1.0,
      specialCooldown: 2.8,
      wobblePhase: Math.random() * Math.PI * 2,
    };

    if (kind === 'boss_coffin') {
      const sealHp = Math.round(82 * waveScale);
      entity.bossSeals = [
        { id: 1, angleOffset: 0, orbitDist: 76, hp: sealHp, maxHp: sealHp, exposedTimer: 3.5, hitFlash: 0 },
        { id: 2, angleOffset: (Math.PI * 2) / 3, orbitDist: 76, hp: sealHp, maxHp: sealHp, exposedTimer: 3.5, hitFlash: 0 },
        { id: 3, angleOffset: (Math.PI * 4) / 3, orbitDist: 76, hp: sealHp, maxHp: sealHp, exposedTimer: 3.5, hitFlash: 0 },
      ];
      entity.bossPhase = 1;
      this.addShake(9);
      this.audio.playBonfireHit();
    }

    this.enemies.push(entity);
  }

  private updateEnemies(dt: number): void {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.enemies.splice(i, 1);
        continue;
      }

      e.wobblePhase += dt * 3.1;
      e.hitFlash = Math.max(0, e.hitFlash - dt * 4.5);
      e.attackCooldown = Math.max(0, e.attackCooldown - dt);
      e.specialCooldown = Math.max(0, e.specialCooldown - dt);

      if (e.revealTimer > 0) {
        e.revealTimer -= dt;
        if (e.revealTimer <= 0 && e.kind === 'fog_stalker') {
          e.cloaked = true;
        }
      }

      if (e.bossSeals) {
        for (const seal of e.bossSeals) {
          seal.hitFlash = Math.max(0, seal.hitFlash - dt * 4);
          seal.exposedTimer = Math.max(0, seal.exposedTimer - dt);
        }
      }

      // Apply knockback decay
      e.x += e.knockX * dt;
      e.y += e.knockY * dt;
      e.knockX *= Math.pow(0.03, dt);
      e.knockY *= Math.pow(0.03, dt);

      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
        continue;
      }

      // Target selection
      let targetX = BONFIRE_X;
      let targetY = BONFIRE_Y;

      if (e.kind === 'blizzard_howler') {
        // Howlers prefer to stop at medium range and fire frost gusts at lit braziers or the bonfire
        const litBrazier = this.braziers.find((b) => b.lit);
        const aimX = litBrazier ? litBrazier.x : BONFIRE_X;
        const aimY = litBrazier ? litBrazier.y : BONFIRE_Y;
        const dAim = dist(e.x, e.y, aimX, aimY);
        e.facingAngle = angleBetween(e.x, e.y, aimX, aimY);
        if (dAim > 240) {
          e.vx = Math.cos(e.facingAngle) * e.speed;
          e.vy = Math.sin(e.facingAngle) * e.speed;
          e.x += e.vx * dt;
          e.y += e.vy * dt;
        }
        if (e.specialCooldown <= 0 && dAim < 440) {
          e.specialCooldown = 3.4;
          this.frostGusts.push({
            id: this.nextEntityId++,
            x: e.x,
            y: e.y,
            vx: Math.cos(e.facingAngle) * 185,
            vy: Math.sin(e.facingAngle) * 185,
            radius: 14,
            life: 0,
            maxLife: 3.2,
          });
        }
      } else if (e.kind === 'boss_coffin') {
        // Coffin of Winter advances ominously & periodically releases frost gusts + summons escorts
        const dFire = dist(e.x, e.y, BONFIRE_X, BONFIRE_Y);
        e.facingAngle = angleBetween(e.x, e.y, BONFIRE_X, BONFIRE_Y);
        const sealsLeft = e.bossSeals ? e.bossSeals.filter((s) => s.hp > 0).length : 0;
        const speedBoost = sealsLeft === 0 ? 1.45 : 1.0;
        if (dFire > BONFIRE_RADIUS + e.radius + 10) {
          e.x += Math.cos(e.facingAngle) * e.speed * speedBoost * dt;
          e.y += Math.sin(e.facingAngle) * e.speed * speedBoost * dt;
        }

        if (e.specialCooldown <= 0) {
          e.specialCooldown = sealsLeft === 0 ? 2.6 : 3.6;
          // Radial triple frost gust toward bonfire/player
          for (const spread of [-0.32, 0, 0.32]) {
            const a = e.facingAngle + spread;
            this.frostGusts.push({
              id: this.nextEntityId++,
              x: e.x,
              y: e.y,
              vx: Math.cos(a) * 165,
              vy: Math.sin(a) * 165,
              radius: 15,
              life: 0,
              maxLife: 3.4,
            });
          }
          // Summon an occasional escort if field is quiet
          if (this.enemies.length < 5) {
            this.spawnEnemy(Math.random() < 0.5 ? 'wraith' : 'fog_stalker');
          }
        }
      } else {
        // Wraiths, Fog Stalkers, Glacier Wardens, Frost Snuffers march on the Máglya
        if (e.kind === 'wraith' && dist(e.x, e.y, this.player.x, this.player.y) < 130) {
          targetX = this.player.x;
          targetY = this.player.y;
        }
        const a = angleBetween(e.x, e.y, targetX, targetY);
        e.facingAngle = a;
        const strafe = e.kind === 'fog_stalker' ? Math.sin(e.wobblePhase) * 28 : 0;
        e.vx = Math.cos(a) * e.speed + Math.cos(a + Math.PI / 2) * strafe;
        e.vy = Math.sin(a) * e.speed + Math.sin(a + Math.PI / 2) * strafe;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
      }

      // Soft bounds
      e.x = clamp(e.x, 18, WORLD_WIDTH - 36);
      e.y = clamp(e.y, 24, WORLD_HEIGHT - 24);

      // Contact with Máglya (Bonfire)
      const dBonfire = dist(e.x, e.y, BONFIRE_X, BONFIRE_Y);
      if (dBonfire <= BONFIRE_RADIUS + e.radius + 6 && e.attackCooldown <= 0) {
        const dmg =
          e.kind === 'boss_coffin'
            ? 11
            : e.kind === 'frost_snuffer'
              ? 8
              : e.kind === 'glacier_warden'
                ? 7
                : 4;
        this.damageBonfire(dmg);
        e.attackCooldown = e.kind === 'boss_coffin' ? 1.6 : 1.45;

        // Snuffers sacrifice themselves in an icy blast on impact
        if (e.kind === 'frost_snuffer') {
          e.hp = 0;
          this.spawnRingParticles(e.x, e.y, 16, '#8ce0ff', 'frost', 140);
        } else {
          // Recoil off bonfire flames
          const back = angleBetween(BONFIRE_X, BONFIRE_Y, e.x, e.y);
          e.knockX += Math.cos(back) * 175;
          e.knockY += Math.sin(back) * 175;
        }
      }

      // Contact bump with Player (chills combo & knocks back, never insta-kills!)
      const dPlayer = dist(e.x, e.y, this.player.x, this.player.y);
      if (dPlayer < e.radius + this.player.radius && this.player.invulnTimer <= 0) {
        const pushA = angleBetween(e.x, e.y, this.player.x, this.player.y);
        this.player.vx += Math.cos(pushA) * 240;
        this.player.vy += Math.sin(pushA) * 240;
        this.player.invulnTimer = 0.65;
        this.player.hurtFlash = 1;
        this.stats.combo = Math.max(0, Math.floor(this.stats.combo * 0.5));
        this.addShake(5);
      }
    }
  }

  private damageBonfire(amount: number): void {
    const prev = this.bonfireHp;
    this.bonfireHp = Math.max(0, this.bonfireHp - amount);
    this.bonfireHitFlash = 1;
    this.audio.playBonfireHit();
    this.addShake(6);
    this.spawnRingParticles(BONFIRE_X, BONFIRE_Y, 12, '#8cd8ff', 'frost', 145);

    if (prev > 30 && this.bonfireHp <= 30) {
      this.addFloatingText(BONFIRE_X, BONFIRE_Y - 70, this.t().feedback.bonfireDanger, '#ff6b6b', 1.2);
    }
  }

  private updateFrostGusts(dt: number): void {
    for (let i = this.frostGusts.length - 1; i >= 0; i--) {
      const g = this.frostGusts[i];
      g.life += dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;

      let consumed = false;

      // Extinguish a lit Stone Brazier if hit
      for (const b of this.braziers) {
        if (b.lit && dist(g.x, g.y, b.x, b.y) <= g.radius + 20) {
          b.lit = false;
          b.echoFlash = 1;
          this.spawnRingParticles(b.x, b.y, 14, '#9be7ff', 'frost', 120);
          consumed = true;
          break;
        }
      }

      // Hit Bonfire
      if (!consumed && dist(g.x, g.y, BONFIRE_X, BONFIRE_Y) <= g.radius + BONFIRE_RADIUS) {
        this.damageBonfire(7);
        consumed = true;
      }

      // Hit Player (slows briefly)
      if (!consumed && dist(g.x, g.y, this.player.x, this.player.y) <= g.radius + this.player.radius) {
        if (this.player.invulnTimer <= 0) {
          this.player.hurtFlash = 0.8;
          this.player.invulnTimer = 0.45;
          this.player.vx *= 0.25;
          this.player.vy *= 0.25;
        }
        consumed = true;
      }

      if (consumed || g.life >= g.maxLife) {
        this.frostGusts.splice(i, 1);
      }
    }
  }

  private spawnAmbientParticles(dt: number): void {
    // Rising embers from central Máglya
    const emberChance = 0.35 + (this.bonfireHp / this.bonfireMaxHp) * 0.5;
    if (Math.random() < emberChance * dt * 60) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 24;
      this.particles.push({
        x: BONFIRE_X + Math.cos(angle) * r,
        y: BONFIRE_Y + Math.sin(angle) * r * 0.65 - 10,
        vx: (Math.random() - 0.5) * 32,
        vy: -36 - Math.random() * 58,
        size: 2.2 + Math.random() * 3.4,
        color: Math.random() < 0.5 ? '#ffbe44' : '#ff6b35',
        alpha: 0.95,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.9,
        kind: 'ember',
        rotation: 0,
        vRot: 0,
      });
    }

    // Lit brazier embers
    for (const b of this.braziers) {
      if (b.lit && Math.random() < 0.16 * dt * 60) {
        this.particles.push({
          x: b.x + (Math.random() - 0.5) * 14,
          y: b.y - 10,
          vx: (Math.random() - 0.5) * 18,
          vy: -28 - Math.random() * 32,
          size: 2 + Math.random() * 2.2,
          color: '#ffaa44',
          alpha: 0.9,
          life: 0,
          maxLife: 0.8 + Math.random() * 0.5,
          kind: 'ember',
          rotation: 0,
          vRot: 0,
        });
      }
    }

    // Drifting February snowflakes (fewer as Spring Thaw approaches 100%!)
    const snowRate = Math.max(0.04, 1 - this.visualThaw * 0.95);
    if (Math.random() < snowRate * 0.55 * dt * 60) {
      this.particles.push({
        x: Math.random() * (WORLD_WIDTH + 120),
        y: -10,
        vx: -28 - Math.random() * 35,
        vy: 38 + Math.random() * 44,
        size: 1.6 + Math.random() * 2.6,
        color: '#dceeff',
        alpha: 0.55 + Math.random() * 0.35,
        life: 0,
        maxLife: 6.5,
        kind: 'snow',
        rotation: 0,
        vRot: 0,
      });
    }
  }

  private spawnRingParticles(
    x: number,
    y: number,
    count: number,
    color: string,
    kind: Particle['kind'],
    speed: number
  ): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.45 + Math.random() * 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2.5 + Math.random() * 3.8,
        color,
        alpha: 1,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        kind,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.kind === 'snow' || pt.kind === 'petal') {
        pt.x += (pt.vx + Math.sin(this.worldTime * 2 + i) * 18) * dt;
        pt.y += pt.vy * dt;
      } else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= Math.pow(0.18, dt);
        pt.vy *= Math.pow(0.18, dt);
      }
      pt.rotation += pt.vRot * dt;
      if (pt.life >= pt.maxLife || pt.y > WORLD_HEIGHT + 24 || pt.x < -40) {
        this.particles.splice(i, 1);
      }
    }
    if (this.particles.length > 340) {
      this.particles.splice(0, this.particles.length - 340);
    }
  }

  private updateFootprints(dt: number): void {
    for (let i = this.footprints.length - 1; i >= 0; i--) {
      this.footprints[i].alpha -= dt * 0.045;
      if (this.footprints[i].alpha <= 0) {
        this.footprints.splice(i, 1);
      }
    }
  }

  private updateBlossoms(dt: number): void {
    const thawRadius = 75 + this.visualThaw * 560;
    for (const fl of this.blossoms) {
      const d = dist(fl.x, fl.y, BONFIRE_X, BONFIRE_Y);
      if (d < thawRadius * 0.92 && this.visualThaw > 0.28) {
        fl.bloom = Math.min(1, fl.bloom + dt * 0.85);
      } else {
        fl.bloom = Math.max(0, fl.bloom - dt * 0.4);
      }
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string, scale = 1): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -42,
      text,
      color,
      scale,
      life: 0,
      maxLife: 1.05,
    });
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.y += ft.vy * dt;
      ft.vy *= Math.pow(0.35, dt);
      if (ft.life >= ft.maxLife) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private addShake(amount: number): void {
    if (this.settings.reducedShake) return;
    this.screenShake = Math.min(14, Math.max(this.screenShake, amount));
  }

  public getSnapshot(): GameStateSnapshot {
    const boss = this.enemies.find((e) => e.kind === 'boss_coffin');
    const bossSealsRemaining = boss?.bossSeals
      ? boss.bossSeals.filter((s) => s.hp > 0).length
      : 0;
    const p = this.player;
    const kereploMax = p.kereploMaxCooldown * p.modifiers.kereploCooldownMult;
    const dashMax = p.dashMaxCooldown * p.modifiers.dashCooldownMult;

    return {
      phase: this.phase,
      mode: this.mode,
      actNumber: this.currentAct.actNumber,
      totalActs: CAMPAIGN_ACTS.length,
      bonfireHp: this.bonfireHp,
      bonfireMaxHp: this.bonfireMaxHp,
      thawProgress: this.visualThaw,
      spiritCharge: p.spiritCharge,
      kereploReadyRatio: 1 - clamp(p.kereploCooldown / Math.max(0.01, kereploMax), 0, 1),
      kolompReadyRatio: 1 - clamp(p.kolompCooldown / p.kolompMaxCooldown, 0, 1),
      dashReadyRatio: 1 - clamp(p.dashCooldown / Math.max(0.01, dashMax), 0, 1),
      enemiesRemaining: this.spawnQueue.length + this.enemies.length,
      troupeCount: this.allies.length,
      litBraziers: this.braziers.filter((b) => b.lit).length,
      totalBraziers: this.braziers.length,
      bossHpRatio: boss ? clamp(boss.hp / boss.maxHp, 0, 1) : null,
      bossSealsRemaining,
      bpm: this.rhythm.getBpm(),
      stats: { ...this.stats },
      draftChoices: [...this.draftChoices],
      activeBlessings: [...p.blessings],
      tutorialStep: this.tutorialStep,
      actIntroTimer: this.actIntroTimer,
    };
  }

  private emitSnapshot(): void {
    this.onStateChange?.(this.getSnapshot());
  }
}
