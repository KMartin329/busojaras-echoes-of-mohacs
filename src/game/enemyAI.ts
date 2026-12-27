import { angleBetween, clamp, dist, lerp } from '../engine/math';
import {
  BONFIRE_RADIUS,
  BONFIRE_X,
  BONFIRE_Y,
  BossBeamHazard,
  DIFFICULTY_CONFIGS,
  Difficulty,
  EnemyEntity,
  EnemyKind,
  FrostGustProjectile,
  PickupKind,
  PlayerState,
  RIVER_SHORE_X,
  StoneBrazier,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './types';

export interface EnemyAIContext {
  player: PlayerState;
  braziers: StoneBrazier[];
  enemies: EnemyEntity[];
  difficulty: Difficulty;
  nextId: () => number;
  spawnFrostGust: (gust: FrostGustProjectile) => void;
  spawnBossBeam: (beam: BossBeamHazard) => void;
  spawnEscort: (kind: EnemyKind) => void;
  damageBonfire: (amount: number) => void;
  onPlayerBump: (pushAngle: number) => void;
  onSnufferDetonate: (x: number, y: number) => void;
  onBossPhaseTwo: (boss: EnemyEntity) => void;
  onBossBanishComplete: (boss: EnemyEntity) => void;
  spawnSnufferTrail: (x: number, y: number) => void;
}

const ENEMY_SPECS: Record<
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

export function createEnemyEntity(
  id: number,
  kind: EnemyKind,
  waveScale: number,
  difficulty: Difficulty
): EnemyEntity {
  let x = RIVER_SHORE_X + 20;
  let y = BONFIRE_Y;

  if (kind === 'boss_coffin') {
    x = RIVER_SHORE_X - 18;
    y = BONFIRE_Y;
  } else {
    const roll = Math.random();
    if (roll < 0.48) {
      x = RIVER_SHORE_X + 18;
      y = 110 + Math.random() * (WORLD_HEIGHT - 260);
    } else if (roll < 0.68) {
      x = 90 + Math.random() * (RIVER_SHORE_X - 180);
      y = 26;
    } else if (roll < 0.88) {
      x = 90 + Math.random() * (RIVER_SHORE_X - 180);
      y = WORLD_HEIGHT - 36;
    } else {
      x = 24;
      y = 110 + Math.random() * (WORLD_HEIGHT - 260);
    }
  }

  const diffCfg = DIFFICULTY_CONFIGS[difficulty];
  const s = ENEMY_SPECS[kind];
  const hpScale = waveScale * diffCfg.enemyHpMult;

  const entity: EnemyEntity = {
    id,
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    knockX: 0,
    knockY: 0,
    radius: s.radius,
    hp: Math.max(18, Math.round(s.hp * hpScale)),
    maxHp: Math.max(18, Math.round(s.hp * hpScale)),
    speed: s.speed,
    facingAngle: angleBetween(x, y, BONFIRE_X, BONFIRE_Y),
    cloaked: s.cloaked,
    revealTimer: 0,
    shieldHp: Math.round(s.shield * hpScale),
    maxShieldHp: Math.round(s.shield * hpScale),
    stunTimer: 0,
    hitFlash: 0,
    attackCooldown: 1.0,
    specialCooldown: kind === 'boss_coffin' ? 3.0 : 2.4,
    wobblePhase: Math.random() * Math.PI * 2,
    windupTimer: 0,
    maxWindup: 0.65,
    windupAngle: 0,
    squashX: 1,
    squashY: 1,
  };

  if (kind === 'boss_coffin') {
    const sealHp = Math.round(78 * hpScale);
    entity.bossSeals = [
      { id: 1, angleOffset: 0, orbitDist: 78, hp: sealHp, maxHp: sealHp, exposedTimer: 3.5, hitFlash: 0 },
      {
        id: 2,
        angleOffset: (Math.PI * 2) / 3,
        orbitDist: 78,
        hp: sealHp,
        maxHp: sealHp,
        exposedTimer: 3.5,
        hitFlash: 0,
      },
      {
        id: 3,
        angleOffset: (Math.PI * 4) / 3,
        orbitDist: 78,
        hp: sealHp,
        maxHp: sealHp,
        exposedTimer: 3.5,
        hitFlash: 0,
      },
    ];
    entity.bossPhase = 1;
    entity.bossBanishing = false;
    entity.bossBanishTimer = 0;
  }

  return entity;
}

/**
 * Determines whether a defeated spirit drops a collectible Hungarian carnival treat.
 */
export function rollPickupDrop(kind: EnemyKind, rng = Math.random): PickupKind | null {
  if (kind === 'glacier_warden' || kind === 'blizzard_howler') {
    if (rng() < 0.42) return rng() < 0.65 ? 'fank' : 'willow_log';
  } else if (kind === 'fog_stalker') {
    if (rng() < 0.22) return 'fank';
  } else if (kind === 'wraith' || kind === 'frost_snuffer') {
    if (rng() < 0.08) return 'fank';
  }
  return null;
}

/**
 * Advances all enemy AI, telegraphed attacks, Boss Phase 1/2 transitions, and ceremonial banish.
 */
export function updateEnemyEntities(dt: number, ctx: EnemyAIContext): void {
  const diffCfg = DIFFICULTY_CONFIGS[ctx.difficulty];

  for (let i = ctx.enemies.length - 1; i >= 0; i--) {
    const e = ctx.enemies[i];

    // Ceremonial Boss Banish animation: Coffin flies blazing into the Máglya!
    if (e.bossBanishing) {
      e.bossBanishTimer = (e.bossBanishTimer ?? 0) + dt;
      const t = clamp(e.bossBanishTimer / 1.35, 0, 1);
      e.x = lerp(e.x, BONFIRE_X, dt * 4.5);
      e.y = lerp(e.y, BONFIRE_Y, dt * 4.5);
      e.wobblePhase += dt * 16;
      e.hitFlash = 0.8;
      if (t >= 1) {
        ctx.enemies.splice(i, 1);
        ctx.onBossBanishComplete(e);
      }
      continue;
    }

    if (e.hp <= 0) {
      ctx.enemies.splice(i, 1);
      continue;
    }

    e.wobblePhase += dt * 3.1;
    e.hitFlash = Math.max(0, e.hitFlash - dt * 4.5);
    e.attackCooldown = Math.max(0, e.attackCooldown - dt);
    e.specialCooldown = Math.max(0, e.specialCooldown - dt);
    e.squashX = lerp(e.squashX, 1, Math.min(1, dt * 12));
    e.squashY = lerp(e.squashY, 1, Math.min(1, dt * 12));

    if (e.revealTimer > 0) {
      e.revealTimer -= dt;
      if (e.revealTimer <= 0 && e.kind === 'fog_stalker') {
        e.cloaked = true;
      }
    }

    // Boss seals update & automatic Phase 1 -> Phase 2 transition
    if (e.kind === 'boss_coffin' && e.bossSeals) {
      let sealsAlive = 0;
      for (const seal of e.bossSeals) {
        seal.hitFlash = Math.max(0, seal.hitFlash - dt * 4);
        seal.exposedTimer = Math.max(0, seal.exposedTimer - dt);
        if (seal.hp > 0) sealsAlive += 1;
      }
      if (sealsAlive === 0 && e.bossPhase === 1) {
        e.bossPhase = 2;
        e.specialCooldown = 1.4;
        ctx.onBossPhaseTwo(e);
      }
    }

    // Knockback decay
    e.x += e.knockX * dt;
    e.y += e.knockY * dt;
    e.knockX *= Math.pow(0.03, dt);
    e.knockY *= Math.pow(0.03, dt);

    if (e.stunTimer > 0) {
      e.stunTimer -= dt;
      e.windupTimer = 0;
      continue;
    }

    // Archetype behaviors
    if (e.kind === 'blizzard_howler') {
      const litBrazier = ctx.braziers.find((b) => b.lit);
      const aimX = litBrazier ? litBrazier.x : BONFIRE_X;
      const aimY = litBrazier ? litBrazier.y : BONFIRE_Y;
      const dAim = dist(e.x, e.y, aimX, aimY);
      e.facingAngle = angleBetween(e.x, e.y, aimX, aimY);

      if (e.windupTimer > 0) {
        e.windupTimer -= dt;
        if (e.windupTimer <= 0) {
          ctx.spawnFrostGust({
            id: ctx.nextId(),
            x: e.x,
            y: e.y,
            vx: Math.cos(e.windupAngle) * 190,
            vy: Math.sin(e.windupAngle) * 190,
            radius: 14,
            life: 0,
            maxLife: 3.2,
          });
          e.specialCooldown = 3.2;
        }
      } else {
        if (dAim > 240) {
          e.vx = Math.cos(e.facingAngle) * e.speed;
          e.vy = Math.sin(e.facingAngle) * e.speed;
          e.x += e.vx * dt;
          e.y += e.vy * dt;
        }
        if (e.specialCooldown <= 0 && dAim < 450) {
          e.windupTimer = e.maxWindup;
          e.windupAngle = e.facingAngle;
        }
      }
    } else if (e.kind === 'boss_coffin') {
      const dFire = dist(e.x, e.y, BONFIRE_X, BONFIRE_Y);
      e.facingAngle = angleBetween(e.x, e.y, BONFIRE_X, BONFIRE_Y);
      const isPhase2 = (e.bossPhase ?? 1) >= 2;
      const speedBoost = isPhase2 ? 1.45 : 1.0;

      if (dFire > BONFIRE_RADIUS + e.radius + 14) {
        e.x += Math.cos(e.facingAngle) * e.speed * speedBoost * dt;
        e.y += Math.sin(e.facingAngle) * e.speed * speedBoost * dt;
      }

      if (e.specialCooldown <= 0) {
        if (isPhase2) {
          // Phase 2 signature attack: Telegraphed Sweeping Ice Lance toward the Player!
          e.specialCooldown = 3.2;
          const aimPlayer = angleBetween(e.x, e.y, ctx.player.x, ctx.player.y);
          ctx.spawnBossBeam({
            id: ctx.nextId(),
            x: e.x,
            y: e.y,
            angle: aimPlayer,
            length: 560,
            width: 44,
            telegraphTimer: 0.95,
            maxTelegraph: 0.95,
            activeTimer: 0.55,
            maxActive: 0.55,
            hitPlayer: false,
            hitBonfire: false,
          });
          if (ctx.enemies.length < 4) {
            ctx.spawnEscort('frost_snuffer');
          }
        } else {
          // Phase 1: Triple radial Frost Gusts + escort summon
          e.specialCooldown = 3.6;
          for (const spread of [-0.32, 0, 0.32]) {
            const a = e.facingAngle + spread;
            ctx.spawnFrostGust({
              id: ctx.nextId(),
              x: e.x,
              y: e.y,
              vx: Math.cos(a) * 165,
              vy: Math.sin(a) * 165,
              radius: 15,
              life: 0,
              maxLife: 3.4,
            });
          }
          if (ctx.enemies.length < 5) {
            ctx.spawnEscort(Math.random() < 0.5 ? 'wraith' : 'fog_stalker');
          }
        }
      }
    } else {
      let targetX = BONFIRE_X;
      let targetY = BONFIRE_Y;
      if (e.kind === 'wraith' && dist(e.x, e.y, ctx.player.x, ctx.player.y) < 130) {
        targetX = ctx.player.x;
        targetY = ctx.player.y;
      }
      const a = angleBetween(e.x, e.y, targetX, targetY);
      e.facingAngle = a;
      const strafe = e.kind === 'fog_stalker' ? Math.sin(e.wobblePhase) * 28 : 0;
      e.vx = Math.cos(a) * e.speed + Math.cos(a + Math.PI / 2) * strafe;
      e.vy = Math.sin(a) * e.speed + Math.sin(a + Math.PI / 2) * strafe;
      e.x += e.vx * dt;
      e.y += e.vy * dt;

      if (e.kind === 'frost_snuffer' && Math.random() < 0.45) {
        ctx.spawnSnufferTrail(e.x, e.y);
      }
    }

    e.x = clamp(e.x, 18, WORLD_WIDTH - 36);
    e.y = clamp(e.y, 24, WORLD_HEIGHT - 24);

    // Contact with Máglya (Bonfire)
    const dBonfire = dist(e.x, e.y, BONFIRE_X, BONFIRE_Y);
    if (dBonfire <= BONFIRE_RADIUS + e.radius + 6 && e.attackCooldown <= 0) {
      const baseDmg =
        e.kind === 'boss_coffin'
          ? 11
          : e.kind === 'frost_snuffer'
            ? 8
            : e.kind === 'glacier_warden'
              ? 7
              : 4;
      ctx.damageBonfire(Math.max(2, Math.round(baseDmg * diffCfg.bonfireDamageMult)));
      e.attackCooldown = e.kind === 'boss_coffin' ? 1.65 : 1.45;

      if (e.kind === 'frost_snuffer') {
        e.hp = 0;
        ctx.onSnufferDetonate(e.x, e.y);
      } else {
        const back = angleBetween(BONFIRE_X, BONFIRE_Y, e.x, e.y);
        e.knockX += Math.cos(back) * 180;
        e.knockY += Math.sin(back) * 180;
      }
    }

    // Contact bump with Player
    const dPlayer = dist(e.x, e.y, ctx.player.x, ctx.player.y);
    if (dPlayer < e.radius + ctx.player.radius && ctx.player.invulnTimer <= 0) {
      const pushA = angleBetween(e.x, e.y, ctx.player.x, ctx.player.y);
      ctx.onPlayerBump(pushA);
    }
  }
}
