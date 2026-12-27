import { angleBetween, angleDiff, clamp, dist, isCircleInCone } from '../engine/math';
import {
  AcousticWave,
  BusoAlly,
  EnemyEntity,
  PendingChainEcho,
  StoneBrazier,
} from './types';

export interface WaveHitResult {
  damageDealt: number;
  knockbackX: number;
  knockbackY: number;
  crackedArmor: boolean;
  revealedStalker: boolean;
  stunApplied: number;
  sealedHit: boolean;
  sealBroken: boolean;
}

/**
 * Checks whether an expanding acoustic wave reaches a given enemy entity.
 */
export function doesWaveHitEnemy(wave: AcousticWave, enemy: EnemyEntity): boolean {
  if (wave.hitEnemyIds.has(enemy.id) || enemy.bossBanishing) return false;

  if (wave.kind === 'kereplo') {
    return isCircleInCone(
      wave.x,
      wave.y,
      wave.angle,
      wave.halfAngle,
      wave.currentRadius,
      enemy.x,
      enemy.y,
      enemy.radius
    );
  }

  const d = dist(wave.x, wave.y, enemy.x, enemy.y);
  return d <= wave.currentRadius + enemy.radius;
}

/**
 * Resolves acoustic impact on a Winter Spirit, respecting Glacier Warden directional shields,
 * Fog Stalker stealth cloak, and Act V Coffin of Winter Frost Seals.
 */
export function resolveEnemyWaveHit(wave: AcousticWave, enemy: EnemyEntity): WaveHitResult {
  const result: WaveHitResult = {
    damageDealt: 0,
    knockbackX: 0,
    knockbackY: 0,
    crackedArmor: false,
    revealedStalker: false,
    stunApplied: 0,
    sealedHit: false,
    sealBroken: false,
  };

  const hitAngle = angleBetween(wave.x, wave.y, enemy.x, enemy.y);
  const knockMult =
    enemy.kind === 'boss_coffin' ? 0.22 : enemy.kind === 'glacier_warden' ? 0.55 : 1;

  // 1. Fog Stalker cloak reveal!
  if (enemy.cloaked) {
    if (wave.revealStalkers || wave.isPerfect) {
      enemy.cloaked = false;
      enemy.revealTimer = 5.5;
      result.revealedStalker = true;
      result.stunApplied = 0.85;
    } else {
      result.damageDealt = Math.round(wave.damage * 0.2);
      return result;
    }
  }

  // 2. Boss: Coffin of Winter with orbiting Frost Seals
  if (enemy.kind === 'boss_coffin' && enemy.bossSeals) {
    const aliveSeals = enemy.bossSeals.filter((s) => s.hp > 0);
    if (aliveSeals.length > 0) {
      if (wave.revealStalkers || wave.kind === 'tulok' || wave.kind === 'solar_flare') {
        for (const seal of aliveSeals) {
          seal.exposedTimer = Math.max(seal.exposedTimer, 6.5);
          seal.hitFlash = 1;
        }
      }

      let hitAnySeal = false;
      for (const seal of aliveSeals) {
        const sx = enemy.x + Math.cos(enemy.wobblePhase * 0.8 + seal.angleOffset) * seal.orbitDist;
        const sy = enemy.y + Math.sin(enemy.wobblePhase * 0.8 + seal.angleOffset) * seal.orbitDist;
        const sealHit =
          wave.kind === 'kereplo'
            ? isCircleInCone(wave.x, wave.y, wave.angle, wave.halfAngle, wave.currentRadius, sx, sy, 26)
            : dist(wave.x, wave.y, sx, sy) <= wave.currentRadius + 26;

        if (sealHit) {
          hitAnySeal = true;
          const mult = seal.exposedTimer > 0 ? 1.55 : wave.isPerfect ? 1.0 : 0.45;
          const dmg = Math.max(6, Math.round(wave.damage * mult));
          seal.hp = Math.max(0, seal.hp - dmg);
          seal.hitFlash = 1;
          result.damageDealt += dmg;
          result.sealedHit = true;
          if (seal.hp === 0) {
            result.sealBroken = true;
          }
        }
      }

      if (!hitAnySeal) {
        result.damageDealt = Math.round(wave.damage * 0.25);
      }
      result.knockbackX = Math.cos(hitAngle) * wave.knockback * knockMult;
      result.knockbackY = Math.sin(hitAngle) * wave.knockback * knockMult;
      return result;
    }
  }

  // 3. Glacier Warden directional ice shield
  let dmg = wave.damage;
  if (enemy.shieldHp > 0) {
    const incomingFromFront = angleDiff(hitAngle + Math.PI, enemy.facingAngle) < 1.15;
    if (incomingFromFront && wave.kind !== 'solar_flare') {
      const armorDmg =
        wave.armorBreak || wave.kind === 'tulok' || (wave.isPerfect && wave.kind === 'kereplo')
          ? enemy.shieldHp
          : Math.round(dmg * 0.85);
      enemy.shieldHp = Math.max(0, enemy.shieldHp - armorDmg);
      if (enemy.shieldHp === 0) {
        result.crackedArmor = true;
        result.stunApplied = 0.7;
        dmg = Math.round(dmg * 0.85);
      } else {
        dmg = Math.round(dmg * 0.35);
      }
    }
  }

  // 4. Stun application
  if (wave.kind === 'kolomp' || wave.kind === 'chain_echo' || wave.kind === 'kolo_pulse') {
    result.stunApplied = Math.max(result.stunApplied, wave.isPerfect ? 0.65 : 0.4);
  } else if (wave.kind === 'tulok' || wave.kind === 'solar_flare') {
    result.stunApplied = Math.max(result.stunApplied, 0.9);
  }

  result.damageDealt = Math.max(4, Math.round(dmg));
  result.knockbackX = Math.cos(hitAngle) * wave.knockback * knockMult;
  result.knockbackY = Math.sin(hitAngle) * wave.knockback * knockMult;
  return result;
}

