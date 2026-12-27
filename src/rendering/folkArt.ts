import {
  BONFIRE_RADIUS,
  BlessingId,
  BossBeamHazard,
  BusoAlly,
  EnemyEntity,
  PickupEntity,
  PlayerState,
  StoneBrazier,
} from '../game/types';

/**
 * Draws the central Mohács Máglya (Bonfire) with stacked timber logs,
 * flickering layered flames synced to the beat, and radiant coals.
 */
export function drawBonfire(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hpRatio: number,
  time: number,
  beatFlash: number,
  hitFlash: number,
  flareGlow: number
): void {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = '#251a18';
  ctx.beginPath();
  ctx.ellipse(0, 6, BONFIRE_RADIUS + 10, BONFIRE_RADIUS * 0.78 + 8, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const sx = Math.cos(a) * (BONFIRE_RADIUS + 4);
    const sy = Math.sin(a) * (BONFIRE_RADIUS * 0.74 + 4) + 4;
    ctx.fillStyle = i % 2 === 0 ? '#5c5452' : '#47403e';
    ctx.strokeStyle = '#1b1414';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 9, 6.5, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const coalGrad = ctx.createRadialGradient(0, 4, 4, 0, 4, BONFIRE_RADIUS);
  coalGrad.addColorStop(0, hitFlash > 0.2 ? '#9fe4ff' : '#ffcf5c');
  coalGrad.addColorStop(0.55, hitFlash > 0.2 ? '#3e92cc' : '#d9481e');
  coalGrad.addColorStop(1, 'rgba(60, 18, 12, 0)');
  ctx.fillStyle = coalGrad;
  ctx.beginPath();
  ctx.ellipse(0, 4, BONFIRE_RADIUS, BONFIRE_RADIUS * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  const logAngles = [-0.55, 0.55, -0.18, 0.22, 1.1, -1.1];
  for (let i = 0; i < logAngles.length; i++) {
    ctx.save();
    ctx.rotate(logAngles[i]);
    ctx.fillStyle = i % 2 === 0 ? '#4d2b1b' : '#3a1f14';
    ctx.strokeStyle = '#190c08';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-30, -5 + (i % 3) * 2, 60, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const flameScale = 0.45 + hpRatio * 0.75 + beatFlash * 0.14 + flareGlow * 0.35;
  if (hpRatio > 0.01) {
    drawFlameTongue(ctx, -14, -4, 20 * flameScale, 46 * flameScale, time * 7 + 1, '#e84118');
    drawFlameTongue(ctx, 14, -2, 19 * flameScale, 42 * flameScale, time * 6.5 + 3.1, '#e84118');
    drawFlameTongue(ctx, 0, -6, 28 * flameScale, 68 * flameScale, time * 8.2, '#ff7b29');
    drawFlameTongue(ctx, 0, -8, 18 * flameScale, 48 * flameScale, time * 9.5 + 1.4, '#ffd15c');
    drawFlameTongue(ctx, 0, -4, 9 * flameScale, 25 * flameScale, time * 11.2 + 2.2, '#fff7d6');
  }

  ctx.restore();
}

function drawFlameTongue(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  w: number,
  h: number,
  phase: number,
  color: string
): void {
  const sway = Math.sin(phase) * (w * 0.28);
  const tipH = h * (0.92 + Math.cos(phase * 1.3) * 0.1);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(ox - w * 0.5, oy + 6);
  ctx.quadraticCurveTo(ox - w * 0.65, oy - tipH * 0.45, ox + sway, oy - tipH);
  ctx.quadraticCurveTo(ox + w * 0.65, oy - tipH * 0.45, ox + w * 0.5, oy + 6);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws one of the 3 Mohács Stone Braziers (Tűzkosár).
 */
export function drawBrazier(
  ctx: CanvasRenderingContext2D,
  b: StoneBrazier,
  time: number,
  inChainRange: boolean
): void {
  ctx.save();
  ctx.translate(b.x, b.y);

  if (b.lit && inChainRange) {
    ctx.strokeStyle = 'rgba(255, 210, 96, 0.34)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (!b.lit) {
    const pulse = 0.25 + Math.sin(time * 3.5) * 0.15;
    ctx.strokeStyle = `rgba(148, 215, 255, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26 + Math.sin(time * 3.5) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = b.lit ? '#5e5049' : '#3a495c';
  ctx.strokeStyle = '#181316';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-15, -2, 30, 16, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#251e20';
  ctx.beginPath();
  ctx.moveTo(-18, -12);
  ctx.lineTo(18, -12);
  ctx.lineTo(13, 2);
  ctx.lineTo(-13, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (b.lit) {
    drawFlameTongue(ctx, 0, -10, 18, 34, time * 8 + b.x, '#ff6d29');
    drawFlameTongue(ctx, 0, -10, 11, 22, time * 10 + b.y, '#ffe066');
  } else {
    ctx.fillStyle = '#cbe7ff';
    ctx.beginPath();
    ctx.ellipse(0, -11, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (b.echoFlash > 0.05) {
    ctx.strokeStyle = `rgba(255, 224, 102, ${b.echoFlash})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -4, 24 + (1 - b.echoFlash) * 26, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws braided crimson-and-gold dance ribbons linking Busó Allies during Kóló Frenzy!
 */
export function drawKoloLinks(
  ctx: CanvasRenderingContext2D,
  allies: BusoAlly[],
  activeRatio: number,
  time: number
): void {
  if (allies.length < 2 || activeRatio <= 0.02) return;
  const sorted = [...allies].sort((a, b) => a.homeAngle - b.homeAngle);

  ctx.save();
  for (let i = 0; i < sorted.length; i++) {
    const a = sorted[i];
    const b = sorted[(i + 1) % sorted.length];
    const midX = (a.x + b.x) * 0.5;
    const midY = (a.y + b.y) * 0.5 + Math.sin(time * 9 + i) * 8;

    // Outer fiery glow ribbon
    ctx.strokeStyle = `rgba(255, 134, 48, ${0.55 * activeRatio})`;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(midX, midY, b.x, b.y);
    ctx.stroke();

    // Inner bright golden folk braid
    ctx.strokeStyle = `rgba(255, 232, 136, ${0.95 * activeRatio})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(midX, midY, b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws collectible Farsangi Fánk (Hungarian carnival doughnut) & Glowing Willow Logs.
 */
export function drawPickup(
  ctx: CanvasRenderingContext2D,
  pk: PickupEntity,
  time: number
): void {
  const bob = Math.sin(pk.bobPhase) * 4;
  const blink = pk.life > pk.maxLife - 2.5 ? 0.5 + Math.sin(time * 16) * 0.4 : 1;

  ctx.save();
  ctx.translate(pk.x, pk.y);
  ctx.globalAlpha = blink;

  // Warm golden aura underneath
  const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, 26);
  aura.addColorStop(0, pk.kind === 'fank' ? 'rgba(255, 214, 102, 0.6)' : 'rgba(255, 128, 48, 0.62)');
  aura.addColorStop(1, 'rgba(255, 160, 52, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);

  if (pk.kind === 'fank') {
    // Traditional ribboned Farsangi Fánk with powdered sugar & apricot jam center!
    ctx.fillStyle = '#d98a36';
    ctx.strokeStyle = '#3b1e0a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Characteristic pale golden middle ribbon
    ctx.strokeStyle = '#fce5b3';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 1, 13, 5, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Powdered sugar top & ruby-apricot jam dollop
    ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
    ctx.beginPath();
    ctx.ellipse(0, -3, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e85d22';
    ctx.beginPath();
    ctx.ellipse(0, -3.5, 5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Glowing Willow Firewood Log
    ctx.rotate(-0.35);
    ctx.fillStyle = '#5c331d';
    ctx.strokeStyle = '#1f0f08';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-15, -6, 30, 12, 4);
    ctx.fill();
    ctx.stroke();

    // Glowing ember tips
    ctx.fillStyle = '#ff9f43';
    ctx.beginPath();
    ctx.ellipse(13, 0, 4, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe588';
    ctx.beginPath();
    ctx.arc(13, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws the Player Busó Elder or Troupe Ally — visually evolving as folk Blessings are carved!
 */
export function drawBusoCharacter(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    facingAngle: number;
    walkCycle: number;
    isPlayer: boolean;
    maskVariant: number;
    echoFlash?: number;
    hurtFlash?: number;
    isDashing?: boolean;
    activeInstrument?: 'kereplo' | 'kolomp' | 'tulok';
    instrumentAnim?: number;
    inChainRange?: boolean;
    blessings?: BlessingId[];
    inKolo?: boolean;
  },
  time: number
): void {
  const {
    x,
    y,
    facingAngle,
    walkCycle,
    isPlayer,
    maskVariant,
    echoFlash = 0,
    hurtFlash = 0,
    isDashing = false,
    activeInstrument = 'kereplo',
    instrumentAnim = 0,
    inChainRange = false,
    blessings = [],
    inKolo = false,
  } = opts;

  const hasWillowMask = blessings.includes('willow_mask');
  const hasFerryBell = blessings.includes('ferry_bell');
  const hasEmberBunda = blessings.includes('sheepskin_bunda');
  const hasDanubeTulok = blessings.includes('danube_tulok');

  ctx.save();
  ctx.translate(x, y);

  if (!isPlayer && (inChainRange || inKolo)) {
    const pulse = 0.45 + Math.sin(time * 6) * 0.2;
    ctx.strokeStyle = inKolo
      ? `rgba(255, 168, 56, ${pulse + 0.2})`
      : `rgba(255, 214, 102, ${pulse})`;
    ctx.lineWidth = inKolo ? 2.8 : 2.2;
    ctx.setLineDash(inKolo ? [] : [5, 5]);
    ctx.beginPath();
    ctx.ellipse(0, 10, 28, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (isPlayer) {
    ctx.strokeStyle = 'rgba(255, 198, 88, 0.58)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 12, 23, 14, 0, 0, Math.PI * 2);
    ctx.stroke();

    const ax = Math.cos(facingAngle) * 34;
    const ay = Math.sin(facingAngle) * 34;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(facingAngle);
    ctx.fillStyle = 'rgba(255, 214, 102, 0.88)';
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-4, -5);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 19, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.abs(Math.sin(walkCycle)) * 4.5;
  const sway = Math.sin(walkCycle) * 0.08;
  ctx.translate(0, -bob);
  ctx.rotate(sway);
  if (isDashing) {
    ctx.scale(1.16, 0.88);
  }

  // Danube War Horn slung visibly across back when blessed!
  if (isPlayer && hasDanubeTulok) {
    ctx.save();
    ctx.rotate(-0.55);
    ctx.fillStyle = '#f0d29c';
    ctx.strokeStyle = '#2b1608';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-18, -14);
    ctx.lineTo(18, -22);
    ctx.lineTo(20, -12);
    ctx.lineTo(-18, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Shaggy sheepskin Bunda cloak
  const furColors = ['#3d2a22', '#4a3529', '#322624', '#523b2c'];
  ctx.fillStyle = hurtFlash > 0.2 ? '#9ee5ff' : isPlayer ? '#3b261d' : furColors[maskVariant % 4];
  ctx.strokeStyle = hasEmberBunda ? '#ff9442' : isPlayer ? '#ffb84d' : '#1b110d';
  ctx.lineWidth = hasEmberBunda ? 2.8 : isPlayer ? 2.2 : 1.8;

  ctx.beginPath();
  ctx.moveTo(-16, 13);
  ctx.quadraticCurveTo(-21, -2, -14, -14);
  ctx.quadraticCurveTo(0, -20, 14, -14);
  ctx.quadraticCurveTo(21, -2, 16, 13);
  ctx.quadraticCurveTo(0, 18, -16, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shaggy fur tufts
  ctx.strokeStyle = hasEmberBunda ? '#ffad54' : isPlayer ? '#634334' : '#6b5142';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-13, -4);
  ctx.lineTo(-16, 3);
  ctx.moveTo(13, -4);
  ctx.lineTo(16, 3);
  ctx.moveTo(-7, 6);
  ctx.lineTo(-9, 12);
  ctx.moveTo(7, 6);
  ctx.lineTo(9, 12);
  ctx.stroke();

  // Hungarian crimson embroidered sash + iron/gold Kolomp waist bells
  ctx.fillStyle = '#c42b23';
  ctx.fillRect(-15, 1, 30, 5);
  ctx.fillStyle = '#f5f0e6';
  ctx.fillRect(-14, 3, 28, 1.5);
  const bellSize = hasFerryBell ? 7.5 : 6;
  for (const bx of [-8, 0, 8]) {
    ctx.fillStyle = hasFerryBell || echoFlash > 0.1 ? '#ffe47a' : '#d6a447';
    ctx.strokeStyle = '#2a1a0e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx - bellSize * 0.5, 4, bellSize, bellSize + 1, 2);
    ctx.fill();
    ctx.stroke();
  }

  // Curved ram/bull horns (larger & gilded when blessed with Horned Willow Mask!)
  const hornSpread = hasWillowMask ? 1.28 : isPlayer ? 1 : 0.88;
  ctx.fillStyle = hasWillowMask ? '#ffd770' : '#eedcc0';
  ctx.strokeStyle = '#24140e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8, -18);
  ctx.quadraticCurveTo(-22 * hornSpread, -24, -18 * hornSpread, -36 * (hasWillowMask ? 1.08 : 1));
  ctx.quadraticCurveTo(-12 * hornSpread, -26, -3, -21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(8, -18);
  ctx.quadraticCurveTo(22 * hornSpread, -24, 18 * hornSpread, -36 * (hasWillowMask ? 1.08 : 1));
  ctx.quadraticCurveTo(12 * hornSpread, -26, 3, -21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Carved willow-wood Busó Mask
  const maskPalettes = ['#b83b24', '#9e2a20', '#c45e28', '#8a3428'];
  ctx.fillStyle = isPlayer ? (hasWillowMask ? '#d43c22' : '#c73e24') : maskPalettes[maskVariant % 4];
  ctx.strokeStyle = '#1d0d0a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -14, 12.5, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Folk carved cheek stripes when blessed with Horned Willow Mask
  if (hasWillowMask) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-9, -13);
    ctx.lineTo(-5, -11);
    ctx.moveTo(9, -13);
    ctx.lineTo(5, -11);
    ctx.stroke();
  }

  // Glowing carved eyes
  ctx.fillStyle = '#1a0a08';
  ctx.beginPath();
  ctx.ellipse(-4.5, -16, 3.2, 2.1, 0.2, 0, Math.PI * 2);
  ctx.ellipse(4.5, -16, 3.2, 2.1, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = echoFlash > 0.1 || isPlayer ? '#ffd15c' : '#ff9f43';
  ctx.beginPath();
  ctx.arc(-4.5, -16, 1.3, 0, Math.PI * 2);
  ctx.arc(4.5, -16, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // White folk mustache
  ctx.strokeStyle = '#f2e4cc';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -9);
  ctx.quadraticCurveTo(-3, -12, 0, -9.5);
  ctx.quadraticCurveTo(3, -12, 8, -9);
  ctx.stroke();

  // Active instrument held in hand (Player)
  if (isPlayer) {
    const handX = Math.cos(facingAngle) * 18;
    const handY = Math.sin(facingAngle) * 14 - 4;
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(facingAngle + (instrumentAnim > 0 ? Math.sin(time * 48) * 0.45 : 0));

    if (activeInstrument === 'kereplo') {
      ctx.fillStyle = '#c9863c';
      ctx.strokeStyle = '#2b1608';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-3, -3, 15, 6);
      ctx.strokeRect(-3, -3, 15, 6);
      ctx.fillStyle = '#f5d28c';
      ctx.fillRect(6, -7, 5, 14);
      ctx.strokeRect(6, -7, 5, 14);
    } else if (activeInstrument === 'kolomp') {
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#2b1608';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-5, -6, 11, 13, 3);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#e8c488';
      ctx.strokeStyle = '#2b1608';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2, -2);
      ctx.lineTo(18, -7);
      ctx.lineTo(18, 7);
      ctx.lineTo(-2, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  if (echoFlash > 0.05) {
    ctx.strokeStyle = `rgba(255, 224, 102, ${echoFlash})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -6, 24 + (1 - echoFlash) * 28, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawBusoAlly(
  ctx: CanvasRenderingContext2D,
  ally: BusoAlly,
  time: number,
  inChainRange: boolean,
  inKolo: boolean
): void {
  drawBusoCharacter(
    ctx,
    {
      x: ally.x,
      y: ally.y,
      facingAngle: ally.facingAngle,
      walkCycle: ally.walkCycle,
      isPlayer: false,
      maskVariant: ally.maskVariant,
      echoFlash: ally.echoFlash,
      inChainRange,
      inKolo,
    },
    time
  );
}

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  time: number
): void {
  drawBusoCharacter(
    ctx,
    {
      x: player.x,
      y: player.y,
      facingAngle: player.facingAngle,
      walkCycle: player.walkCycle,
      isPlayer: true,
      maskVariant: 0,
      hurtFlash: player.hurtFlash,
      isDashing: player.dashTimer > 0,
      activeInstrument: player.activeInstrument,
      instrumentAnim: player.instrumentAnimTimer,
      blessings: player.blessings,
    },
    time
  );
}

/**
 * Draws Boss Phase 2 telegraphed Sweeping Ice Lance lane & active crystalline beam.
 */
export function drawBossBeam(
  ctx: CanvasRenderingContext2D,
  beam: BossBeamHazard,
  time: number
): void {
  ctx.save();
  ctx.translate(beam.x, beam.y);
  ctx.rotate(beam.angle);

  if (beam.telegraphTimer > 0) {
    const progress = 1 - beam.telegraphTimer / beam.maxTelegraph;
    const halfW = beam.width * 0.5;
    // Translucent warning lane
    ctx.fillStyle = `rgba(122, 220, 255, ${0.12 + progress * 0.24})`;
    ctx.fillRect(0, -halfW, beam.length, beam.width);

    // Contracting inner trigger line
    const innerHalf = halfW * (1 - progress * 0.85);
    ctx.strokeStyle = `rgba(255, 118, 118, ${0.55 + progress * 0.45})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(0, -halfW, beam.length, beam.width);
    ctx.setLineDash([]);

    ctx.strokeStyle = `rgba(210, 248, 255, ${0.45 + progress * 0.55})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -innerHalf);
    ctx.lineTo(beam.length, -innerHalf);
    ctx.moveTo(0, innerHalf);
    ctx.lineTo(beam.length, innerHalf);
    ctx.stroke();
  } else {
    const alpha = Math.max(0, beam.activeTimer / beam.maxActive);
    const halfW = beam.width * 0.52 * (0.85 + Math.sin(time * 45) * 0.15);

    ctx.fillStyle = `rgba(90, 208, 255, ${alpha * 0.72})`;
    ctx.fillRect(0, -halfW, beam.length, halfW * 2);

    ctx.fillStyle = `rgba(235, 252, 255, ${alpha * 0.95})`;
    ctx.fillRect(0, -halfW * 0.42, beam.length, halfW * 0.84);
  }

  ctx.restore();
}

/**
 * Draws each Winter Spirit archetype + Blizzard Howler telegraph + Act V Coffin of Winter Boss.
 */
export function drawEnemy(
  ctx: CanvasRenderingContext2D,
  e: EnemyEntity,
  time: number
): void {
  ctx.save();
  ctx.translate(e.x, e.y);

  const wobble = Math.sin(e.wobblePhase) * 3.5;

  if (e.kind === 'boss_coffin') {
    drawBossCoffin(ctx, e, time);
    ctx.restore();
    return;
  }

  // Blizzard Howler attack windup telegraph!
  if (e.kind === 'blizzard_howler' && e.windupTimer > 0) {
    const prog = 1 - e.windupTimer / e.maxWindup;
    ctx.save();
    ctx.strokeStyle = `rgba(145, 234, 255, ${0.4 + prog * 0.55})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 34 - prog * 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(e.windupAngle);
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(130, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (e.cloaked) {
    ctx.globalAlpha = 0.24 + Math.sin(time * 5 + e.id) * 0.08;
  }

  ctx.fillStyle = 'rgba(0, 12, 26, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, e.radius * 0.72, e.radius * 0.9, e.radius * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(e.squashX, e.squashY);
  const flash = e.hitFlash > 0.25;

  if (e.kind === 'wraith') {
    ctx.translate(0, wobble);
    ctx.fillStyle = flash ? '#ffffff' : '#5398c9';
    ctx.strokeStyle = '#102438';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(18, -10, 14, 12);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 15);
    ctx.lineTo(-6, 7);
    ctx.lineTo(-14, 12);
    ctx.quadraticCurveTo(-18, -10, 0, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d4f7ff';
    ctx.beginPath();
    ctx.arc(-5, -7, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -7, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'fog_stalker') {
    ctx.translate(0, wobble * 0.8);
    ctx.fillStyle = flash ? '#ffffff' : e.cloaked ? '#9abbd4' : '#3a668a';
    ctx.strokeStyle = e.cloaked ? '#d6eeff' : '#ffd166';
    ctx.lineWidth = e.cloaked ? 1.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.bezierCurveTo(20, -12, 18, 12, 0, 18);
    ctx.bezierCurveTo(-18, 12, -20, -12, 0, -24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = e.cloaked ? '#e6f7ff' : '#ffcf5c';
    ctx.fillRect(-7, -8, 4, 2.5);
    ctx.fillRect(3, -8, 4, 2.5);
    ctx.fillRect(-2, -13, 4, 2.5);
  } else if (e.kind === 'glacier_warden') {
    ctx.fillStyle = flash ? '#ffffff' : '#3d74a1';
    ctx.strokeStyle = '#0e2236';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-18, -16);
    ctx.lineTo(0, -26);
    ctx.lineTo(18, -16);
    ctx.lineTo(20, 12);
    ctx.lineTo(0, 19);
    ctx.lineTo(-20, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#9be8ff';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(7, -2);
    ctx.lineTo(0, 8);
    ctx.lineTo(-7, -2);
    ctx.closePath();
    ctx.fill();

    if (e.shieldHp > 0) {
      ctx.save();
      ctx.rotate(e.facingAngle);
      ctx.strokeStyle = '#c4f4ff';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 5, -0.95, 0.95);
      ctx.stroke();
      ctx.strokeStyle = '#4cbbe8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 5, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    }
  } else if (e.kind === 'frost_snuffer') {
    ctx.save();
    ctx.rotate(e.facingAngle);
    ctx.fillStyle = flash ? '#ffffff' : '#7ae6ff';
    ctx.strokeStyle = '#154463';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-10, -11);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-10, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (e.kind === 'blizzard_howler') {
    ctx.translate(0, wobble);
    ctx.strokeStyle = 'rgba(176, 234, 255, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 27, time * 4, time * 4 + Math.PI * 1.4);
    ctx.stroke();

    ctx.fillStyle = flash ? '#ffffff' : '#2d537a';
    ctx.strokeStyle = '#9ee8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(17, 14);
    ctx.lineTo(0, 8);
    ctx.lineTo(-17, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c9f5ff';
    ctx.beginPath();
    ctx.arc(0, -10, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (e.stunTimer > 0) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -e.radius - 8, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (e.hp < e.maxHp && !e.cloaked) {
    const bw = Math.max(28, e.radius * 1.5);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(10, 16, 26, 0.78)';
    ctx.fillRect(-bw / 2, -e.radius - 16, bw, 5);
    ctx.fillStyle = '#7ce0ff';
    ctx.fillRect(-bw / 2 + 1, -e.radius - 15, (bw - 2) * Math.max(0, e.hp / e.maxHp), 3);
  }

  ctx.restore();
}

function drawBossCoffin(ctx: CanvasRenderingContext2D, e: EnemyEntity, time: number): void {
  const flash = e.hitFlash > 0.25;
  const bob = Math.sin(time * 2.6) * 4;
  const isPhase2 = (e.bossPhase ?? 1) >= 2;
  const banishing = Boolean(e.bossBanishing);

  const wakeGrad = ctx.createRadialGradient(0, 10, 12, 0, 10, 76);
  wakeGrad.addColorStop(
    0,
    banishing ? 'rgba(255, 168, 52, 0.7)' : isPhase2 ? 'rgba(255, 118, 92, 0.45)' : 'rgba(120, 215, 255, 0.45)'
  );
  wakeGrad.addColorStop(1, 'rgba(60, 140, 210, 0)');
  ctx.fillStyle = wakeGrad;
  ctx.beginPath();
  ctx.ellipse(0, 10, 76, 50, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, bob);
  if (banishing) {
    const shrink = Math.max(0.25, 1 - (e.bossBanishTimer ?? 0) * 0.55);
    ctx.scale(shrink, shrink);
    ctx.rotate((e.bossBanishTimer ?? 0) * 6);
  }

  ctx.fillStyle = banishing ? '#ff943b' : flash ? '#ffffff' : '#2a374b';
  ctx.strokeStyle = banishing || isPhase2 ? '#ffd166' : '#9be8ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-48, -14);
  ctx.lineTo(-24, -34);
  ctx.lineTo(30, -28);
  ctx.lineTo(50, 0);
  ctx.lineTo(30, 28);
  ctx.lineTo(-24, 34);
  ctx.lineTo(-48, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1b2433';
  ctx.beginPath();
  ctx.moveTo(-36, -9);
  ctx.lineTo(-18, -22);
  ctx.lineTo(22, -18);
  ctx.lineTo(36, 0);
  ctx.lineTo(22, 18);
  ctx.lineTo(-18, 22);
  ctx.lineTo(-36, 9);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isPhase2 || banishing ? '#ff9f43' : '#7ae6ff';
  ctx.beginPath();
  ctx.arc(0, 0, 12 + Math.sin(time * 6) * 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isPhase2 || banishing ? '#ffd166' : '#8ce2ff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(20, 0);
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 16);
  ctx.stroke();
  ctx.restore();

  if (e.bossSeals && !banishing) {
    for (const seal of e.bossSeals) {
      if (seal.hp <= 0) continue;
      const a = e.wobblePhase * 0.8 + seal.angleOffset;
      const sx = Math.cos(a) * seal.orbitDist;
      const sy = Math.sin(a) * seal.orbitDist;
      const exposed = seal.exposedTimer > 0;

      ctx.strokeStyle = exposed ? 'rgba(255, 209, 102, 0.72)' : 'rgba(122, 220, 255, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, bob);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(time * 2 + seal.id);
      ctx.fillStyle = seal.hitFlash > 0.2 ? '#ffffff' : exposed ? '#ffd166' : '#63c5f5';
      ctx.strokeStyle = '#0f2538';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(13, 0);
      ctx.lineTo(0, 16);
      ctx.lineTo(-13, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(sx - 16, sy - 25, 32, 4);
      ctx.fillStyle = exposed ? '#ffd166' : '#8de4ff';
      ctx.fillRect(sx - 15, sy - 24, 30 * (seal.hp / seal.maxHp), 2);
    }
  }
}
