import { describe, expect, it } from 'vitest';
import { CAMPAIGN_ACTS, generateEndlessAct } from '../data/acts';
import {
  BLESSINGS_CATALOG,
  applyBlessingToModifiers,
  createDefaultModifiers,
  pickDraftChoices,
} from '../data/blessings';
import { isCircleInCone } from '../engine/math';
import { RhythmEngine } from '../engine/rhythm';
import {
  doesWaveHitEnemy,
  findChainResonators,
  isPointInBeamLane,
  resolveEnemyWaveHit,
  resolveKoloLinkSlice,
} from '../game/acoustic';
import { createEnemyEntity, rollPickupDrop, updateEnemyEntities } from '../game/enemyAI';
import { ParticleSystem } from '../game/particles';
import {
  AcousticWave,
  BONFIRE_X,
  BONFIRE_Y,
  BusoAlly,
  DIFFICULTY_CONFIGS,
  EnemyEntity,
  PlayerState,
  StoneBrazier,
} from '../game/types';
import { TRANSLATIONS } from '../i18n/translations';

function makeDummyEnemy(overrides: Partial<EnemyEntity> = {}): EnemyEntity {
  return {
    id: 1,
    kind: 'wraith',
    x: 100,
    y: 0,
    vx: 0,
    vy: 0,
    knockX: 0,
    knockY: 0,
    radius: 18,
    hp: 50,
    maxHp: 50,
    speed: 80,
    facingAngle: Math.PI,
    cloaked: false,
    revealTimer: 0,
    shieldHp: 0,
    maxShieldHp: 0,
    stunTimer: 0,
    hitFlash: 0,
    attackCooldown: 0,
    specialCooldown: 2,
    wobblePhase: 0,
    windupTimer: 0,
    maxWindup: 0.65,
    windupAngle: 0,
    squashX: 1,
    squashY: 1,
    ...overrides,
  };
}

function makeDummyPlayer(): PlayerState {
  return {
    x: 400,
    y: 390,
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
    spiritCharge: 50,
    activeInstrument: 'kereplo',
    instrumentAnimTimer: 0,
    hurtFlash: 0,
    modifiers: createDefaultModifiers(),
    blessings: [],
  };
}

describe('RhythmEngine (Táltos-Dob)', () => {
  it('emits synchronized beat pulses at exact BPM intervals', () => {
    const rhythm = new RhythmEngine();
    rhythm.reset(120);

    rhythm.update(0.01);
    const first = rhythm.consumeBeatPulse();
    expect(first?.beatIndex).toBe(0);
    expect(first?.isDownbeat).toBe(true);

    rhythm.update(0.25);
    expect(rhythm.consumeBeatPulse()).toBeNull();
    expect(rhythm.evaluateTiming().grade).toBe('off');

    rhythm.update(0.25);
    const second = rhythm.consumeBeatPulse();
    expect(second?.beatIndex).toBe(1);
    expect(second?.isDownbeat).toBe(false);
    expect(rhythm.evaluateTiming().grade).toBe('perfect');
  });

  it('expands the Perfect Resonance window with Táltos Heartbeat blessing', () => {
    const rhythm = new RhythmEngine();
    rhythm.reset(120);
    rhythm.update(0.1);
    expect(rhythm.evaluateTiming(1.0).grade).toBe('good');
    expect(rhythm.evaluateTiming(1.4).grade).toBe('perfect');
  });

  it('scales rhythm window and bonfire damage cleanly across Story / Folk / Legend difficulties', () => {
    expect(DIFFICULTY_CONFIGS.story.bonfireDamageMult).toBeLessThan(DIFFICULTY_CONFIGS.folk.bonfireDamageMult);
    expect(DIFFICULTY_CONFIGS.legend.bonfireDamageMult).toBeGreaterThan(DIFFICULTY_CONFIGS.folk.bonfireDamageMult);
    expect(DIFFICULTY_CONFIGS.story.rhythmWindowBonus).toBeGreaterThan(1);
    expect(DIFFICULTY_CONFIGS.legend.scoreMult).toBeGreaterThan(1.2);
  });
});

