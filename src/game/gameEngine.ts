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
  isPointInBeamLane,
  resolveEnemyWaveHit,
  resolveKoloLinkSlice,
} from './acoustic';
import { createEnemyEntity, rollPickupDrop, updateEnemyEntities } from './enemyAI';
import { ParticleSystem } from './particles';
import {
  AcousticWave,
  BONFIRE_RADIUS,
  BONFIRE_X,
  BONFIRE_Y,
  BlessingId,
  BossBeamHazard,
  BusoAlly,
  ChainArcVisual,
  DIFFICULTY_CONFIGS,
  Difficulty,
  EmberPatch,
  EnemyEntity,
  EnemyKind,
  FrostGustProjectile,
  GameMode,
  GamePhase,
  GameSettings,
  GameStateSnapshot,
  KoloFrenzyState,
  PendingChainEcho,
  PickupEntity,
  PickupKind,
  PlayerState,
  RIVER_SHORE_X,
  RunStats,
  StoneBrazier,
  WORLD_HEIGHT,
} from './types';

const HIGH_SCORE_KEY = 'busojaras_mohacs_best_score_v1';

export class GameEngine {
  public phase: GamePhase = 'title';
  public mode: GameMode = 'campaign';
  public difficulty: Difficulty = 'folk';
  public locale: Locale = 'en';

