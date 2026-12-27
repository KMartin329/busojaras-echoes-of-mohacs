import {
  BONFIRE_RADIUS,
  BusoAlly,
  EnemyEntity,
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

  // Stone hearth base ring
  ctx.fillStyle = '#251a18';
  ctx.beginPath();
  ctx.ellipse(0, 6, BONFIRE_RADIUS + 10, BONFIRE_RADIUS * 0.78 + 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ring of hearth stones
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

  // Glowing ember coal bed
  const coalGrad = ctx.createRadialGradient(0, 4, 4, 0, 4, BONFIRE_RADIUS);
  coalGrad.addColorStop(0, hitFlash > 0.2 ? '#9fe4ff' : '#ffcf5c');
  coalGrad.addColorStop(0.55, hitFlash > 0.2 ? '#3e92cc' : '#d9481e');
  coalGrad.addColorStop(1, 'rgba(60, 18, 12, 0)');
  ctx.fillStyle = coalGrad;
  ctx.beginPath();
  ctx.ellipse(0, 4, BONFIRE_RADIUS, BONFIRE_RADIUS * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stacked timber pyre logs (criss-cross)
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

  // Layered flickering flames scaled by Máglya warmth & drumbeat pulse
  const flameScale = (0.45 + hpRatio * 0.75 + beatFlash * 0.14 + flareGlow * 0.35);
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

  // Subtle resonance link indicator when player is near enough to chain
  if (b.lit && inChainRange) {
    ctx.strokeStyle = 'rgba(255, 210, 96, 0.32)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (!b.lit) {
    // Frosty unlit prompt ring
    const pulse = 0.25 + Math.sin(time * 3.5) * 0.15;
    ctx.strokeStyle = `rgba(148, 215, 255, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26 + Math.sin(time * 3.5) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carved stone pedestal
  ctx.fillStyle = b.lit ? '#5e5049' : '#3a495c';
  ctx.strokeStyle = '#181316';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-15, -2, 30, 16, 4);
  ctx.fill();
  ctx.stroke();

  // Wrought-iron fire basket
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
    // Snow cap on cold coals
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
 * Draws the Player Busó Elder or a Troupe Busó Ally with shaggy sheepskin bunda,
 * Hungarian folk sash, iron kolomps, horned carved willow mask, and active instrument.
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
  } = opts;

  ctx.save();
  ctx.translate(x, y);

  // Subtle resonance link halo under Busó Allies when inside player's Kolomp chain reach
  if (!isPlayer && inChainRange) {
    const pulse = 0.42 + Math.sin(time * 5.5) * 0.18;
    ctx.strokeStyle = `rgba(255, 214, 102, ${pulse})`;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(0, 10, 28, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Player subtle golden ground indicator & aim chevron
  if (isPlayer) {
    ctx.strokeStyle = 'rgba(255, 198, 88, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 12, 23, 14, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Directional aim chevron
    const ax = Math.cos(facingAngle) * 34;
    const ay = Math.sin(facingAngle) * 34;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(facingAngle);
    ctx.fillStyle = 'rgba(255, 214, 102, 0.85)';
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-4, -5);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 19, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.abs(Math.sin(walkCycle)) * 4.5;
  const sway = Math.sin(walkCycle) * 0.08;
  ctx.translate(0, -bob);
  ctx.rotate(sway);
  if (isDashing) {
    ctx.scale(1.14, 0.9);
  }

  // Shaggy sheepskin Bunda cloak
  const furColors = ['#3d2a22', '#4a3529', '#322624', '#523b2c'];
  ctx.fillStyle = hurtFlash > 0.2 ? '#9ee5ff' : isPlayer ? '#3b261d' : furColors[maskVariant % 4];
  ctx.strokeStyle = isPlayer ? '#ffb84d' : '#1b110d';
  ctx.lineWidth = isPlayer ? 2.2 : 1.8;

  ctx.beginPath();
  ctx.moveTo(-16, 13);
  ctx.quadraticCurveTo(-21, -2, -14, -14);
  ctx.quadraticCurveTo(0, -20, 14, -14);
  ctx.quadraticCurveTo(21, -2, 16, 13);
  ctx.quadraticCurveTo(0, 18, -16, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shaggy fur tuft accents on shoulders
  ctx.strokeStyle = isPlayer ? '#634334' : '#6b5142';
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

  // Traditional Hungarian crimson embroidered belt + iron kolomps at waist
  ctx.fillStyle = '#c42b23';
  ctx.fillRect(-15, 1, 30, 5);
  ctx.fillStyle = '#f5f0e6';
  ctx.fillRect(-14, 3, 28, 1.5);
  // Hanging golden-iron Kolomp bells
  for (const bx of [-8, 0, 8]) {
    ctx.fillStyle = echoFlash > 0.1 ? '#fff2a6' : '#d6a447';
    ctx.strokeStyle = '#2a1a0e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx - 3, 4, 6, 7, 2);
    ctx.fill();
    ctx.stroke();
  }

  // Curved ram/bull horns on carved Busó mask
  const hornSpread = isPlayer ? 1 : 0.88;
  ctx.fillStyle = '#eedcc0';
  ctx.strokeStyle = '#24140e';
  ctx.lineWidth = 1.6;
  // Left horn
  ctx.beginPath();
  ctx.moveTo(-8, -18);
  ctx.quadraticCurveTo(-22 * hornSpread, -24, -18 * hornSpread, -35);
  ctx.quadraticCurveTo(-12 * hornSpread, -26, -3, -21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Right horn
  ctx.beginPath();
  ctx.moveTo(8, -18);
  ctx.quadraticCurveTo(22 * hornSpread, -24, 18 * hornSpread, -35);
  ctx.quadraticCurveTo(12 * hornSpread, -26, 3, -21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Carved willow-wood Busó Mask
  const maskPalettes = ['#b83b24', '#9e2a20', '#c45e28', '#8a3428'];
  ctx.fillStyle = isPlayer ? '#c73e24' : maskPalettes[maskVariant % 4];
  ctx.strokeStyle = '#1d0d0a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -14, 12.5, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fierce carved eyebrows & glowing ember eyes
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

  // White folk mustache & carved grin
  ctx.strokeStyle = '#f2e4cc';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -9);
  ctx.quadraticCurveTo(-3, -12, 0, -9.5);
  ctx.quadraticCurveTo(3, -12, 8, -9);
  ctx.stroke();

  // Active instrument visual held in hand (Player)
  if (isPlayer) {
    const handX = Math.cos(facingAngle) * 18;
    const handY = Math.sin(facingAngle) * 14 - 4;
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(facingAngle + (instrumentAnim > 0 ? Math.sin(time * 48) * 0.45 : 0));

    if (activeInstrument === 'kereplo') {
      // Wooden spinning Kereplő clapper
      ctx.fillStyle = '#c9863c';
      ctx.strokeStyle = '#2b1608';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-3, -3, 15, 6);
      ctx.strokeRect(-3, -3, 15, 6);
      ctx.fillStyle = '#f5d28c';
      ctx.fillRect(6, -7, 5, 14);
      ctx.strokeRect(6, -7, 5, 14);
    } else if (activeInstrument === 'kolomp') {
      // Glowing iron Kolomp bell raised
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#2b1608';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-5, -6, 11, 13, 3);
      ctx.fill();
      ctx.stroke();
    } else {
      // Long curved Busó Tülök war horn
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

  // Chain echo flash ring on ally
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
  inChainRange: boolean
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
    },
    time
  );
}

/**
 * Draws each distinct Winter Spirit archetype plus the Act V Boss: A Tél Koporsója.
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

  // Cloaked Fog Stalker translucency
  if (e.cloaked) {
    ctx.globalAlpha = 0.24 + Math.sin(time * 5 + e.id) * 0.08;
  }

  // Shadow
  ctx.fillStyle = 'rgba(0, 12, 26, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, e.radius * 0.72, e.radius * 0.9, e.radius * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  const flash = e.hitFlash > 0.25;

  if (e.kind === 'wraith') {
    // Frost Wraith (Fagyárny): jagged floating ice cloak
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

    // Glowing ice eyes
    ctx.fillStyle = '#d4f7ff';
    ctx.beginPath();
    ctx.arc(-5, -7, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -7, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'fog_stalker') {
    // Fog Stalker (Ködjáró): elongated mist shadow with pale halo when revealed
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

    // Three eerie slit eyes
    ctx.fillStyle = e.cloaked ? '#e6f7ff' : '#ffcf5c';
    ctx.fillRect(-7, -8, 4, 2.5);
    ctx.fillRect(3, -8, 4, 2.5);
    ctx.fillRect(-2, -13, 4, 2.5);
  } else if (e.kind === 'glacier_warden') {
    // Glacier Warden (Jégpajzsos): chunky crystal golem + directional glacier shield!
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

    // Glowing ice core
    ctx.fillStyle = '#9be8ff';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(7, -2);
    ctx.lineTo(0, 8);
    ctx.lineTo(-7, -2);
    ctx.closePath();
    ctx.fill();

    // Directional Glacier Shield arc!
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
    // Frost Snuffer (Lángoltó): rapid spiky ice comet racing to the Máglya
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
    // Blizzard Howler (Hóvihar-űző): tall gale witch surrounded by spinning snow ring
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

  // Stun stars indicator
  if (e.stunTimer > 0) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -e.radius - 8, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Clean mini health bar when damaged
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

  // Spectral frost wake underneath the Coffin of Winter
  const wakeGrad = ctx.createRadialGradient(0, 10, 12, 0, 10, 72);
  wakeGrad.addColorStop(0, 'rgba(120, 215, 255, 0.45)');
  wakeGrad.addColorStop(1, 'rgba(60, 140, 210, 0)');
  ctx.fillStyle = wakeGrad;
  ctx.beginPath();
  ctx.ellipse(0, 10, 72, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, bob);

  // Ornate hexagonal wooden Winter Coffin
  ctx.fillStyle = flash ? '#ffffff' : '#2a374b';
  ctx.strokeStyle = '#9be8ff';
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

  // Inner carved wood trim & winter cross-frost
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

  // Glowing Winter Core (turns golden-vulnerable once all 3 seals break!)
  const sealsLeft = e.bossSeals ? e.bossSeals.filter((s) => s.hp > 0).length : 0;
  ctx.fillStyle = sealsLeft === 0 ? '#ff9f43' : '#7ae6ff';
  ctx.beginPath();
  ctx.arc(0, 0, 11 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
  ctx.fill();

  // Icicle ribs across lid
  ctx.strokeStyle = sealsLeft === 0 ? '#ffd166' : '#8ce2ff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(20, 0);
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 16);
  ctx.stroke();
  ctx.restore();

  // Orbiting Frost Seals (3 crystalline runes around the coffin!)
  if (e.bossSeals) {
    for (const seal of e.bossSeals) {
      if (seal.hp <= 0) continue;
      const a = e.wobblePhase * 0.8 + seal.angleOffset;
      const sx = Math.cos(a) * seal.orbitDist;
      const sy = Math.sin(a) * seal.orbitDist;
      const exposed = seal.exposedTimer > 0;

      // Tether beam to coffin
      ctx.strokeStyle = exposed ? 'rgba(255, 209, 102, 0.7)' : 'rgba(122, 220, 255, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, bob);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      // Crystal seal diamond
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

      // Mini seal HP bar
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(sx - 16, sy - 25, 32, 4);
      ctx.fillStyle = exposed ? '#ffd166' : '#8de4ff';
      ctx.fillRect(sx - 15, sy - 24, 30 * (seal.hp / seal.maxHp), 2);
    }
  }
}