describe('Acoustic Geometry, Shields & Fog Stalkers', () => {
  it('detects targets cleanly inside directional Kereplő acoustic cone', () => {
    expect(isCircleInCone(0, 0, 0, 0.5, 200, 120, 15, 16)).toBe(true);
    expect(isCircleInCone(0, 0, 0, 0.5, 200, -120, 0, 16)).toBe(false);
    expect(isCircleInCone(0, 0, 0, 0.5, 200, 260, 0, 16)).toBe(false);
  });

  it('mitigates un-resonant damage on cloaked Fog Stalkers and reveals them on Kolomp', () => {
    const stalker = makeDummyEnemy({ kind: 'fog_stalker', cloaked: true });
    const unresonantCone: AcousticWave = {
      id: 9,
      kind: 'kereplo',
      x: 0,
      y: 0,
      angle: 0,
      halfAngle: 0.6,
      currentRadius: 150,
      maxRadius: 220,
      speed: 700,
      damage: 25,
      knockback: 180,
      isPerfect: false,
      grade: 'off',
      chainDepth: 0,
      life: 0.1,
      maxLife: 0.4,
      hitEnemyIds: new Set(),
      armorBreak: false,
      revealStalkers: false,
    };

    const glanced = resolveEnemyWaveHit(unresonantCone, stalker);
    expect(stalker.cloaked).toBe(true);
    expect(glanced.damageDealt).toBeLessThan(10);

    const kolompWave: AcousticWave = {
      ...unresonantCone,
      id: 10,
      kind: 'kolomp',
      halfAngle: Math.PI,
      damage: 30,
      isPerfect: true,
      grade: 'perfect',
      revealStalkers: true,
    };

    expect(doesWaveHitEnemy(kolompWave, stalker)).toBe(true);
    const result = resolveEnemyWaveHit(kolompWave, stalker);
    expect(result.revealedStalker).toBe(true);
    expect(stalker.cloaked).toBe(false);
    expect(result.damageDealt).toBeGreaterThanOrEqual(30);
  });

  it('blocks frontal attacks with Glacier Warden shield but shatters on Resonant Kereplő', () => {
    const warden = makeDummyEnemy({
      kind: 'glacier_warden',
      hp: 92,
      maxHp: 92,
      shieldHp: 48,
      maxShieldHp: 48,
      facingAngle: Math.PI, // Facing left toward origin (0,0)
    });

    const normalHit: AcousticWave = {
      id: 11,
      kind: 'kereplo',
      x: 0,
      y: 0,
      angle: 0,
      halfAngle: 0.6,
      currentRadius: 140,
      maxRadius: 220,
      speed: 700,
      damage: 24,
      knockback: 180,
      isPerfect: false,
      grade: 'off',
      chainDepth: 0,
      life: 0.1,
      maxLife: 0.4,
      hitEnemyIds: new Set(),
      armorBreak: false,
      revealStalkers: false,
    };

    const blocked = resolveEnemyWaveHit(normalHit, warden);
    expect(blocked.crackedArmor).toBe(false);
    expect(warden.shieldHp).toBeGreaterThan(0);

    const resonantHit: AcousticWave = { ...normalHit, id: 12, isPerfect: true, grade: 'perfect' };
    const cracked = resolveEnemyWaveHit(resonantHit, warden);
    expect(cracked.crackedArmor).toBe(true);
    expect(warden.shieldHp).toBe(0);
  });
});

