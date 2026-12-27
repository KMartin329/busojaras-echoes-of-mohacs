import { describe, expect, it } from 'vitest';
import { CAMPAIGN_ACTS, generateEndlessAct } from '../data/acts';
import { applyBlessingToModifiers, createDefaultModifiers, pickDraftChoices } from '../data/blessings';
import { isCircleInCone } from '../engine/math';
import { RhythmEngine } from '../engine/rhythm';
import { doesWaveHitEnemy, findChainResonators, resolveEnemyWaveHit } from '../game/acoustic';
import { AcousticWave, BusoAlly, EnemyEntity, StoneBrazier } from '../game/types';

describe('RhythmEngine (Táltos-Dob)', () => {
  it('emits synchronized beat pulses at exact BPM intervals', () => {
    const rhythm = new RhythmEngine();
    rhythm.reset(120); // 0.5s per beat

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
    rhythm.update(0.1); // phase = 0.2 (just outside default 0.17)
    expect(rhythm.evaluateTiming(1.0).grade).toBe('good');
    expect(rhythm.evaluateTiming(1.4).grade).toBe('perfect');
  });
});

describe('Acoustic Geometry & Combat Resolution', () => {
  it('detects targets cleanly inside directional Kereplő acoustic cone', () => {
    expect(isCircleInCone(0, 0, 0, 0.5, 200, 120, 15, 16)).toBe(true);
    expect(isCircleInCone(0, 0, 0, 0.5, 200, -120, 0, 16)).toBe(false);
    expect(isCircleInCone(0, 0, 0, 0.5, 200, 260, 0, 16)).toBe(false);
  });

  it('reveals cloaked Fog Stalkers when struck by Kolomp bell pulse', () => {
    const stalker: EnemyEntity = {
      id: 1,
      kind: 'fog_stalker',
      x: 100,
      y: 0,
      vx: 0,
      vy: 0,
      knockX: 0,
      knockY: 0,
      radius: 19,
      hp: 50,
      maxHp: 50,
      speed: 90,
      facingAngle: Math.PI,
      cloaked: true,
      revealTimer: 0,
      shieldHp: 0,
      maxShieldHp: 0,
      stunTimer: 0,
      hitFlash: 0,
      attackCooldown: 0,
      specialCooldown: 0,
      wobblePhase: 0,
    };

    const kolompWave: AcousticWave = {
      id: 10,
      kind: 'kolomp',
      x: 0,
      y: 0,
      angle: 0,
      halfAngle: Math.PI,
      currentRadius: 140,
      maxRadius: 185,
      speed: 500,
      damage: 30,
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

    expect(doesWaveHitEnemy(kolompWave, stalker)).toBe(true);
    const result = resolveEnemyWaveHit(kolompWave, stalker);
    expect(result.revealedStalker).toBe(true);
    expect(stalker.cloaked).toBe(false);
    expect(result.damageDealt).toBeGreaterThanOrEqual(30);
  });

  it('propagates Golden Bell Chains to Busó Allies and Lit Braziers without repeating', () => {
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
        homeAngle: 0,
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

    // Calling again with same visited set produces no infinite loop
    const repeat = findChainResonators(0, 0, 180, 1, true, visited, allies, braziers);
    expect(repeat).toHaveLength(0);
  });
});

describe('Campaign Acts & Folk Blessings', () => {
  it('defines 5 complete escalating Campaign Acts ending with Coffin of Winter boss', () => {
    expect(CAMPAIGN_ACTS).toHaveLength(5);
    expect(CAMPAIGN_ACTS[4].isBossAct).toBe(true);
    expect(CAMPAIGN_ACTS[4].queue).toContain('boss_coffin');
    expect(CAMPAIGN_ACTS[4].bpm).toBeGreaterThan(CAMPAIGN_ACTS[0].bpm);
  });

  it('generates Endless Farsang waves with periodic bosses', () => {
    const wave4 = generateEndlessAct(4);
    expect(wave4.isBossAct).toBe(true);
    expect(wave4.queue[0]).toBe('boss_coffin');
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
});