  public readonly rhythm = new RhythmEngine();
  public readonly audio: FolkAudioEngine;
  public readonly fx = new ParticleSystem();
  public settings: GameSettings = {
    reducedShake:
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true,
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
  public bossBeams: BossBeamHazard[] = [];
  public pickups: PickupEntity[] = [];
  public emberPatches: EmberPatch[] = [];
  public koloFrenzy: KoloFrenzyState = {
    activeTimer: 0,
    maxDuration: 6.5,
    lastTriggerCombo: 0,
  };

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
      // Ignore private browsing storage failures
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
      totalStrikes: 0,
      perfectBeats: 0,
      goodBeats: 0,
      chainEchoes: 0,
      peakChainDepth: 0,
      spiritsBanished: 0,
      fanksCollected: 0,
      koloFrenzies: 0,
      actsCleared: 0,
      endlessWave: 1,
      difficulty: this.difficulty,
    };
  }

  private setupSquareDecor(): void {
    this.braziers = [
      { id: 'brazier_nw', x: 255, y: 195, lit: false, warmth: 0, echoFlash: 0, pulseCooldown: 0 },
      { id: 'brazier_sw', x: 265, y: 540, lit: false, warmth: 0, echoFlash: 0, pulseCooldown: 0 },
      { id: 'brazier_e', x: 875, y: 390, lit: true, warmth: 1, echoFlash: 0, pulseCooldown: 0 },
    ];
    this.fx.initBlossoms();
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

  public setDifficulty(diff: Difficulty): void {
    this.difficulty = diff;
    this.stats.difficulty = diff;
    this.emitSnapshot();
  }

  public spawnBusoAlly(preferredAngle?: number): void {
    const idx = this.allies.length;
    const angle = preferredAngle ?? (idx * 2.1 + 0.7) % (Math.PI * 2);
    const orbitRadius = 156 + (idx % 2) * 34;
    const x = clamp(BONFIRE_X + Math.cos(angle) * orbitRadius, 120, RIVER_SHORE_X - 95);
    const y = clamp(BONFIRE_Y + Math.sin(angle) * orbitRadius, 110, WORLD_HEIGHT - 155);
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
    this.bossBeams = [];
    this.pickups = [];
    this.emberPatches = [];
    this.koloFrenzy = { activeTimer: 0, maxDuration: 6.5, lastTriggerCombo: 0 };
    this.fx.reset();
    this.allies = [];
    this.draftChoices = [];
    this.tutorialStep = mode === 'campaign' ? 0 : -1;
    this.setupSquareDecor();

    // Start with 2 friendly Busó troupe allies so Bell Chains & Kóló work immediately!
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
    this.bossBeams = [];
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
      this.fx.addFloatingText(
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
    this.bonfireHp = Math.min(this.bonfireMaxHp, this.bonfireHp + 14);
    this.player.spiritCharge = Math.min(100, this.player.spiritCharge + 25);

    if (this.mode === 'campaign') {
      const nextAct = CAMPAIGN_ACTS[this.currentAct.actNumber];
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
    this.bossBeams = [];
    this.pickups = [];
    this.pendingEchoes = [];
    this.chainArcs = [];
    this.koloFrenzy.activeTimer = 0;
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

  private getEffectiveRhythmWindow(): number {
    return (
      this.player.modifiers.rhythmWindowMult *
      DIFFICULTY_CONFIGS[this.difficulty].rhythmWindowBonus
    );
  }

  public update(dt: number, input: InputSnapshot): void {
    const clampedDt = Math.min(dt, 0.05);
    this.worldTime += clampedDt;

    const bonfireRatio = this.bonfireHp / this.bonfireMaxHp;

    if (this.phase !== 'paused' && this.phase !== 'draft') {
      this.fx.spawnAmbient(clampedDt, bonfireRatio, this.visualThaw, this.braziers);
      this.fx.updateParticles(clampedDt, this.worldTime);
      this.audio.updateHearthAmbience(
        clampedDt,
        bonfireRatio,
        this.phase === 'playing' || this.phase === 'act_intro' || this.phase === 'title'
      );
    }

    if (this.phase === 'title') {
      this.rhythm.update(clampedDt);
      this.rhythm.consumeBeatPulse();
      this.updateAllies(clampedDt, true);
      return;
    }

    if (
      this.phase === 'paused' ||
      this.phase === 'draft' ||
      this.phase === 'victory' ||
      this.phase === 'defeat'
    ) {
      if (this.phase === 'paused' && input.pausePressed) {
        this.togglePause();
      }
      return;
    }

    if (this.phase === 'victory_bloom') {
      this.updateVictoryBloom(clampedDt);
      return;
    }

    if (input.pausePressed && this.phase === 'playing') {
      this.togglePause();
      return;
    }

    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - clampedDt);
      return;
    }

    // Rhythm beat clock & live adaptive Hungarian folk score
    this.rhythm.update(clampedDt);
    const beatPulse = this.rhythm.consumeBeatPulse();
    const inKolo = this.koloFrenzy.activeTimer > 0;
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
        this.currentAct.isBossAct,
        this.rhythm.getBeatDuration(),
        inKolo
      );

      // During Kóló Frenzy, allies emit mini rhythmic warmth pulses on every downbeat!
      if (inKolo && beatPulse.isDownbeat && this.phase === 'playing') {
        for (const ally of this.allies) {
          ally.echoFlash = 0.85;
          this.waves.push({
            id: this.nextEntityId++,
            kind: 'kolo_pulse',
            x: ally.x,
            y: ally.y,
            angle: 0,
            halfAngle: Math.PI,
            currentRadius: 14,
            maxRadius: 112,
            speed: 440,
            damage: 15,
            knockback: 145,
            isPerfect: true,
            grade: 'perfect',
            chainDepth: 1,
            life: 0,
            maxLife: 0.32,
            hitEnemyIds: new Set(),
            armorBreak: false,
            revealStalkers: true,
          });
        }
      }
    }

    // Decay transient visual timers
    this.screenShake = Math.max(0, this.screenShake - clampedDt * 24);
    this.bonfireHitFlash = Math.max(0, this.bonfireHitFlash - clampedDt * 3);
    this.bonfireFlareGlow = Math.max(0, this.bonfireFlareGlow - clampedDt * 1.4);
    this.visualThaw = lerp(this.visualThaw, this.thawProgress, clampedDt * 2.2);

    if (this.koloFrenzy.activeTimer > 0) {
      this.koloFrenzy.activeTimer = Math.max(0, this.koloFrenzy.activeTimer - clampedDt);
    }

    if (this.stats.comboTimer > 0) {
      this.stats.comboTimer -= clampedDt;
      if (this.stats.comboTimer <= 0) {
        this.stats.combo = 0;
        this.koloFrenzy.lastTriggerCombo = 0;
      }
    }

    // Act intro ribbon (player can already move & warm up)
    if (this.phase === 'act_intro') {
      this.actIntroTimer -= clampedDt;
      this.updatePlayer(clampedDt, input);
      this.updateAllies(clampedDt, false);
      this.updateAcousticWaves(clampedDt);
      this.updatePendingEchoes(clampedDt);
      this.fx.updateFloatingTexts(clampedDt);
      if (this.actIntroTimer <= 0) {
        this.phase = 'playing';
        this.emitSnapshot();
      }
      return;
    }

    // Main gameplay step
    this.updatePlayer(clampedDt, input);
    this.updateAllies(clampedDt, inKolo);
    this.updateBraziers(clampedDt);
    this.updateSpawning(clampedDt);
    this.updatePendingEchoes(clampedDt);
    this.updateAcousticWaves(clampedDt);
    this.updateEmberPatches(clampedDt);
    this.updatePickups(clampedDt);
    this.updateBossBeams(clampedDt);

    // Kóló Frenzy burning dance ribbons slice Winter Spirits crossing the circle!
    if (inKolo) {
      const sliced = resolveKoloLinkSlice(this.allies, this.enemies, clampedDt);
      for (const e of sliced) {
        if (Math.random() < 0.35) {
          this.fx.spawnTrail(e.x, e.y, '#ffd166', 'gold');
        }
        if (e.hp <= 0) {
          this.handleEnemyDefeated(e);
        }
      }
    }

    updateEnemyEntities(clampedDt, {
      player: this.player,
      braziers: this.braziers,
      enemies: this.enemies,
      difficulty: this.difficulty,
      nextId: () => this.nextEntityId++,
      spawnFrostGust: (g) => this.frostGusts.push(g),
      spawnBossBeam: (b) => {
        this.bossBeams.push(b);
        this.audio.playBeamTelegraph();
      },
      spawnEscort: (kind) => this.spawnEnemy(kind),
      damageBonfire: (amt) => this.damageBonfire(amt),
      onPlayerBump: (pushA) => {
        this.player.vx += Math.cos(pushA) * 240;
        this.player.vy += Math.sin(pushA) * 240;
        this.player.invulnTimer = 0.65;
        this.player.hurtFlash = 1;
        this.stats.combo = Math.max(0, Math.floor(this.stats.combo * 0.5));
        this.addShake(5);
      },
      onSnufferDetonate: (x, y) => {
        this.fx.spawnRing(x, y, 16, '#8ce0ff', 'frost', 140);
      },
      onBossPhaseTwo: (boss) => {
        this.audio.playBossPhaseTwo();
        this.addShake(12);
        this.hitStopTimer = 0.06;
        this.fx.spawnRing(boss.x, boss.y, 34, '#7ce0ff', 'frost', 240);
        this.fx.addFloatingText(boss.x, boss.y - 68, this.t().feedback.bossPhaseTwo, '#9be8ff', 1.3);
        this.spawnPickup('fank', clamp(boss.x - 95, 160, RIVER_SHORE_X - 110), boss.y);
      },
      onBossBanishComplete: () => {
        this.bonfireFlareGlow = 1.8;
        this.addShake(14);
        this.audio.playBonfireFlare();
        this.fx.spawnRing(BONFIRE_X, BONFIRE_Y, 55, '#ffd166', 'ember', 280);
        this.handleActCleared();
      },
      spawnSnufferTrail: (x, y) => {
        this.fx.spawnTrail(x, y, '#8ee8ff', 'frost');
      },
    });

    this.updateFrostGusts(clampedDt);
    this.fx.updateFloatingTexts(clampedDt);
    this.fx.updateFootprints(clampedDt);
    this.fx.updateBlossoms(clampedDt, this.visualThaw);

    // Passive spirit regen from lit braziers + bonfire
    const litCount = this.braziers.filter((b) => b.lit).length;
    this.player.spiritCharge = Math.min(
      100,
      this.player.spiritCharge +
        (1.4 + litCount * 0.65) * this.player.modifiers.tulokChargeMult * clampedDt
    );

    if (this.bonfireHp <= 0) {
      this.bonfireHp = 0;
      this.finalizeScore();
      this.phase = 'defeat';
      this.emitSnapshot();
      return;
    }

    if (this.spawnQueue.length === 0 && this.enemies.length === 0) {
      this.handleActCleared();
    }
  }

  private triggerKoloFrenzy(): void {
    const alreadyActive = this.koloFrenzy.activeTimer > 0;
    this.koloFrenzy.activeTimer = this.koloFrenzy.maxDuration;
    if (!alreadyActive) {
      this.stats.koloFrenzies += 1;
      this.audio.playKoloFrenzy();
      this.fx.addFloatingText(
        BONFIRE_X,
        BONFIRE_Y - 82,
        this.t().feedback.koloFrenzy,
        '#ffd166',
        1.35
      );
      this.fx.spawnRing(BONFIRE_X, BONFIRE_Y, 24, '#ffd166', 'gold', 195);
    }
  }

  private spawnPickup(kind: PickupKind, x: number, y: number): void {
    this.pickups.push({
      id: this.nextEntityId++,
      kind,
      x: clamp(x, 85, RIVER_SHORE_X - 55),
      y: clamp(y, 90, WORLD_HEIGHT - 160),
      vx: (Math.random() - 0.5) * 45,
      vy: (Math.random() - 0.5) * 45,
      life: 0,
      maxLife: 13.5,
      bobPhase: Math.random() * Math.PI * 2,
    });
  }

  private updatePickups(dt: number): void {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.life += dt;
      pk.bobPhase += dt * 4.2;
      pk.x += pk.vx * dt;
      pk.y += pk.vy * dt;
      pk.vx *= Math.pow(0.08, dt);
      pk.vy *= Math.pow(0.08, dt);

      // Gentle magnet pull when Busó walks near!
      const d = dist(this.player.x, this.player.y, pk.x, pk.y);
      if (d < 110 && d > 1) {
        const pull = angleBetween(pk.x, pk.y, this.player.x, this.player.y);
        pk.x += Math.cos(pull) * 230 * dt;
        pk.y += Math.sin(pull) * 230 * dt;
      }

      if (d <= this.player.radius + 20) {
        this.collectPickup(pk);
        this.pickups.splice(i, 1);
        continue;
      }

      if (pk.life >= pk.maxLife) {
        this.pickups.splice(i, 1);
      }
    }
  }

  private collectPickup(pk: PickupEntity): void {
    this.audio.playPickup(pk.kind);
    if (pk.kind === 'fank') {
      this.stats.fanksCollected += 1;
      this.bonfireHp = Math.min(this.bonfireMaxHp, this.bonfireHp + 12);
      this.player.spiritCharge = Math.min(100, this.player.spiritCharge + 24);
      this.addScore(150);
      this.fx.addFloatingText(pk.x, pk.y - 26, this.t().feedback.fankPickup, '#ffe066', 1.05);
      this.fx.spawnRing(pk.x, pk.y, 14, '#ffd166', 'gold', 135);
    } else {
      this.bonfireHp = Math.min(this.bonfireMaxHp, this.bonfireHp + 18);
      this.bonfireFlareGlow = Math.max(this.bonfireFlareGlow, 0.9);
      this.thawProgress = Math.min(this.currentAct.thawTarget, this.thawProgress + 0.03);
      this.addScore(180);
      this.fx.addFloatingText(pk.x, pk.y - 26, this.t().feedback.willowLogPickup, '#ff9f43', 1.1);
      this.fx.spawnRing(BONFIRE_X, BONFIRE_Y, 18, '#ff7b3b', 'ember', 165);
    }
  }

  private updateBossBeams(dt: number): void {
    for (let i = this.bossBeams.length - 1; i >= 0; i--) {
      const beam = this.bossBeams[i];
      if (beam.telegraphTimer > 0) {
        beam.telegraphTimer -= dt;
        if (beam.telegraphTimer <= 0) {
          this.audio.playBeamFire();
          this.addShake(8);
        }
      } else {
        beam.activeTimer -= dt;

        // Check active Ice Lance hit against player (invulnerable during Bunda Leap dash!)
        if (
          !beam.hitPlayer &&
          this.player.invulnTimer <= 0 &&
          isPointInBeamLane(
            beam.x,
            beam.y,
            beam.angle,
            beam.length,
            beam.width * 0.5,
            this.player.x,
            this.player.y,
            this.player.radius
          )
        ) {
          beam.hitPlayer = true;
          this.player.invulnTimer = 0.7;
          this.player.hurtFlash = 1;
          this.player.vx += Math.cos(beam.angle) * 320;
          this.player.vy += Math.sin(beam.angle) * 320;
          this.stats.combo = Math.max(0, Math.floor(this.stats.combo * 0.5));
          this.addShake(7);
        }

        // Check beam chilling perimeter braziers
        for (const b of this.braziers) {
          if (
            b.lit &&
            isPointInBeamLane(
              beam.x,
              beam.y,
              beam.angle,
              beam.length,
              beam.width * 0.5,
              b.x,
              b.y,
              18
            )
          ) {
            b.lit = false;
            b.echoFlash = 1;
            this.fx.spawnRing(b.x, b.y, 12, '#9be8ff', 'frost', 120);
          }
        }

        if (beam.activeTimer <= 0) {
          this.bossBeams.splice(i, 1);
        }
      }
    }
  }

  private updateVictoryBloom(dt: number): void {
    this.victoryBloomTimer -= dt;
    this.thawProgress = 1;
    this.visualThaw = lerp(this.visualThaw, 1, dt * 1.8);
    this.bonfireFlareGlow = Math.max(0.65, this.bonfireFlareGlow);
    this.updateAllies(dt, true);
    this.fx.updateBlossoms(dt * 3.5, this.visualThaw);
    this.fx.updateFloatingTexts(dt);

    if (Math.random() < 0.72) {
      this.fx.spawnSpringPetal();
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
    this.fx.addFloatingText(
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
      this.stats.endlessWave += 1;
      this.beginAct(generateEndlessAct(this.stats.endlessWave));
      return;
    }
    this.phase = 'draft';
    this.emitSnapshot();
  }

  private triggerVictoryBloom(): void {
    this.audio.playSpringVictory();
    this.victoryBloomTimer = 4.4;
    this.phase = 'victory_bloom';
    this.bonfireFlareGlow = 1.65;
    this.fx.spawnRing(BONFIRE_X, BONFIRE_Y, 48, '#ffd166', 'gold', 250);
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

    if (this.pendingDoubleClackTimer > 0) {
      this.pendingDoubleClackTimer -= dt;
      if (this.pendingDoubleClackTimer <= 0) {
        this.spawnKereploWave(
          this.pendingDoubleClackAngle,
          this.pendingDoubleClackPerfect,
          'good',
          true
        );
      }
    }

    if (input.usingMouseAim) {
      p.facingAngle = angleBetween(p.x, p.y, input.aimX, input.aimY);
    } else if (Math.abs(input.moveX) > 0.05 || Math.abs(input.moveY) > 0.05) {
      p.facingAngle = Math.atan2(input.moveY, input.moveX);
    }

    if (input.dashPressed && p.dashCooldown <= 0 && p.dashTimer <= 0) {
      const dx =
        Math.abs(input.moveX) > 0.05 || Math.abs(input.moveY) > 0.05
          ? input.moveX
          : Math.cos(p.facingAngle);
      const dy =
        Math.abs(input.moveX) > 0.05 || Math.abs(input.moveY) > 0.05
          ? input.moveY
          : Math.sin(p.facingAngle);
      const len = Math.hypot(dx, dy) || 1;
      p.dashDirX = dx / len;
      p.dashDirY = dy / len;
      p.dashTimer = 0.19;
      p.invulnTimer = 0.32;
      p.dashCooldown = p.dashMaxCooldown * p.modifiers.dashCooldownMult;
      this.audio.playDash();
      this.fx.spawnRing(p.x, p.y, 12, '#e8f1fa', 'snow', 120);
    }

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

    p.x = clamp(p.x, 58, RIVER_SHORE_X - 28);
    p.y = clamp(p.y, 76, WORLD_HEIGHT - 152);

    const dFire = dist(p.x, p.y, BONFIRE_X, BONFIRE_Y);
    const minFireDist = BONFIRE_RADIUS + p.radius + 4;
    if (dFire < minFireDist && dFire > 0.01) {
      const pushAngle = angleBetween(BONFIRE_X, BONFIRE_Y, p.x, p.y);
      p.x = BONFIRE_X + Math.cos(pushAngle) * minFireDist;
      p.y = BONFIRE_Y + Math.sin(pushAngle) * minFireDist;
    }

    const speedMag = Math.hypot(p.vx, p.vy);
    if (speedMag > 25) {
      p.walkCycle += dt * (speedMag / 26);
      this.fx.recordStep(dt, p.x, p.y, p.vx, p.vy);
    }

    if ((input.kereploPressed || input.kereploHeld) && p.kereploCooldown <= 0) {
      this.triggerKereplo();
    }
    if (input.kolompPressed && p.kolompCooldown <= 0) {
      this.triggerKolomp();
    }
    if (input.tulokPressed && p.spiritCharge >= 100) {
      this.triggerTulok();
    }
  }

  private evaluateAndRewardBeat(x: number, y: number): BeatGrade {
    this.stats.totalStrikes += 1;
    const timing = this.rhythm.evaluateTiming(this.getEffectiveRhythmWindow());
    if (timing.grade === 'perfect') {
      this.stats.perfectBeats += 1;
      this.incrementCombo(1);
      this.player.spiritCharge = Math.min(
        100,
        this.player.spiritCharge + 7.5 * this.player.modifiers.tulokChargeMult
      );
      this.bonfireHp = Math.min(
        this.bonfireMaxHp,
        this.bonfireHp + 0.85 * this.player.modifiers.resonanceWarmthMult
      );
      this.fx.addFloatingText(x, y - 34, this.t().feedback.perfect, '#ffd166', 0.95);
      this.fx.spawnRing(x, y, 8, '#ffd166', 'gold', 95);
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
    // Every 10 Combo ignites Kóló Circle Frenzy!
    if (
      this.stats.combo >= 10 &&
      this.stats.combo - this.koloFrenzy.lastTriggerCombo >= 10 &&
      this.phase === 'playing'
    ) {
      this.koloFrenzy.lastTriggerCombo = this.stats.combo;
      this.triggerKoloFrenzy();
    }
  }

  private addScore(basePoints: number): void {
    const comboMult = 1 + Math.min(2.5, this.stats.combo * 0.08);
    const diffMult = DIFFICULTY_CONFIGS[this.difficulty].scoreMult;
    this.stats.score += Math.round(basePoints * comboMult * diffMult);
  }

  private triggerKereplo(): void {
    const p = this.player;
    const grade = this.evaluateAndRewardBeat(p.x, p.y);
    const isPerfect = grade === 'perfect';

    p.activeInstrument = 'kereplo';
    p.instrumentAnimTimer = 0.28;
    p.kereploCooldown = p.kereploMaxCooldown * p.modifiers.kereploCooldownMult;

    this.audio.playKereplo(isPerfect, this.stats.combo);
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
    const maxRadius =
      (isEchoClack ? 195 : 225) * p.modifiers.kereploRangeMult * (isPerfect ? 1.18 : 1);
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

    this.checkBrazierIgnition(p.x, p.y, maxRadius + 24);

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

    if (nearBonfire) {
      const healAmount = 14 + p.modifiers.tulokHealBonus;
      this.bonfireHp = Math.min(this.bonfireMaxHp, this.bonfireHp + healAmount);
      this.bonfireFlareGlow = 1.4;
      this.fx.addFloatingText(
        BONFIRE_X,
        BONFIRE_Y - 72,
        this.t().feedback.solarFlare,
        '#ffbe44',
        1.3
      );
      this.fx.spawnRing(BONFIRE_X, BONFIRE_Y, 28, '#ff944d', 'ember', 210);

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

      this.frostGusts = [];
    }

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
        this.fx.addFloatingText(b.x, b.y - 42, this.t().feedback.brazierLit, '#ffbe44', 1.1);
        this.fx.spawnRing(b.x, b.y, 18, '#ff9f43', 'ember', 150);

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
    if (echo.chainDepth + 1 > this.stats.peakChainDepth) {
      this.stats.peakChainDepth = echo.chainDepth + 1;
    }
    this.incrementCombo(1);
    this.addScore(80 * echo.chainDepth);
    this.player.spiritCharge = Math.min(
      100,
      this.player.spiritCharge + 6 * this.player.modifiers.tulokChargeMult
    );

    // Reaching a 3+ link Bell Chain ignites Kóló Circle Frenzy!
    if (echo.chainDepth >= 2 && this.phase === 'playing') {
      this.triggerKoloFrenzy();
    }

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

    this.fx.addFloatingText(
      ox,
      oy - 40,
      `${this.t().feedback.chainEcho} ×${echo.chainDepth + 1}!`,
      '#ffe066',
      1.0 + Math.min(0.35, echo.chainDepth * 0.1)
    );
    this.fx.spawnRing(ox, oy, 14, '#ffd166', 'gold', 150);

    this.checkBrazierIgnition(ox, oy, maxRadius);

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

      if (w.kind === 'tulok' || w.kind === 'solar_flare' || (w.kind === 'kereplo' && w.isPerfect)) {
        for (let g = this.frostGusts.length - 1; g >= 0; g--) {
          const gust = this.frostGusts[g];
          if (dist(w.x, w.y, gust.x, gust.y) <= w.currentRadius + gust.radius) {
            this.fx.spawnRing(gust.x, gust.y, 7, '#a8e6ff', 'frost', 90);
            this.frostGusts.splice(g, 1);
          }
        }
      }

      for (const enemy of this.enemies) {
        if (enemy.hp <= 0 || enemy.bossBanishing) continue;
        if (!doesWaveHitEnemy(w, enemy)) continue;

        w.hitEnemyIds.add(enemy.id);
        const res = resolveEnemyWaveHit(w, enemy);

        enemy.hp -= res.damageDealt;
        enemy.knockX += res.knockbackX;
        enemy.knockY += res.knockbackY;
        enemy.hitFlash = 1;
        enemy.squashX = 1.24;
        enemy.squashY = 0.8;

        if (res.stunApplied > 0) {
          enemy.stunTimer = Math.max(enemy.stunTimer, res.stunApplied);
        }

        if (res.revealedStalker) {
          this.fx.addFloatingText(enemy.x, enemy.y - 30, this.t().feedback.revealed, '#a8e6ff', 0.95);
        }
        if (res.crackedArmor) {
          this.audio.playFrostShatter();
          this.fx.addFloatingText(enemy.x, enemy.y - 34, this.t().feedback.armorCracked, '#7ce0ff', 1.0);
          this.fx.spawnRing(enemy.x, enemy.y, 14, '#b8f0ff', 'frost', 165);
        }
        if (res.sealBroken) {
          this.audio.playFrostShatter();
          this.audio.playBonfireFlare();
          this.addShake(11);
          this.hitStopTimer = 0.06;
          this.addScore(400);
          this.fx.addFloatingText(enemy.x, enemy.y - 58, this.t().feedback.sealBroken, '#ffd166', 1.3);
          this.fx.spawnRing(enemy.x, enemy.y, 26, '#9be7ff', 'frost', 210);
          this.spawnPickup('willow_log', enemy.x - 50, enemy.y + (Math.random() - 0.5) * 60);
        }

        this.fx.spawnRing(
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
      this.player.spiritCharge +
        (enemy.kind === 'boss_coffin' ? 100 : 8.5) * this.player.modifiers.tulokChargeMult
    );

    const totalExpected = Math.max(1, this.currentAct.queue.length);
    const thawStep = (this.currentAct.thawTarget - this.currentAct.thawStart) / totalExpected;
    this.thawProgress = Math.min(this.currentAct.thawTarget, this.thawProgress + thawStep);

    const count = enemy.kind === 'boss_coffin' ? 45 : 16;
    this.fx.spawnRing(enemy.x, enemy.y, count, '#a5e8ff', 'frost', 175);
    this.fx.spawnRing(enemy.x, enemy.y, Math.round(count * 0.6), '#ffbe44', 'ember', 130);

    // Drop Hungarian Farsangi Fánk / Willow Log treats!
    const drop = rollPickupDrop(enemy.kind);
    if (drop) {
      this.spawnPickup(drop, enemy.x, enemy.y);
    }

    // Ceremonial Boss Banish climax: launch Coffin of Winter directly into the Máglya flames!
    if (enemy.kind === 'boss_coffin' && !enemy.bossBanishing) {
      enemy.hp = 1; // Keep alive for the 1.35s ceremonial flight into the Bonfire
      enemy.bossBanishing = true;
      enemy.bossBanishTimer = 0;
      this.bossBeams = [];
      this.frostGusts = [];
      this.spawnQueue = [];
      this.hitStopTimer = 0.08;
      this.addShake(12);
      this.fx.addFloatingText(
        enemy.x,
        enemy.y - 68,
        this.t().feedback.coffinBanished,
        '#ffd166',
        1.35
      );
      for (const other of this.enemies) {
        if (other.id !== enemy.id && other.hp > 0) {
          other.hp = 0;
          this.fx.spawnRing(other.x, other.y, 12, '#ffd166', 'gold', 150);
        }
      }
    }
  }

  private updateAllies(dt: number, festiveDance: boolean): void {
    const inKolo = this.koloFrenzy.activeTimer > 0;
    for (const ally of this.allies) {
      ally.echoFlash = Math.max(0, ally.echoFlash - dt * 2.4);
      ally.echoCooldown = Math.max(0, ally.echoCooldown - dt);

      const speed = inKolo ? 1.05 : festiveDance ? 0.45 : 0.24;
      ally.homeAngle += dt * speed;
      const targetR = inKolo ? 148 : ally.orbitRadius;
      const targetX = clamp(
        BONFIRE_X + Math.cos(ally.homeAngle) * targetR,
        105,
        RIVER_SHORE_X - 85
      );
      const targetY = clamp(
        BONFIRE_Y + Math.sin(ally.homeAngle) * targetR * 0.84,
        100,
        WORLD_HEIGHT - 155
      );

      const dx = targetX - ally.x;
      const dy = targetY - ally.y;
      ally.x += dx * Math.min(1, dt * 3.6);
      ally.y += dy * Math.min(1, dt * 3.6);
      ally.facingAngle = Math.atan2(dy, dx);
      ally.walkCycle += dt * (inKolo ? 9.5 : festiveDance ? 6.5 : 4.2);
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
          if (e.hp > 0 && !e.bossBanishing && dist(patch.x, patch.y, e.x, e.y) <= patch.radius + e.radius) {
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
    if (this.enemies.length >= this.currentAct.maxConcurrent) return;

    this.spawnTimer -= dt * DIFFICULTY_CONFIGS[this.difficulty].spawnSpeedMult;
    if (this.spawnTimer <= 0) {
      const nextKind = this.spawnQueue.shift();
      if (nextKind) {
        this.spawnEnemy(nextKind);
      }
      this.spawnTimer = this.currentAct.spawnInterval;
    }
  }

  private spawnEnemy(kind: EnemyKind): void {
    const waveScale = this.mode === 'endless' ? 1 + (this.stats.endlessWave - 1) * 0.14 : 1;
    const entity = createEnemyEntity(this.nextEntityId++, kind, waveScale, this.difficulty);
    if (kind === 'boss_coffin') {
      this.addShake(9);
      this.audio.playBonfireHit();
    }
    this.enemies.push(entity);
  }

  private damageBonfire(amount: number): void {
    const prev = this.bonfireHp;
    this.bonfireHp = Math.max(0, this.bonfireHp - amount);
    this.bonfireHitFlash = 1;
    this.audio.playBonfireHit();
    this.addShake(6);
    this.fx.spawnRing(BONFIRE_X, BONFIRE_Y, 12, '#8cd8ff', 'frost', 145);

    if (prev > 30 && this.bonfireHp <= 30) {
      this.fx.addFloatingText(
        BONFIRE_X,
        BONFIRE_Y - 70,
        this.t().feedback.bonfireDanger,
        '#ff6b6b',
        1.2
      );
    }
  }

  private updateFrostGusts(dt: number): void {
    for (let i = this.frostGusts.length - 1; i >= 0; i--) {
      const g = this.frostGusts[i];
      g.life += dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;

      let consumed = false;

      for (const b of this.braziers) {
        if (b.lit && dist(g.x, g.y, b.x, b.y) <= g.radius + 20) {
          b.lit = false;
          b.echoFlash = 1;
          this.fx.spawnRing(b.x, b.y, 14, '#9be7ff', 'frost', 120);
          consumed = true;
          break;
        }
      }

      if (!consumed && dist(g.x, g.y, BONFIRE_X, BONFIRE_Y) <= g.radius + BONFIRE_RADIUS) {
        this.damageBonfire(Math.round(7 * DIFFICULTY_CONFIGS[this.difficulty].bonfireDamageMult));
        consumed = true;
      }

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
    const accuracy =
      this.stats.totalStrikes > 0
        ? Math.round(
            ((this.stats.perfectBeats + this.stats.goodBeats * 0.6) / this.stats.totalStrikes) * 100
          )
        : 100;

    return {
      phase: this.phase,
      mode: this.mode,
      difficulty: this.difficulty,
      actNumber: this.currentAct.actNumber,
      totalActs: CAMPAIGN_ACTS.length,
      bonfireHp: this.bonfireHp,
      bonfireMaxHp: this.bonfireMaxHp,
      thawProgress: this.visualThaw,
      spiritCharge: p.spiritCharge,
      kereploReadyRatio: 1 - clamp(p.kereploCooldown / Math.max(0.01, kereploMax), 0, 1),
      kolompReadyRatio: 1 - clamp(p.kolompCooldown / p.kolompMaxCooldown, 0, 1),
      dashReadyRatio: 1 - clamp(p.dashCooldown / Math.max(0.01, dashMax), 0, 1),
      koloFrenzyRatio: clamp(this.koloFrenzy.activeTimer / this.koloFrenzy.maxDuration, 0, 1),
      enemiesRemaining: this.spawnQueue.length + this.enemies.length,
      troupeCount: this.allies.length,
      litBraziers: this.braziers.filter((b) => b.lit).length,
      totalBraziers: this.braziers.length,
      bossHpRatio: boss ? clamp(boss.hp / boss.maxHp, 0, 1) : null,
      bossSealsRemaining,
      bossPhase: boss?.bossPhase ?? 1,
      bpm: this.rhythm.getBpm(),
      beatPhase: this.rhythm.getBeatPhase(),
      inPerfectWindow:
        this.rhythm.getDistanceToBeat() <= 0.17 * this.getEffectiveRhythmWindow(),
      rhythmAccuracy: clamp(accuracy, 0, 100),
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