describe('Bell Chains, Kóló Frenzy & Boss Phase 2 Mechanics', () => {
  it('propagates Golden Bell Chains across Busó Allies and Lit Braziers without cycles', () => {
    const allies: BusoAlly[] = [
      {
        id: 'ally_1',
        x: 120,
        y: 0,
        homeAngle: 0,
        orbitRadius: 150,
        facingAngle: 0,
        maskVariant: 0,
        walkCycle: 0,
        echoFlash: 0,
        echoCooldown: 0,
        bobOffset: 0,
      },
      {
        id: 'ally_far',
        x: 700,
        y: 0,
        homeAngle: 2,
        orbitRadius: 150,
        facingAngle: 0,
        maskVariant: 1,
        walkCycle: 0,
        echoFlash: 0,
        echoCooldown: 0,
        bobOffset: 0,
      },
    ];
    const braziers: StoneBrazier[] = [
      { id: 'b1', x: 0, y: 150, lit: true, warmth: 1, echoFlash: 0, pulseCooldown: 0 },
      { id: 'b2', x: 0, y: -120, lit: false, warmth: 0, echoFlash: 0, pulseCooldown: 0 },
    ];

    const visited = new Set<string>(['player']);
    const echoes = findChainResonators(0, 0, 180, 0, true, visited, allies, braziers);
    expect(echoes.map((e) => e.resonatorId).sort()).toEqual(['ally_1', 'b1']);

    const repeat = findChainResonators(0, 0, 180, 1, true, visited, allies, braziers);
    expect(repeat).toHaveLength(0);
  });

  it('slices and reveals enemies crossing active Kóló Frenzy dance ribbons', () => {
    const allies: BusoAlly[] = [
      {
        id: 'a1',
        x: 0,
        y: 0,
        homeAngle: 0,
        orbitRadius: 150,
        facingAngle: 0,
        maskVariant: 0,
        walkCycle: 0,
        echoFlash: 0,
        echoCooldown: 0,
        bobOffset: 0,
      },
      {
        id: 'a2',
        x: 200,
        y: 0,
        homeAngle: Math.PI,
        orbitRadius: 150,
        facingAngle: 0,
        maskVariant: 1,
        walkCycle: 0,
        echoFlash: 0,
        echoCooldown: 0,
        bobOffset: 0,
      },
    ];
    const crossing = makeDummyEnemy({ x: 100, y: 6, hp: 50, cloaked: true });
    const safe = makeDummyEnemy({ id: 2, x: 100, y: 140, hp: 50 });

    const hit = resolveKoloLinkSlice(allies, [crossing, safe], 0.5);
    expect(hit).toHaveLength(1);
    expect(hit[0].id).toBe(crossing.id);
    expect(crossing.hp).toBeLessThan(50);
    expect(crossing.cloaked).toBe(false);
    expect(safe.hp).toBe(50);
  });

  it('detects hits accurately inside Boss Phase 2 Sweeping Ice Lance beam lanes', () => {
    expect(isPointInBeamLane(0, 0, 0, 500, 22, 240, 10, 20)).toBe(true);
    expect(isPointInBeamLane(0, 0, 0, 500, 22, 240, 80, 20)).toBe(false);
    expect(isPointInBeamLane(0, 0, 0, 500, 22, -80, 0, 20)).toBe(false);
  });

  it('transitions Act V Boss from Phase 1 to Phase 2 and fires Ice Beam when all 3 seals break', () => {
    const boss = createEnemyEntity(99, 'boss_coffin', 1, 'folk');
    expect(boss.bossPhase).toBe(1);
    expect(boss.bossSeals).toHaveLength(3);

    // Break all 3 seals
    for (const seal of boss.bossSeals!) {
      seal.hp = 0;
    }

    let phaseTwoFired = false;
    let beamsSpawned = 0;
    const enemies = [boss];

    updateEnemyEntities(0.05, {
      player: makeDummyPlayer(),
      braziers: [],
      enemies,
      difficulty: 'folk',
      nextId: () => 200,
      spawnFrostGust: () => {},
      spawnBossBeam: () => {
        beamsSpawned += 1;
      },
      spawnEscort: () => {},
      damageBonfire: () => {},
      onPlayerBump: () => {},
      onSnufferDetonate: () => {},
      onBossPhaseTwo: () => {
        phaseTwoFired = true;
      },
      onBossBanishComplete: () => {},
      spawnSnufferTrail: () => {},
    });

    expect(phaseTwoFired).toBe(true);
    expect(boss.bossPhase).toBe(2);

    // Advance cooldown so Phase 2 boss fires its telegraphed Ice Lance
    boss.specialCooldown = 0;
    updateEnemyEntities(0.05, {
      player: makeDummyPlayer(),
      braziers: [],
      enemies,
      difficulty: 'folk',
      nextId: () => 201,
      spawnFrostGust: () => {},
      spawnBossBeam: () => {
        beamsSpawned += 1;
      },
      spawnEscort: () => {},
      damageBonfire: () => {},
      onPlayerBump: () => {},
      onSnufferDetonate: () => {},
      onBossPhaseTwo: () => {},
      onBossBanishComplete: () => {},
      spawnSnufferTrail: () => {},
    });

    expect(beamsSpawned).toBe(1);
  });
});

