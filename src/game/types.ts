import { BeatGrade } from '../engine/rhythm';

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 780;
export const RIVER_SHORE_X = 1045;
export const BONFIRE_X = 560;
export const BONFIRE_Y = 390;
export const BONFIRE_RADIUS = 44;

export type GameMode = 'campaign' | 'endless';

export type GamePhase =
  | 'title'
  | 'act_intro'
  | 'playing'
  | 'draft'
  | 'paused'
  | 'victory_bloom'
  | 'victory'
  | 'defeat';

export type EnemyKind =
  | 'wraith'
  | 'fog_stalker'
  | 'glacier_warden'
  | 'blizzard_howler'
  | 'frost_snuffer'
  | 'boss_coffin';

export type BlessingId =
  | 'willow_mask'
  | 'ferry_bell'
  | 'danube_tulok'
  | 'recruit_buso'
  | 'sheepskin_bunda'
  | 'taltos_pulse'
  | 'brazier_ward'
  | 'oak_ratchet';

export interface PlayerModifiers {
  moveSpeedMult: number;
  dashCooldownMult: number;
  dashEmberTrail: boolean;
  kereploCooldownMult: number;
  kereploRangeMult: number;
  kereploArcBonus: number;
  kereploDamageMult: number;
  kereploDoubleClack: boolean;
  kereploArmorBreak: boolean;
  kolompRadiusMult: number;
  kolompDamageMult: number;
  tulokChargeMult: number;
  tulokHealBonus: number;
  rhythmWindowMult: number;
  resonanceWarmthMult: number;
  brazierHeatPulse: boolean;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  facingAngle: number;
  walkCycle: number;
  dashTimer: number;
  dashCooldown: number;
  dashMaxCooldown: number;
  dashDirX: number;
  dashDirY: number;
  invulnTimer: number;
  kereploCooldown: number;
  kereploMaxCooldown: number;
  kolompCooldown: number;
  kolompMaxCooldown: number;
  spiritCharge: number; // 0..100 for Tülök
  activeInstrument: 'kereplo' | 'kolomp' | 'tulok';
  instrumentAnimTimer: number;
  hurtFlash: number;
  modifiers: PlayerModifiers;
  blessings: BlessingId[];
}

export interface BusoAlly {
  id: string;
  x: number;
  y: number;
  homeAngle: number;
  orbitRadius: number;
  facingAngle: number;
  maskVariant: number;
  walkCycle: number;
  echoFlash: number;
  echoCooldown: number;
  bobOffset: number;
}

export interface StoneBrazier {
  id: string;
  x: number;
  y: number;
  lit: boolean;
  warmth: number; // 0..1
  echoFlash: number;
  pulseCooldown: number;
}

export interface BossSeal {
  id: number;
  angleOffset: number;
  orbitDist: number;
  hp: number;
  maxHp: number;
  exposedTimer: number; // Revealed by Kolomp or Resonance
  hitFlash: number;
}

export interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  knockX: number;
  knockY: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  facingAngle: number;
  cloaked: boolean;
  revealTimer: number;
  shieldHp: number;
  maxShieldHp: number;
  stunTimer: number;
  hitFlash: number;
  attackCooldown: number;
  specialCooldown: number;
  wobblePhase: number;
  bossSeals?: BossSeal[];
  bossPhase?: number;
}

export type WaveKind = 'kereplo' | 'kolomp' | 'chain_echo' | 'tulok' | 'solar_flare' | 'brazier_pulse';

export interface AcousticWave {
  id: number;
  kind: WaveKind;
  x: number;
  y: number;
  angle: number;
  halfAngle: number;
  currentRadius: number;
  maxRadius: number;
  speed: number;
  damage: number;
  knockback: number;
  isPerfect: boolean;
  grade: BeatGrade;
  chainDepth: number;
  life: number;
  maxLife: number;
  hitEnemyIds: Set<number>;
  armorBreak: boolean;
  revealStalkers: boolean;
}

export interface PendingChainEcho {
  delay: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  resonatorId: string;
  chainDepth: number;
  isPerfect: boolean;
  visitedIds: Set<string>;
}

export interface ChainArcVisual {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  chainDepth: number;
}

export interface FrostGustProjectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface EmberPatch {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  tickTimer: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'ember' | 'snow' | 'frost' | 'gold' | 'smoke' | 'petal' | 'spark';
  rotation: number;
  vRot: number;
}

export interface Footprint {
  x: number;
  y: number;
  angle: number;
  alpha: number;
  isLeft: boolean;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface SpringBlossom {
  x: number;
  y: number;
  color: string;
  size: number;
  bloom: number; // 0..1
  petals: number;
  angle: number;
}

export interface RunStats {
  score: number;
  bestScore: number;
  isNewBest: boolean;
  combo: number;
  maxCombo: number;
  comboTimer: number;
  perfectBeats: number;
  goodBeats: number;
  chainEchoes: number;
  spiritsBanished: number;
  actsCleared: number;
  endlessWave: number;
}

export interface GameSettings {
  reducedShake: boolean;
  showBeatGuide: boolean;
}

export interface GameStateSnapshot {
  phase: GamePhase;
  mode: GameMode;
  actNumber: number;
  totalActs: number;
  bonfireHp: number;
  bonfireMaxHp: number;
  thawProgress: number; // 0..1
  spiritCharge: number; // 0..100
  kereploReadyRatio: number; // 0..1
  kolompReadyRatio: number; // 0..1
  dashReadyRatio: number; // 0..1
  enemiesRemaining: number;
  troupeCount: number;
  litBraziers: number;
  totalBraziers: number;
  bossHpRatio: number | null;
  bossSealsRemaining: number;
  bpm: number;
  stats: RunStats;
  draftChoices: BlessingId[];
  activeBlessings: BlessingId[];
  tutorialStep: number; // 0..3, -1 when dismissed/done
  actIntroTimer: number;
}