/**
 * Finds nearby Busó Troupe Allies and Lit Stone Braziers within resonance range
 * to propagate a cascading Golden Bell Chain without cycles.
 */
export function findChainResonators(
  originX: number,
  originY: number,
  radius: number,
  chainDepth: number,
  isPerfect: boolean,
  visitedIds: Set<string>,
  allies: BusoAlly[],
  braziers: StoneBrazier[]
): PendingChainEcho[] {
  if (chainDepth >= 5) return [];
  const nextEchoes: PendingChainEcho[] = [];
  const chainReach = radius * 1.18;

  for (const ally of allies) {
    if (visitedIds.has(ally.id) || ally.echoCooldown > 0) continue;
    if (dist(originX, originY, ally.x, ally.y) <= chainReach) {
      visitedIds.add(ally.id);
      nextEchoes.push({
        delay: 0.14,
        fromX: originX,
        fromY: originY,
        toX: ally.x,
        toY: ally.y,
        resonatorId: ally.id,
        chainDepth: chainDepth + 1,
        isPerfect,
        visitedIds,
      });
    }
  }

  for (const brazier of braziers) {
    if (!brazier.lit || visitedIds.has(brazier.id)) continue;
    if (dist(originX, originY, brazier.x, brazier.y) <= chainReach) {
      visitedIds.add(brazier.id);
      nextEchoes.push({
        delay: 0.16,
        fromX: originX,
        fromY: originY,
        toX: brazier.x,
        toY: brazier.y,
        resonatorId: brazier.id,
        chainDepth: chainDepth + 1,
        isPerfect,
        visitedIds,
      });
    }
  }

  return nextEchoes;
}

/**
 * Geometry helper for Boss Phase 2 telegraphed Ice Lance beam collision.
 */
export function isPointInBeamLane(
  ox: number,
  oy: number,
  angle: number,
  length: number,
  halfWidth: number,
  px: number,
  py: number,
  targetRadius: number
): boolean {
  const dx = px - ox;
  const dy = py - oy;
  const dirX = Math.cos(angle);
  const dirY = Math.sin(angle);
  const along = dx * dirX + dy * dirY;
  if (along < -targetRadius || along > length + targetRadius) return false;
  const perp = Math.abs(-dx * dirY + dy * dirX);
  return perp <= halfWidth + targetRadius;
}

function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 0.0001) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * vx + (py - ay) * vy) / lenSq, 0, 1);
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

/**
 * During Kóló Circle Frenzy, burning crimson-gold dance ribbons link adjacent Busó Allies
 * and slice/burn any Winter Spirits trying to push through the dance circle!
 */
export function resolveKoloLinkSlice(
  allies: BusoAlly[],
  enemies: EnemyEntity[],
  dt: number
): EnemyEntity[] {
  if (allies.length < 2) return [];
  const sorted = [...allies].sort((a, b) => a.homeAngle - b.homeAngle);
  const sliced: EnemyEntity[] = [];

  for (const enemy of enemies) {
    if (enemy.hp <= 0 || enemy.bossBanishing) continue;
    let touched = false;
    for (let i = 0; i < sorted.length; i++) {
      const a = sorted[i];
      const b = sorted[(i + 1) % sorted.length];
      if (pointToSegmentDist(enemy.x, enemy.y, a.x, a.y, b.x, b.y) <= enemy.radius + 10) {
        touched = true;
        break;
      }
    }
    if (touched) {
      const dps = enemy.kind === 'boss_coffin' ? 22 : 42;
      enemy.hp -= dps * dt;
      enemy.hitFlash = Math.max(enemy.hitFlash, 0.45);
      if (enemy.cloaked) {
        enemy.cloaked = false;
        enemy.revealTimer = 3.5;
      }
      sliced.push(enemy);
    }
  }
  return sliced;
}