describe('Campaign Acts, Blessings, Drops & EN/HU Localization Parity', () => {
  it('defines 5 escalating Campaign Acts ending with Coffin of Winter boss', () => {
    expect(CAMPAIGN_ACTS).toHaveLength(5);
    expect(CAMPAIGN_ACTS[4].isBossAct).toBe(true);
    expect(CAMPAIGN_ACTS[4].queue).toContain('boss_coffin');
    expect(CAMPAIGN_ACTS[4].bpm).toBeGreaterThan(CAMPAIGN_ACTS[0].bpm);
  });

  it('generates Endless Farsang waves with periodic bosses every 4 waves', () => {
    const wave4 = generateEndlessAct(4);
    expect(wave4.isBossAct).toBe(true);
    expect(wave4.queue[0]).toBe('boss_coffin');
    expect(generateEndlessAct(3).isBossAct).toBe(false);
  });

  it('applies Busó Blessings and respects max stack limits in draft selection', () => {
    const mod = createDefaultModifiers();
    applyBlessingToModifiers(mod, 'willow_mask');
    expect(mod.kereploDoubleClack).toBe(true);
    expect(mod.kereploDamageMult).toBeGreaterThan(1.3);

    const draft = pickDraftChoices(['willow_mask', 'willow_mask'], 3);
    expect(draft).toHaveLength(3);
    expect(draft).not.toContain('willow_mask');
  });

  it('rolls Farsangi Fánk and Willow Log pickup drops for elite spirits', () => {
    expect(rollPickupDrop('glacier_warden', () => 0.1)).toBe('fank');
    expect(rollPickupDrop('glacier_warden', () => 0.9)).toBeNull();
    let step = 0;
    const seq = [0.2, 0.8];
    expect(rollPickupDrop('blizzard_howler', () => seq[step++])).toBe('willow_log');
  });

  it('maintains 100% EN / HU localization parity for all Blessings, Acts, and 8 Codex entries', () => {
    expect(TRANSLATIONS.en.codexEntries).toHaveLength(8);
    expect(TRANSLATIONS.hu.codexEntries).toHaveLength(8);

    const enAuditions = TRANSLATIONS.en.codexEntries.filter((e) => e.auditionId).length;
    const huAuditions = TRANSLATIONS.hu.codexEntries.filter((e) => e.auditionId).length;
    expect(enAuditions).toBe(4);
    expect(huAuditions).toBe(4);

    for (const meta of BLESSINGS_CATALOG) {
      expect(TRANSLATIONS.en.blessings[meta.id]).toBeDefined();
      expect(TRANSLATIONS.hu.blessings[meta.id]).toBeDefined();
    }
    for (let act = 1; act <= 5; act++) {
      expect(TRANSLATIONS.en.acts[act]).toBeDefined();
      expect(TRANSLATIONS.hu.acts[act]).toBeDefined();
    }
  });

  it('exposes and shatters orbiting Coffin of Winter Frost Seals with Kolomp + Kereplő', () => {
    const boss = createEnemyEntity(120, 'boss_coffin', 1, 'folk');
    boss.x = 200;
    boss.y = 0;
    boss.wobblePhase = 0;
    boss.bossSeals![0].exposedTimer = 0;

    const kolompWave: AcousticWave = {
      id: 30,
      kind: 'kolomp',
      x: 200,
      y: 0,
      angle: 0,
      halfAngle: Math.PI,
      currentRadius: 140,
      maxRadius: 185,
      speed: 550,
      damage: 40,
      knockback: 200,
      isPerfect: true,
      grade: 'perfect',
      chainDepth: 0,
      life: 0.1,
      maxLife: 0.4,
      hitEnemyIds: new Set(),
      armorBreak: false,
      revealStalkers: true,
    };

    const res = resolveEnemyWaveHit(kolompWave, boss);
    expect(boss.bossSeals![0].exposedTimer).toBeGreaterThan(5);
    expect(res.sealedHit).toBe(true);
    expect(boss.bossSeals![0].hp).toBeLessThan(boss.bossSeals![0].maxHp);
  });

  it('flies banishing Boss Coffin directly into the central Máglya and triggers completion', () => {
    const boss = createEnemyEntity(121, 'boss_coffin', 1, 'folk');
    boss.bossBanishing = true;
    boss.bossBanishTimer = 0;
    boss.x = 900;
    boss.y = 390;

    let banished = false;
    const enemies = [boss];
    for (let step = 0; step < 32; step++) {
      updateEnemyEntities(0.05, {
        player: makeDummyPlayer(),
        braziers: [],
        enemies,
        difficulty: 'folk',
        nextId: () => 500 + step,
        spawnFrostGust: () => {},
        spawnBossBeam: () => {},
        spawnEscort: () => {},
        damageBonfire: () => {},
        onPlayerBump: () => {},
        onSnufferDetonate: () => {},
        onBossPhaseTwo: () => {},
        onBossBanishComplete: () => {
          banished = true;
        },
        spawnSnufferTrail: () => {},
      });
    }

    expect(banished).toBe(true);
    expect(enemies).toHaveLength(0);
    expect(Math.hypot(boss.x - BONFIRE_X, boss.y - BONFIRE_Y)).toBeLessThan(20);
  });

  it('caps ParticleSystem buffer cleanly and blooms spring flowers inside thawed radius', () => {
    const fx = new ParticleSystem();
    fx.reset();
    for (let i = 0; i < 12; i++) {
      fx.spawnRing(BONFIRE_X, BONFIRE_Y, 45, '#ffd166', 'gold', 120);
    }
    fx.updateParticles(0.016, 1.0);
    expect(fx.particles.length).toBeLessThanOrEqual(360);

    fx.updateBlossoms(1.5, 0.9);
    const bloomed = fx.blossoms.filter((b) => b.bloom > 0.5);
    expect(bloomed.length).toBeGreaterThan(10);
  });

  it('telegraphs Blizzard Howler windup before releasing a Frost Gust', () => {
    const howler = createEnemyEntity(130, 'blizzard_howler', 1, 'folk');
    howler.x = BONFIRE_X + 260;
    howler.y = BONFIRE_Y;
    howler.specialCooldown = 0;

    let gusts = 0;
    const enemies = [howler];
    const runTick = () =>
      updateEnemyEntities(0.2, {
        player: makeDummyPlayer(),
        braziers: [],
        enemies,
        difficulty: 'folk',
        nextId: () => 600,
        spawnFrostGust: () => {
          gusts += 1;
        },
        spawnBossBeam: () => {},
        spawnEscort: () => {},
        damageBonfire: () => {},
        onPlayerBump: () => {},
        onSnufferDetonate: () => {},
        onBossPhaseTwo: () => {},
        onBossBanishComplete: () => {},
        spawnSnufferTrail: () => {},
      });

    runTick(); // Starts windup telegraph — no projectile yet!
    expect(howler.windupTimer).toBeGreaterThan(0);
    expect(gusts).toBe(0);

    for (let i = 0; i < 4; i++) runTick(); // Completes windup and fires!
    expect(gusts).toBe(1);
  });

  it('scales enemy HP across Story, Folk, and Legend difficulties', () => {
    const storyWarden = createEnemyEntity(140, 'glacier_warden', 1, 'story');
    const folkWarden = createEnemyEntity(141, 'glacier_warden', 1, 'folk');
    const legendWarden = createEnemyEntity(142, 'glacier_warden', 1, 'legend');
    expect(storyWarden.maxHp).toBeLessThan(folkWarden.maxHp);
    expect(legendWarden.maxHp).toBeGreaterThan(folkWarden.maxHp);
  });

  it('stacks multiple complementary Busó Blessings cleanly on player modifiers', () => {
    const mod = createDefaultModifiers();
    applyBlessingToModifiers(mod, 'ferry_bell');
    applyBlessingToModifiers(mod, 'sheepskin_bunda');
    applyBlessingToModifiers(mod, 'danube_tulok');
    applyBlessingToModifiers(mod, 'oak_ratchet');
    expect(mod.kolompRadiusMult).toBeGreaterThan(1.3);
    expect(mod.dashEmberTrail).toBe(true);
    expect(mod.tulokHealBonus).toBe(18);
    expect(mod.kereploArmorBreak).toBe(true);
  });
});
