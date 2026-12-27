import { EnemyKind } from '../game/types';

export interface SpawnEntry {
  kind: EnemyKind;
  count: number;
  delayBetween: number;
}

export interface ActConfig {
  actNumber: number;
  bpm: number;
  spawnInterval: number;
  maxConcurrent: number;
  thawStart: number;
  thawTarget: number;
  isBossAct: boolean;
  queue: EnemyKind[];
}

function expandPool(entries: Array<[EnemyKind, number]>): EnemyKind[] {
  const result: EnemyKind[] = [];
  // Interleave entries cleanly for varied combat pacing
  const remaining = entries.map(([kind, count]) => ({ kind, count }));
  let hasMore = true;
  while (hasMore) {
    hasMore = false;
    for (const item of remaining) {
      if (item.count > 0) {
        result.push(item.kind);
        item.count -= 1;
        if (item.count > 0) hasMore = true;
      }
    }
  }
  return result;
}

export const CAMPAIGN_ACTS: ActConfig[] = [
  {
    actNumber: 1,
    bpm: 104,
    spawnInterval: 1.85,
    maxConcurrent: 6,
    thawStart: 0.04,
    thawTarget: 0.22,
    isBossAct: false,
    queue: expandPool([
      ['wraith', 11],
      ['frost_snuffer', 3],
    ]),
  },
  {
    actNumber: 2,
    bpm: 110,
    spawnInterval: 1.65,
    maxConcurrent: 7,
    thawStart: 0.22,
    thawTarget: 0.42,
    isBossAct: false,
    queue: expandPool([
      ['wraith', 9],
      ['fog_stalker', 6],
      ['frost_snuffer', 3],
    ]),
  },
  {
    actNumber: 3,
    bpm: 114,
    spawnInterval: 1.55,
    maxConcurrent: 8,
    thawStart: 0.42,
    thawTarget: 0.62,
    isBossAct: false,
    queue: expandPool([
      ['wraith', 8],
      ['glacier_warden', 5],
      ['fog_stalker', 4],
      ['frost_snuffer', 4],
    ]),
  },
  {
    actNumber: 4,
    bpm: 118,
    spawnInterval: 1.4,
    maxConcurrent: 9,
    thawStart: 0.62,
    thawTarget: 0.8,
    isBossAct: false,
    queue: expandPool([
      ['wraith', 8],
      ['blizzard_howler', 5],
      ['glacier_warden', 5],
      ['fog_stalker', 5],
      ['frost_snuffer', 3],
    ]),
  },
  {
    actNumber: 5,
    bpm: 122,
    spawnInterval: 2.8,
    maxConcurrent: 8,
    thawStart: 0.8,
    thawTarget: 1.0,
    isBossAct: true,
    queue: ['boss_coffin', 'wraith', 'fog_stalker', 'glacier_warden', 'frost_snuffer', 'blizzard_howler'],
  },
];

export function generateEndlessAct(waveNumber: number): ActConfig {
  const isBossWave = waveNumber > 0 && waveNumber % 4 === 0;
  const bpm = Math.min(132, 108 + waveNumber * 2);
  const wraiths = 7 + Math.min(10, waveNumber * 2);
  const stalkers = waveNumber >= 2 ? 3 + Math.min(6, waveNumber) : 0;
  const wardens = waveNumber >= 2 ? 2 + Math.min(6, Math.floor(waveNumber * 0.8)) : 0;
  const howlers = waveNumber >= 3 ? 2 + Math.min(5, Math.floor(waveNumber * 0.7)) : 0;
  const snuffers = 2 + Math.min(5, Math.floor(waveNumber * 0.6));

  const pool = expandPool([
    ['wraith', wraiths],
    ['fog_stalker', stalkers],
    ['glacier_warden', wardens],
    ['blizzard_howler', howlers],
    ['frost_snuffer', snuffers],
  ]);

  if (isBossWave) {
    pool.unshift('boss_coffin');
  }

  return {
    actNumber: waveNumber,
    bpm,
    spawnInterval: Math.max(0.85, 1.65 - waveNumber * 0.08),
    maxConcurrent: Math.min(14, 7 + waveNumber),
    thawStart: 0.25,
    thawTarget: 0.85,
    isBossAct: isBossWave,
    queue: pool,
  };
}
