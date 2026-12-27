import { BlessingId, PlayerModifiers } from '../game/types';

export interface BlessingMeta {
  id: BlessingId;
  accentColor: string;
  symbol: string;
  maxStacks: number;
}

export const BLESSINGS_CATALOG: BlessingMeta[] = [
  { id: 'willow_mask', accentColor: '#e05a33', symbol: '🎭', maxStacks: 2 },
  { id: 'ferry_bell', accentColor: '#f5b942', symbol: '🔔', maxStacks: 2 },
  { id: 'danube_tulok', accentColor: '#ff7b3b', symbol: '📯', maxStacks: 2 },
  { id: 'recruit_buso', accentColor: '#e8a848', symbol: '🥁', maxStacks: 3 },
  { id: 'sheepskin_bunda', accentColor: '#d97742', symbol: '🔥', maxStacks: 2 },
  { id: 'taltos_pulse', accentColor: '#ffd166', symbol: '✦', maxStacks: 2 },
  { id: 'brazier_ward', accentColor: '#ff944d', symbol: '🏮', maxStacks: 2 },
  { id: 'oak_ratchet', accentColor: '#c95b2e', symbol: '⚙', maxStacks: 2 },
];

export function createDefaultModifiers(): PlayerModifiers {
  return {
    moveSpeedMult: 1,
    dashCooldownMult: 1,
    dashEmberTrail: false,
    kereploCooldownMult: 1,
    kereploRangeMult: 1,
    kereploArcBonus: 0,
    kereploDamageMult: 1,
    kereploDoubleClack: false,
    kereploArmorBreak: false,
    kolompRadiusMult: 1,
    kolompDamageMult: 1,
    tulokChargeMult: 1,
    tulokHealBonus: 0,
    rhythmWindowMult: 1,
    resonanceWarmthMult: 1,
    brazierHeatPulse: false,
  };
}

export function applyBlessingToModifiers(mod: PlayerModifiers, id: BlessingId): void {
  switch (id) {
    case 'willow_mask':
      mod.kereploDamageMult *= 1.35;
      mod.kereploArcBonus += 0.22;
      mod.kereploRangeMult *= 1.15;
      mod.kereploDoubleClack = true;
      break;
    case 'ferry_bell':
      mod.kolompRadiusMult *= 1.35;
      mod.kolompDamageMult *= 1.45;
      break;
    case 'danube_tulok':
      mod.tulokChargeMult *= 1.4;
      mod.tulokHealBonus += 18;
      break;
    case 'sheepskin_bunda':
      mod.moveSpeedMult *= 1.16;
      mod.dashCooldownMult *= 0.65;
      mod.dashEmberTrail = true;
      break;
    case 'taltos_pulse':
      mod.rhythmWindowMult *= 1.4;
      mod.resonanceWarmthMult *= 2.0;
      break;
    case 'brazier_ward':
      mod.brazierHeatPulse = true;
      break;
    case 'oak_ratchet':
      mod.kereploCooldownMult *= 0.75;
      mod.kereploArmorBreak = true;
      break;
    case 'recruit_buso':
      // Handled directly by spawning a new Busó ally in GameEngine
      break;
  }
}

export function pickDraftChoices(owned: BlessingId[], count = 3): BlessingId[] {
  const counts = new Map<BlessingId, number>();
  for (const id of owned) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  const eligible = BLESSINGS_CATALOG.filter(
    (meta) => (counts.get(meta.id) ?? 0) < meta.maxStacks
  ).map((m) => m.id);

  // Shuffle copy
  const pool = [...eligible];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}
