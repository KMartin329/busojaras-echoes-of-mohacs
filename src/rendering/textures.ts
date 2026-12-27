import { dist, seededRandom, valueNoise2D } from '../engine/math';
import {
  BONFIRE_X,
  BONFIRE_Y,
  RIVER_SHORE_X,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../game/types';

export interface GroundTextures {
  winterCanvas: HTMLCanvasElement;
  springCanvas: HTMLCanvasElement;
}

/**
 * Generates high-detail offscreen canvases for Mohács Széchenyi Square in both
 * Frozen February Winter and Thawed Golden Spring, including cobblestone rings,
 * snowdrifts, Danube riverbank embankment, wooden ferry pier, and traditional
 * Mohács folk cottages along the plaza borders.
 */
export function createGroundTextures(): GroundTextures {
  const winterCanvas = document.createElement('canvas');
  winterCanvas.width = WORLD_WIDTH;
  winterCanvas.height = WORLD_HEIGHT;

  const springCanvas = document.createElement('canvas');
  springCanvas.width = WORLD_WIDTH;
  springCanvas.height = WORLD_HEIGHT;

  renderPlazaBase(winterCanvas.getContext('2d')!, true);
  renderPlazaBase(springCanvas.getContext('2d')!, false);

  return { winterCanvas, springCanvas };
}

function renderPlazaBase(ctx: CanvasRenderingContext2D, isWinter: boolean): void {
  const rng = seededRandom(1783); // Year of first written Busójárás record!

  // 1. Base cobblestone ground fill
  const bgGrad = ctx.createRadialGradient(
    BONFIRE_X,
    BONFIRE_Y,
    40,
    BONFIRE_X,
    BONFIRE_Y,
    760
  );
  if (isWinter) {
    bgGrad.addColorStop(0, '#2c394d');
    bgGrad.addColorStop(0.55, '#1e2b3e');
    bgGrad.addColorStop(1, '#141e2e');
  } else {
    bgGrad.addColorStop(0, '#5a4431');
    bgGrad.addColorStop(0.55, '#47372a');
    bgGrad.addColorStop(1, '#313d29');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // 2. Cobblestone grid with subtle folk plaza mosaic variations
  const tileW = 36;
  const tileH = 26;
  for (let row = 0; row < WORLD_HEIGHT / tileH + 1; row++) {
    const offsetX = (row % 2) * (tileW * 0.5);
    for (let col = -1; col < RIVER_SHORE_X / tileW + 2; col++) {
      const x = col * tileW + offsetX;
      const y = row * tileH;
      const n = valueNoise2D(col * 0.37, row * 0.37);
      const dFire = dist(x, y, BONFIRE_X, BONFIRE_Y);
      if (dFire < 120) continue; // Handled by radial stone hearth

      const shade = rng();
      if (isWinter) {
        const lum = Math.round(34 + n * 24 + shade * 12);
        ctx.fillStyle = `rgb(${lum - 2}, ${lum + 8}, ${lum + 22})`;
      } else {
        const r = Math.round(78 + n * 28 + shade * 14);
        const g = Math.round(62 + n * 22 + shade * 10);
        const b = Math.round(45 + n * 14 + shade * 8);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      }

      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, tileW - 4, tileH - 4, 5);
      ctx.fill();

      // Snow dusting or sunlit highlight on cobblestone edges
      if (isWinter && n > 0.44) {
        ctx.fillStyle = `rgba(215, 234, 252, ${0.14 + (n - 0.44) * 0.48})`;
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 2, tileW - 6, (tileH - 5) * 0.52, 4);
        ctx.fill();
      } else if (!isWinter && n > 0.62 && dFire > 260) {
        // Spring moss & grass tufts between outer cobblestones
        ctx.fillStyle = `rgba(116, 168, 84, ${0.22 + (n - 0.62) * 0.5})`;
        ctx.beginPath();
        ctx.arc(x + 3, y + tileH - 2, 4 + shade * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 3. Radial folk stone plaza hearth around the central Máglya
  for (let ring = 4; ring >= 1; ring--) {
    const r = ring * 30 + 20;
    const segments = ring * 10 + 6;
    for (let s = 0; s < segments; s++) {
      const a0 = (s / segments) * Math.PI * 2;
      const a1 = ((s + 0.88) / segments) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(BONFIRE_X, BONFIRE_Y, r, a0, a1);
      ctx.arc(BONFIRE_X, BONFIRE_Y, r - 24, a1, a0, true);
      ctx.closePath();
      if (isWinter) {
        ctx.fillStyle = (s + ring) % 2 === 0 ? '#313d4f' : '#263244';
      } else {
        ctx.fillStyle = (s + ring) % 2 === 0 ? '#745138' : '#5e402c';
      }
      ctx.fill();
      ctx.strokeStyle = isWinter ? 'rgba(180,210,240,0.14)' : 'rgba(255,212,130,0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Subtle folk compass rose carved into the plaza stones
  ctx.save();
  ctx.translate(BONFIRE_X, BONFIRE_Y);
  ctx.strokeStyle = isWinter ? 'rgba(155, 195, 232, 0.14)' : 'rgba(240, 188, 96, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 146, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 140, Math.sin(a) * 140);
    ctx.lineTo(Math.cos(a) * 158, Math.sin(a) * 158);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Soft snowdrifts (winter) or grassy verges (spring) along edges
  for (let i = 0; i < 24; i++) {
    const edge = i % 3;
    const x =
      edge === 0 ? rng() * (RIVER_SHORE_X - 100) : edge === 1 ? rng() * (RIVER_SHORE_X - 100) : 20 + rng() * 55;
    const y = edge === 0 ? 18 + rng() * 34 : edge === 1 ? WORLD_HEIGHT - 18 - rng() * 34 : rng() * WORLD_HEIGHT;
    const rx = 55 + rng() * 65;
    const ry = 22 + rng() * 24;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, rx);
    if (isWinter) {
      grad.addColorStop(0, 'rgba(218, 236, 255, 0.58)');
      grad.addColorStop(1, 'rgba(218, 236, 255, 0)');
    } else {
      grad.addColorStop(0, 'rgba(98, 152, 72, 0.52)');
      grad.addColorStop(1, 'rgba(98, 152, 72, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Danube River Embankment & Shoreline on the right side
  drawDanubeEmbankment(ctx, isWinter);

  // 6. Traditional Mohács Folk Cottages along top-left & bottom-left square corners
  drawMohacsCottage(ctx, 16, -24, 152, 74, isWinter);
  drawMohacsCottage(ctx, 210, -28, 138, 70, isWinter);
  drawMohacsCottage(ctx, 730, -26, 156, 72, isWinter);
  drawMohacsCottage(ctx, 20, WORLD_HEIGHT - 48, 158, 72, isWinter);
  drawMohacsCottage(ctx, 740, WORLD_HEIGHT - 46, 148, 70, isWinter);
}

function drawDanubeEmbankment(ctx: CanvasRenderingContext2D, isWinter: boolean): void {
  // Stone levee wall separating plaza from the Danube
  const shoreGrad = ctx.createLinearGradient(RIVER_SHORE_X - 18, 0, WORLD_WIDTH, 0);
  if (isWinter) {
    shoreGrad.addColorStop(0, '#3e526b');
    shoreGrad.addColorStop(0.12, '#1d3954');
    shoreGrad.addColorStop(0.45, '#132a42');
    shoreGrad.addColorStop(1, '#0b1a2d');
  } else {
    shoreGrad.addColorStop(0, '#78624b');
    shoreGrad.addColorStop(0.12, '#2d687d');
    shoreGrad.addColorStop(0.45, '#1e546b');
    shoreGrad.addColorStop(1, '#143c52');
  }

  ctx.beginPath();
  ctx.moveTo(RIVER_SHORE_X, 0);
  for (let y = 0; y <= WORLD_HEIGHT; y += 30) {
    const wave = Math.sin(y * 0.015) * 14 + Math.cos(y * 0.04) * 5;
    ctx.lineTo(RIVER_SHORE_X + wave, y);
  }
  ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
  ctx.lineTo(WORLD_WIDTH, 0);
  ctx.closePath();
  ctx.fillStyle = shoreGrad;
  ctx.fill();

  // Embankment stone lip
  ctx.strokeStyle = isWinter ? '#b9d8f2' : '#9c8364';
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (let y = 0; y <= WORLD_HEIGHT; y += 20) {
    const wave = Math.sin(y * 0.015) * 14 + Math.cos(y * 0.04) * 5;
    if (y === 0) ctx.moveTo(RIVER_SHORE_X + wave - 3, y);
    else ctx.lineTo(RIVER_SHORE_X + wave - 3, y);
  }
  ctx.stroke();

  // Wooden Busó Ferry Pier jutting onto the Danube at mid-height
  const pierY = BONFIRE_Y - 36;
  const pierW = 92;
  const pierH = 72;
  ctx.fillStyle = isWinter ? '#4c3a32' : '#6c4b34';
  ctx.fillRect(RIVER_SHORE_X - 10, pierY, pierW, pierH);
  ctx.strokeStyle = '#241711';
  ctx.lineWidth = 2;
  for (let px = RIVER_SHORE_X - 6; px < RIVER_SHORE_X + pierW - 10; px += 12) {
    ctx.beginPath();
    ctx.moveTo(px, pierY);
    ctx.lineTo(px, pierY + pierH);
    ctx.stroke();
  }
  // Pier mooring bollards
  for (const by of [pierY + 8, pierY + pierH - 8]) {
    ctx.fillStyle = '#2e1e17';
    ctx.beginPath();
    ctx.arc(RIVER_SHORE_X + pierW - 18, by, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moored wooden Busó rowboats (ladikok) near north & south pier
  drawBusoBoat(ctx, RIVER_SHORE_X + 78, BONFIRE_Y - 125, -0.18, isWinter);
  drawBusoBoat(ctx, RIVER_SHORE_X + 86, BONFIRE_Y + 128, 0.22, isWinter);
}

function drawBusoBoat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  isWinter: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Water shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(3, 5, 38, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wooden hull
  ctx.fillStyle = '#5e3522';
  ctx.strokeStyle = '#24120a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.quadraticCurveTo(-18, -16, 40, 0);
  ctx.quadraticCurveTo(-18, 16, -40, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Inner benches
  ctx.strokeStyle = '#8b5a3c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(-12, 10);
  ctx.moveTo(8, -9);
  ctx.lineTo(8, 9);
  ctx.stroke();
  // Snow frosting on bow in winter
  if (isWinter) {
    ctx.fillStyle = 'rgba(225, 240, 255, 0.6)';
    ctx.beginPath();
    ctx.ellipse(-22, 0, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMohacsCottage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  isWinter: boolean
): void {
  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 8, w, h, 6);
  ctx.fill();

  // Pitched clay-tile roof (snow-blanketed in winter, terracotta in spring)
  ctx.fillStyle = isWinter ? '#8fa8c4' : '#9c3e2b';
  ctx.strokeStyle = '#1f1512';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.stroke();

  // Roof ridge line
  ctx.strokeStyle = isWinter ? '#dceeff' : '#d16a43';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h * 0.5);
  ctx.lineTo(x + w - 8, y + h * 0.5);
  ctx.stroke();

  // Folk crimson/ochre gable trim & warm glowing cottage window light spilling onto plaza
  const isTop = y < WORLD_HEIGHT / 2;
  const winY = isTop ? y + h - 4 : y + 4;
  const glowGrad = ctx.createRadialGradient(
    x + w * 0.5,
    winY + (isTop ? 14 : -14),
    4,
    x + w * 0.5,
    winY + (isTop ? 14 : -14),
    52
  );
  glowGrad.addColorStop(0, 'rgba(255, 190, 92, 0.36)');
  glowGrad.addColorStop(1, 'rgba(255, 190, 92, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(x + w * 0.5, winY + (isTop ? 14 : -14), 52, 0, Math.PI * 2);
  ctx.fill();

  // Window glow slit
  ctx.fillStyle = '#ffd275';
  ctx.fillRect(x + w * 0.35, winY - 2, w * 0.3, 4);
  ctx.restore();
}
