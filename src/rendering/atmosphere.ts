import { angleBetween, clamp, dist } from '../engine/math';
import { GameEngine } from '../game/gameEngine';
import {
  BONFIRE_X,
  BONFIRE_Y,
  RIVER_SHORE_X,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../game/types';

/**
 * Projects dynamic 2D directional firelight shadows radially AWAY from the central Máglya
 * beneath every Busó, Stone Brazier, and Winter Spirit for instant 2.5D depth.
 */
export function drawRadialFireShadows(ctx: CanvasRenderingContext2D, game: GameEngine): void {
  const hpRatio = game.bonfireHp / game.bonfireMaxHp;
  if (hpRatio <= 0.04) return;
  const alpha = 0.24 + hpRatio * 0.14;

  const projectShadow = (x: number, y: number, radius: number, lengthScale = 1): void => {
    const d = dist(BONFIRE_X, BONFIRE_Y, x, y);
    if (d < 45 || d > 680) return;
    const angle = angleBetween(BONFIRE_X, BONFIRE_Y, x, y);
    const len = clamp(24 + d * 0.14, 24, 92) * lengthScale;
    const fade = alpha * clamp(1 - d / 720, 0.18, 1);

    ctx.save();
    ctx.translate(x, y + radius * 0.45);
    ctx.rotate(angle);
    const grad = ctx.createLinearGradient(0, 0, len, 0);
    grad.addColorStop(0, `rgba(6, 10, 20, ${fade})`);
    grad.addColorStop(1, 'rgba(6, 10, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(len * 0.48, 0, len * 0.56, radius * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  for (const b of game.braziers) {
    projectShadow(b.x, b.y, 18, 0.85);
  }
  for (const ally of game.allies) {
    projectShadow(ally.x, ally.y, 19, 1.0);
  }
  if (game.phase !== 'title') {
    projectShadow(game.player.x, game.player.y, 21, 1.05);
  }
  for (const enemy of game.enemies) {
    if (enemy.cloaked) continue;
    projectShadow(enemy.x, enemy.y, enemy.radius, enemy.kind === 'boss_coffin' ? 1.35 : 0.95);
  }
}

/**
 * Renders shimmering animated vertical firelight & boat-lantern reflections across the Danube.
 */
export function drawDanubeReflections(ctx: CanvasRenderingContext2D, game: GameEngine): void {
  const time = game.worldTime;
  const hpRatio = game.bonfireHp / game.bonfireMaxHp;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Máglya + Eastern Brazier golden glow reflecting across Danube waves
  const litEast = game.braziers.find((b) => b.id === 'brazier_e')?.lit ?? false;
  const glowIntensity = (0.14 + hpRatio * 0.12) * (litEast ? 1.35 : 0.85);
  for (let i = 0; i < 11; i++) {
    const ry = BONFIRE_Y - 120 + i * 24 + Math.sin(time * 2.4 + i) * 4;
    const rx = RIVER_SHORE_X + 28 + Math.sin(time * 3.1 + i * 1.4) * 10;
    const rw = 34 + Math.sin(time * 4 + i * 0.9) * 14 + (5 - Math.abs(i - 5)) * 7;
    ctx.fillStyle = `rgba(255, 174, 72, ${glowIntensity * (1 - Math.abs(i - 5) * 0.14)})`;
    ctx.beginPath();
    ctx.ellipse(rx + rw * 0.5, ry, rw * 0.55, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moored Busó boat lantern reflections
  for (const by of [BONFIRE_Y - 120, BONFIRE_Y + 132]) {
    for (let j = 0; j < 4; j++) {
      const rx = RIVER_SHORE_X + 54 + Math.sin(time * 3.6 + j) * 4;
      const ry = by + 10 + j * 9;
      ctx.fillStyle = `rgba(255, 214, 112, ${0.22 - j * 0.045})`;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 10 - j * 1.6, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Draws swaying Hungarian Farsang festival bunting & warm paper lanterns across square corners.
 */
export function drawFestivalGarlands(
  ctx: CanvasRenderingContext2D,
  time: number,
  thaw: number
): void {
  const ropes: Array<{ x1: number; y1: number; x2: number; y2: number; sag: number }> = [
    { x1: 148, y1: 42, x2: 368, y2: 40, sag: 20 },
    { x1: 710, y1: 42, x2: 965, y2: 52, sag: 24 },
    { x1: 158, y1: WORLD_HEIGHT - 44, x2: 378, y2: WORLD_HEIGHT - 40, sag: -18 },
    { x1: 720, y1: WORLD_HEIGHT - 44, x2: 960, y2: WORLD_HEIGHT - 48, sag: -20 },
  ];

  const flagColors = ['#c73e24', '#f7efe2', '#4c9452', '#f5b942'];

  ctx.save();
  for (let rIdx = 0; rIdx < ropes.length; rIdx++) {
    const rope = ropes[rIdx];
    const sway = Math.sin(time * 1.8 + rIdx * 1.4) * 4;
    const midX = (rope.x1 + rope.x2) * 0.5;
    const midY = (rope.y1 + rope.y2) * 0.5 + rope.sag + sway;

    // Rope cord
    ctx.strokeStyle = 'rgba(42, 24, 16, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(rope.x1, rope.y1);
    ctx.quadraticCurveTo(midX, midY, rope.x2, rope.y2);
    ctx.stroke();

    // Triangular carnival pennants + glowing lanterns
    const count = 8;
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const omt = 1 - t;
      const px = omt * omt * rope.x1 + 2 * omt * t * midX + t * t * rope.x2;
      const py = omt * omt * rope.y1 + 2 * omt * t * midY + t * t * rope.y2;

      if (i % 3 === 0) {
        // Warm glowing paper Farsang lantern
        const glow = ctx.createRadialGradient(px, py + 7, 2, px, py + 7, 22 + thaw * 8);
        glow.addColorStop(0, 'rgba(255, 214, 108, 0.55)');
        glow.addColorStop(1, 'rgba(255, 160, 52, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py + 7, 22 + thaw * 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffcb6b';
        ctx.strokeStyle = '#3b1d12';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(px, py + 7, 5.5, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // Hungarian folk pennant triangle
        ctx.fillStyle = flagColors[(i + rIdx) % flagColors.length];
        ctx.beginPath();
        ctx.moveTo(px - 6, py);
        ctx.lineTo(px + 6, py);
        ctx.lineTo(px + sway * 0.25, py + 12);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

/**
 * Drifting Danube river fog banks — intensifies during Act II (Fog of the Great Plain)
 * and burns away as braziers ignite and Spring Thaw approaches 100%.
 */
export function drawWinterFogBanks(
  ctx: CanvasRenderingContext2D,
  time: number,
  thaw: number,
  isFogAct: boolean,
  reducedMotion: boolean
): void {
  const baseOpacity = clamp((isFogAct ? 0.22 : 0.09) * (1 - thaw * 0.85), 0, 0.24);
  if (baseOpacity <= 0.01) return;

  ctx.save();
  const speed = reducedMotion ? 4 : 20;
  for (let i = 0; i < 6; i++) {
    const cx = ((WORLD_WIDTH + 320) - ((time * speed + i * 240) % (WORLD_WIDTH + 520))) + 100;
    const cy = 110 + ((i * 128) % (WORLD_HEIGHT - 220));
    const rx = 210 + (i % 3) * 55;
    const ry = 65 + (i % 2) * 28;
    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, rx);
    grad.addColorStop(0, `rgba(182, 220, 248, ${baseOpacity})`);
    grad.addColorStop(1, 'rgba(182, 220, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Slanting golden morning sunbeams (god-rays) bathing Mohács Square as Spring blooms!
 */
export function drawSpringGodRays(
  ctx: CanvasRenderingContext2D,
  time: number,
  thaw: number,
  reducedMotion: boolean
): void {
  if (thaw < 0.68) return;
  const strength = clamp((thaw - 0.68) / 0.32, 0, 1);
  const alpha = strength * (reducedMotion ? 0.12 : 0.18);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const drift = reducedMotion ? 0 : Math.sin(time * 0.6 + i * 1.3) * 28;
    const startX = 120 + i * 270 + drift;
    const grad = ctx.createLinearGradient(startX, 0, startX + 260, WORLD_HEIGHT);
    grad.addColorStop(0, `rgba(255, 236, 168, ${alpha})`);
    grad.addColorStop(0.65, `rgba(255, 206, 118, ${alpha * 0.45})`);
    grad.addColorStop(1, 'rgba(255, 206, 118, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(startX, 0);
    ctx.lineTo(startX + 115, 0);
    ctx.lineTo(startX + 365, WORLD_HEIGHT);
    ctx.lineTo(startX + 215, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Bilateral Diegetic Beat Converger Bar:
 * Two luminous amber sparks glide symmetrically inward to meet at a central folk diamond
 * on every Táltos-Dob beat — making rhythm mastery effortless even with sound muted.
 */
export function drawBeatConverger(ctx: CanvasRenderingContext2D, game: GameEngine): void {
  const cx = WORLD_WIDTH * 0.5;
  const cy = WORLD_HEIGHT - 102;
  const halfSpan = 165;
  const phase = game.rhythm.getBeatPhase(); // 0..1
  const distToBeat = game.rhythm.getDistanceToBeat();
  const inPerfect = distToBeat <= 0.17 * game.player.modifiers.rhythmWindowMult;
  const beatFlash = game.rhythm.getBeatFlash();

  ctx.save();

  // Translucent dark folk rail
  ctx.fillStyle = 'rgba(14, 10, 14, 0.65)';
  ctx.strokeStyle = inPerfect ? 'rgba(255, 214, 102, 0.72)' : 'rgba(244, 178, 86, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(cx - halfSpan - 12, cy - 8, (halfSpan + 12) * 2, 16, 8);
  ctx.fill();
  ctx.stroke();

  // Subtle tick rail line
  ctx.strokeStyle = 'rgba(255, 210, 128, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - halfSpan, cy);
  ctx.lineTo(cx + halfSpan, cy);
  ctx.stroke();

  // Converging left & right amber beat sparks (meet at center at phase -> 1 / 0)
  const travel = 1 - phase; // 1 at outer edge -> 0 at center diamond
  for (const dir of [-1, 1]) {
    const sx = cx + dir * travel * halfSpan;
    const sparkGrad = ctx.createRadialGradient(sx, cy, 1, sx, cy, 10);
    sparkGrad.addColorStop(0, '#fff7d6');
    sparkGrad.addColorStop(0.5, inPerfect ? '#ffd166' : '#ff8c42');
    sparkGrad.addColorStop(1, 'rgba(255, 130, 48, 0)');
    ctx.fillStyle = sparkGrad;
    ctx.beginPath();
    ctx.arc(sx, cy, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff5d6';
    ctx.beginPath();
    ctx.arc(sx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central Hungarian folk diamond target (pulses brightly on the beat!)
  const dSize = 7 + beatFlash * 4.5;
  ctx.fillStyle = inPerfect ? '#ffe588' : '#d97834';
  ctx.strokeStyle = '#1f100a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - dSize);
  ctx.lineTo(cx + dSize, cy);
  ctx.lineTo(cx, cy + dSize);
  ctx.lineTo(cx - dSize, cy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
