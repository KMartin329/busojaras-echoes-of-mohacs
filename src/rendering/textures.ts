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
 * Frozen February Winter and Thawed Golden Spring: cobblestones, folk compass hearth,
 * Baroque/Šokci cottages, Mohács timber archway, weeping Danube willows, and wooden pier.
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
  const rng = seededRandom(1783); // First documented Busójárás year!

  // 1. Base radial stone ground gradient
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
    bgGrad.addColorStop(1, '#121c2c');
  } else {
    bgGrad.addColorStop(0, '#614833');
    bgGrad.addColorStop(0.55, '#4b392b');
    bgGrad.addColorStop(1, '#313f29');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // 2. Cobblestone plaza mosaic with subtle mortar & woodcut grain
  const tileW = 36;
  const tileH = 26;
  for (let row = 0; row < WORLD_HEIGHT / tileH + 1; row++) {
    const offsetX = (row % 2) * (tileW * 0.5);
    for (let col = -1; col < RIVER_SHORE_X / tileW + 2; col++) {
      const x = col * tileW + offsetX;
      const y = row * tileH;
      const n = valueNoise2D(col * 0.37, row * 0.37);
      const dFire = dist(x, y, BONFIRE_X, BONFIRE_Y);
      if (dFire < 120) continue;

      const shade = rng();
      if (isWinter) {
        const lum = Math.round(33 + n * 24 + shade * 12);
        ctx.fillStyle = `rgb(${lum - 2}, ${lum + 8}, ${lum + 22})`;
      } else {
        const r = Math.round(80 + n * 28 + shade * 14);
        const g = Math.round(64 + n * 22 + shade * 10);
        const b = Math.round(46 + n * 14 + shade * 8);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      }

      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, tileW - 4, tileH - 4, 5);
      ctx.fill();

      // Subtle bevel rim for tactile stone depth
      ctx.strokeStyle = isWinter ? 'rgba(180, 212, 244, 0.08)' : 'rgba(255, 220, 165, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (isWinter && n > 0.44) {
        ctx.fillStyle = `rgba(218, 236, 255, ${0.14 + (n - 0.44) * 0.48})`;
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 2, tileW - 6, (tileH - 5) * 0.52, 4);
        ctx.fill();
      } else if (!isWinter && n > 0.6 && dFire > 250) {
        ctx.fillStyle = `rgba(116, 172, 82, ${0.24 + (n - 0.6) * 0.52})`;
        ctx.beginPath();
        ctx.arc(x + 3, y + tileH - 2, 4 + shade * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 3. Radial carved folk plaza hearth around the central Máglya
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
        ctx.fillStyle = (s + ring) % 2 === 0 ? '#785339' : '#61412c';
      }
      ctx.fill();
      ctx.strokeStyle = isWinter ? 'rgba(180,210,240,0.14)' : 'rgba(255,212,130,0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Carved folk tulip-compass ring on the plaza stones
  ctx.save();
  ctx.translate(BONFIRE_X, BONFIRE_Y);
  ctx.strokeStyle = isWinter ? 'rgba(155, 195, 232, 0.16)' : 'rgba(246, 196, 102, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 146, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 140, Math.sin(a) * 140);
    ctx.lineTo(Math.cos(a) * 160, Math.sin(a) * 160);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Soft snowdrifts (winter) or spring grass verges along edges
  for (let i = 0; i < 24; i++) {
    const edge = i % 3;
    const x =
      edge === 0
        ? rng() * (RIVER_SHORE_X - 100)
        : edge === 1
          ? rng() * (RIVER_SHORE_X - 100)
          : 20 + rng() * 55;
    const y =
      edge === 0 ? 18 + rng() * 34 : edge === 1 ? WORLD_HEIGHT - 18 - rng() * 34 : rng() * WORLD_HEIGHT;
    const rx = 55 + rng() * 65;
    const ry = 22 + rng() * 24;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, rx);
    if (isWinter) {
      grad.addColorStop(0, 'rgba(218, 236, 255, 0.54)');
      grad.addColorStop(1, 'rgba(218, 236, 255, 0)');
    } else {
      grad.addColorStop(0, 'rgba(98, 156, 74, 0.56)');
      grad.addColorStop(1, 'rgba(98, 156, 74, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Danube River Embankment, Pier, Boats & Weeping Willows
  drawDanubeEmbankment(ctx, isWinter);
  drawWeepingWillow(ctx, RIVER_SHORE_X - 24, 138, 36, isWinter);
  drawWeepingWillow(ctx, RIVER_SHORE_X - 28, WORLD_HEIGHT - 145, 38, isWinter);

  // 6. Western Carved Mohács Folk Timber Archway
  drawWestArchway(ctx, isWinter);

  // 7. Upgraded Baroque/Šokci Mohács Folk Cottages framing the square
  drawMohacsCottage(ctx, 18, -22, 154, 74, isWinter);
  drawMohacsCottage(ctx, 214, -26, 144, 70, isWinter);
  drawMohacsCottage(ctx, 732, -24, 162, 72, isWinter);
  drawMohacsCottage(ctx, 22, WORLD_HEIGHT - 46, 160, 72, isWinter);
  drawMohacsCottage(ctx, 742, WORLD_HEIGHT - 46, 152, 70, isWinter);
}

function drawDanubeEmbankment(ctx: CanvasRenderingContext2D, isWinter: boolean): void {
  const shoreGrad = ctx.createLinearGradient(RIVER_SHORE_X - 18, 0, WORLD_WIDTH, 0);
  if (isWinter) {
    shoreGrad.addColorStop(0, '#3e526b');
    shoreGrad.addColorStop(0.12, '#1d3954');
    shoreGrad.addColorStop(0.45, '#132a42');
    shoreGrad.addColorStop(1, '#0b1a2d');
  } else {
    shoreGrad.addColorStop(0, '#78624b');
    shoreGrad.addColorStop(0.12, '#2d6c82');
    shoreGrad.addColorStop(0.45, '#1f576f');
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

  // Embankment stone parapet
  ctx.strokeStyle = isWinter ? '#b9d8f2' : '#9c8364';
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (let y = 0; y <= WORLD_HEIGHT; y += 20) {
    const wave = Math.sin(y * 0.015) * 14 + Math.cos(y * 0.04) * 5;
    if (y === 0) ctx.moveTo(RIVER_SHORE_X + wave - 3, y);
    else ctx.lineTo(RIVER_SHORE_X + wave - 3, y);
  }
  ctx.stroke();

  // Wooden Busó Ferry Pier
  const pierY = BONFIRE_Y - 36;
  const pierW = 96;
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
  for (const by of [pierY + 8, pierY + pierH - 8]) {
    ctx.fillStyle = '#2e1e17';
    ctx.beginPath();
    ctx.arc(RIVER_SHORE_X + pierW - 18, by, 6, 0, Math.PI * 2);
    ctx.fill();
    // Glowing pier lantern post
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(RIVER_SHORE_X + pierW - 18, by, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moored Busó rowboats (ladikok) with warm bow lanterns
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
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(3, 5, 38, 14, 0, 0, Math.PI * 2);
  ctx.fill();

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

  ctx.strokeStyle = '#8b5a3c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(-12, 10);
  ctx.moveTo(8, -9);
  ctx.lineTo(8, 9);
  ctx.stroke();

  // Warm bow lantern dot
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(-28, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();

  if (isWinter) {
    ctx.fillStyle = 'rgba(225, 240, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(20, 0, 10, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWeepingWillow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  isWinter: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(4, 8, r * 0.92, r * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk base
  ctx.fillStyle = '#473022';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();

  // Layered weeping frond tufts
  const layers = isWinter
    ? ['#5c7b99', '#87acc9', '#c4e0f7']
    : ['#346334', '#4e8a45', '#82bd60'];
  for (let l = 0; l < 3; l++) {
    const lr = r * (1 - l * 0.22);
    ctx.fillStyle = layers[l];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + l * 0.4;
      ctx.beginPath();
      ctx.ellipse(
        Math.cos(a) * lr * 0.46,
        Math.sin(a) * lr * 0.46,
        lr * 0.42,
        lr * 0.26,
        a,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawWestArchway(ctx: CanvasRenderingContext2D, isWinter: boolean): void {
  ctx.save();
  ctx.translate(18, BONFIRE_Y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.fillRect(-6, -68, 22, 136);

  // Carved oak posts & folk-red roof beam
  ctx.fillStyle = '#4f2c1b';
  ctx.strokeStyle = '#1b0f0a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-8, -64, 18, 128, 4);
  ctx.fill();
  ctx.stroke();

  // Painted Hungarian crimson & ochre folk trim stripes
  ctx.fillStyle = '#c43225';
  ctx.fillRect(-5, -52, 12, 104);
  ctx.fillStyle = isWinter ? '#cde5fa' : '#f2c15a';
  ctx.fillRect(-5, -48, 4, 96);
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
  const isTop = y < WORLD_HEIGHT / 2;

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.roundRect(x + 7, y + 9, w, h, 6);
  ctx.fill();

  // Pitched roof body
  ctx.fillStyle = isWinter ? '#8ca7c4' : '#9c3e2b';
  ctx.strokeStyle = '#1d1310';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.stroke();

  // Shingle / snow cornice striations
  ctx.strokeStyle = isWinter ? 'rgba(220, 238, 255, 0.25)' : 'rgba(255, 198, 138, 0.16)';
  ctx.lineWidth = 1.5;
  for (let sx = x + 14; sx < x + w - 10; sx += 16) {
    ctx.beginPath();
    ctx.moveTo(sx, y + 5);
    ctx.lineTo(sx, y + h - 5);
    ctx.stroke();
  }

  // Timber roof ridge & carved gable triangles at both ends
  ctx.strokeStyle = isWinter ? '#e3f1ff' : '#d8764c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h * 0.5);
  ctx.lineTo(x + w - 12, y + h * 0.5);
  ctx.stroke();

  // Decorative folk-crimson gable trim
  ctx.fillStyle = '#a82c22';
  ctx.fillRect(x + 4, isTop ? y + h - 8 : y + 4, w - 8, 4);

  // Warm multi-pane cottage window light spilling onto cobblestones
  const winY = isTop ? y + h - 3 : y + 3;
  const glowGrad = ctx.createRadialGradient(
    x + w * 0.5,
    winY + (isTop ? 16 : -16),
    4,
    x + w * 0.5,
    winY + (isTop ? 16 : -16),
    62
  );
  glowGrad.addColorStop(0, 'rgba(255, 196, 98, 0.42)');
  glowGrad.addColorStop(1, 'rgba(255, 196, 98, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(x + w * 0.5, winY + (isTop ? 16 : -16), 62, 0, Math.PI * 2);
  ctx.fill();

  // Glowing twin cottage windows with folk shutters
  for (const wx of [x + w * 0.26, x + w * 0.62]) {
    ctx.fillStyle = '#381912';
    ctx.fillRect(wx - 4, winY - 3, 24, 6);
    ctx.fillStyle = '#ffda82';
    ctx.fillRect(wx, winY - 2, 16, 4);
  }
  ctx.restore();
}
