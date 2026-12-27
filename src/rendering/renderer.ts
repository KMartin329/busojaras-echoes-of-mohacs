import { clamp, dist } from '../engine/math';
import { GameEngine } from '../game/gameEngine';
import {
  AcousticWave,
  BONFIRE_X,
  BONFIRE_Y,
  RIVER_SHORE_X,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../game/types';
import {
  drawBeatConverger,
  drawDanubeReflections,
  drawFestivalGarlands,
  drawRadialFireShadows,
  drawSpringGodRays,
  drawWinterFogBanks,
} from './atmosphere';
import {
  drawBonfire,
  drawBossBeam,
  drawBrazier,
  drawBusoAlly,
  drawEnemy,
  drawKoloLinks,
  drawPickup,
  drawPlayer,
} from './folkArt';
import { createGroundTextures, GroundTextures } from './textures';

interface RenderableItem {
  y: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

export class GameRenderer {
  private ground: GroundTextures;

  constructor() {
    this.ground = createGroundTextures();
  }

  public render(ctx: CanvasRenderingContext2D, game: GameEngine): void {
    const time = game.worldTime;
    const thaw = game.visualThaw;
    const inKolo = game.koloFrenzy.activeTimer > 0;
    const koloRatio = clamp(game.koloFrenzy.activeTimer / game.koloFrenzy.maxDuration, 0, 1);

    ctx.save();

    if (game.screenShake > 0.2) {
      const sx = (Math.random() - 0.5) * game.screenShake * 1.4;
      const sy = (Math.random() - 0.5) * game.screenShake * 1.4;
      ctx.translate(sx, sy);
    }

    // 1. Frozen Winter Mohács base ground
    ctx.drawImage(this.ground.winterCanvas, 0, 0);

    // 2. Organic undulating Spring Thaw reveal mask (Bonfire + Lit Braziers melt the snow!)
    const thawRadius = 86 + thaw * 690 + game.bonfireFlareGlow * 95;
    ctx.save();
    ctx.beginPath();
    this.traceOrganicCircle(ctx, BONFIRE_X, BONFIRE_Y, thawRadius, time * 0.45, 0.045);
    for (const b of game.braziers) {
      if (b.warmth > 0.05) {
        const br = 96 * b.warmth + thaw * 55;
        this.traceOrganicCircle(ctx, b.x, b.y, br, time * 0.6 + b.x, 0.06);
      }
    }
    ctx.clip();
    ctx.drawImage(this.ground.springCanvas, 0, 0);
    ctx.restore();

    if (thaw < 0.98) {
      ctx.save();
      ctx.beginPath();
      this.traceOrganicCircle(ctx, BONFIRE_X, BONFIRE_Y, thawRadius, time * 0.45, 0.045);
      ctx.strokeStyle = 'rgba(255, 206, 118, 0.28)';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(180, 224, 255, 0.18)';
      ctx.lineWidth = 14;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Danube water shimmer, drifting winter ice floes & firelight water reflections
    this.drawDanubeMotion(ctx, time, thaw);
    drawDanubeReflections(ctx, game);

    // 4. Sprouting spring crocuses & folk blossoms inside thawed zone
    this.drawSpringBlossoms(ctx, game);

    // 5. Snowy footprints behind player
    for (const fp of game.fx.footprints) {
      ctx.save();
      ctx.translate(fp.x, fp.y);
      ctx.rotate(fp.angle);
      ctx.fillStyle = `rgba(18, 32, 52, ${fp.alpha * (1 - thaw * 0.65)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Ember trail patches (from Ember-Woven Bunda)
    for (const ep of game.emberPatches) {
      const a = 1 - ep.life / ep.maxLife;
      const g = ctx.createRadialGradient(ep.x, ep.y, 4, ep.x, ep.y, ep.radius);
      g.addColorStop(0, `rgba(255, 210, 96, ${a * 0.72})`);
      g.addColorStop(0.6, `rgba(255, 104, 36, ${a * 0.45})`);
      g.addColorStop(1, 'rgba(255, 80, 20, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Projected 2D Radial Firelight Shadows away from the Máglya!
    drawRadialFireShadows(ctx, game);

    // 8. Boss Phase 2 telegraphed Ice Lance lanes
    for (const beam of game.bossBeams) {
      drawBossBeam(ctx, beam, time);
    }

    // 9. Táltos-Dob Rhythm Beat Guide Ring around Bonfire & Player feet
    if (game.settings.showBeatGuide && game.phase !== 'title' && game.phase !== 'victory_bloom') {
      this.drawBeatGuide(ctx, game);
    }

    // 10. Kóló Circle Frenzy burning dance ribbons connecting Busó Allies
    if (inKolo) {
      drawKoloLinks(ctx, game.allies, koloRatio, time);
    }

    // 11. Acoustic Shockwaves
    for (const wave of game.waves) {
      this.drawAcousticWave(ctx, wave);
    }

    // 12. Golden Busó Chain-Resonance Arcs
    for (const arc of game.chainArcs) {
      this.drawChainArc(ctx, arc.x1, arc.y1, arc.x2, arc.y2, 1 - arc.life / arc.maxLife);
    }

    // 13. Y-sorted entities (Bonfire, Braziers, Pickups, Player, Busó Allies, Winter Spirits)
    const kolompReach = 185 * game.player.modifiers.kolompRadiusMult * 1.18;
    const renderList: RenderableItem[] = [];

    renderList.push({
      y: BONFIRE_Y,
      draw: (c) =>
        drawBonfire(
          c,
          BONFIRE_X,
          BONFIRE_Y,
          game.bonfireHp / game.bonfireMaxHp,
          time,
          game.rhythm.getBeatFlash(),
          game.bonfireHitFlash,
          game.bonfireFlareGlow
        ),
    });

    for (const b of game.braziers) {
      const inRange = dist(game.player.x, game.player.y, b.x, b.y) <= kolompReach;
      renderList.push({
        y: b.y,
        draw: (c) => drawBrazier(c, b, time, inRange && game.phase === 'playing'),
      });
    }

    for (const pk of game.pickups) {
      renderList.push({
        y: pk.y,
        draw: (c) => drawPickup(c, pk, time),
      });
    }

    for (const ally of game.allies) {
      const inRange = dist(game.player.x, game.player.y, ally.x, ally.y) <= kolompReach;
      renderList.push({
        y: ally.y,
        draw: (c) => drawBusoAlly(c, ally, time, inRange && game.phase === 'playing', inKolo),
      });
    }

    if (game.phase !== 'title') {
      renderList.push({
        y: game.player.y,
        draw: (c) => drawPlayer(c, game.player, time),
      });
    }

    for (const enemy of game.enemies) {
      renderList.push({
        y: enemy.y,
        draw: (c) => drawEnemy(c, enemy, time),
      });
    }

    renderList.sort((a, b) => a.y - b.y);
    for (const item of renderList) {
      item.draw(ctx);
    }

    // 14. Enemy Frost Gust projectiles
    for (const gust of game.frostGusts) {
      this.drawFrostGust(ctx, gust.x, gust.y, gust.radius, time);
    }

    // 15. Overhead Mohács Farsang Garlands & Paper Lanterns
    drawFestivalGarlands(ctx, time, thaw);

    // 16. Rolling Danube Winter Fog Banks (intensified in Act II!)
    drawWinterFogBanks(
      ctx,
      time,
      thaw,
      game.currentAct.actNumber === 2 && game.mode === 'campaign',
      game.settings.reducedShake
    );

    // 17. Dynamic 2D Twilight, Firelight & Spring Bloom God-Rays
    this.drawAtmosphericLighting(ctx, game);
    drawSpringGodRays(ctx, time, thaw, game.settings.reducedShake);

    // 18. Particles (embers, frost shards, snowflakes, spring petals)
    this.drawParticles(ctx, game);

    // 19. Bilateral Diegetic Rhythm Beat Converger (above bottom Instrument Dock)
    if (game.settings.showBeatGuide && (game.phase === 'playing' || game.phase === 'act_intro')) {
      drawBeatConverger(ctx, game);
    }

    // 20. Floating Combat & Rhythm Text
    this.drawFloatingTexts(ctx, game);

    ctx.restore();
  }

  private traceOrganicCircle(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    phase: number,
    wobbleAmp: number
  ): void {
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const r =
        radius *
        (1 +
          Math.sin(a * 5 + phase) * wobbleAmp +
          Math.cos(a * 8 - phase * 0.7) * (wobbleAmp * 0.55));
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  private drawDanubeMotion(ctx: CanvasRenderingContext2D, time: number, thaw: number): void {
    ctx.save();
    ctx.strokeStyle =
      thaw > 0.5
        ? `rgba(255, 224, 150, ${0.18 + thaw * 0.14})`
        : 'rgba(170, 215, 245, 0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const rx = RIVER_SHORE_X + 35 + ((i * 53) % 185);
      const ry = ((i * 67 + time * 22) % (WORLD_HEIGHT + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 6, ry + 26);
      ctx.stroke();
    }

    const iceScale = clamp(1 - thaw * 0.95, 0, 1);
    if (iceScale > 0.06) {
      for (let i = 0; i < 9; i++) {
        const fx = RIVER_SHORE_X + 48 + ((i * 71) % 165);
        const fy = ((i * 118 + time * (16 + (i % 3) * 6)) % (WORLD_HEIGHT + 90)) - 45;
        ctx.fillStyle = `rgba(205, 232, 252, ${0.42 * iceScale})`;
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 * iceScale})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(
          fx,
          fy,
          (18 + (i % 3) * 8) * iceScale,
          (10 + (i % 2) * 5) * iceScale,
          i * 0.5,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private drawSpringBlossoms(ctx: CanvasRenderingContext2D, game: GameEngine): void {
    for (const fl of game.fx.blossoms) {
      if (fl.bloom <= 0.02) continue;
      ctx.save();
      ctx.translate(fl.x, fl.y);
      ctx.scale(fl.bloom, fl.bloom);
      ctx.rotate(fl.angle + Math.sin(game.worldTime * 1.5 + fl.x) * 0.08);
      ctx.fillStyle = fl.color;
      for (let p = 0; p < fl.petals; p++) {
        const a = (p / fl.petals) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(a) * fl.size * 0.55,
          Math.sin(a) * fl.size * 0.55,
          fl.size * 0.48,
          fl.size * 0.3,
          a,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = '#f5a623';
      ctx.beginPath();
      ctx.arc(0, 0, fl.size * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawBeatGuide(ctx: CanvasRenderingContext2D, game: GameEngine): void {
    const phase = game.rhythm.getBeatPhase();
    const distToBeat = game.rhythm.getDistanceToBeat();
    const inPerfectWindow = distToBeat <= 0.17 * game.player.modifiers.rhythmWindowMult;

    const targetR = 76;
    const outerR = targetR + (1 - phase) * 52;

    ctx.save();
    ctx.strokeStyle = inPerfectWindow
      ? 'rgba(255, 224, 102, 0.72)'
      : 'rgba(255, 178, 86, 0.28)';
    ctx.lineWidth = inPerfectWindow ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(BONFIRE_X, BONFIRE_Y, targetR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = inPerfectWindow
      ? 'rgba(255, 238, 150, 0.85)'
      : `rgba(255, 168, 72, ${0.18 + phase * 0.45})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(BONFIRE_X, BONFIRE_Y, outerR, 0, Math.PI * 2);
    ctx.stroke();

    const px = game.player.x;
    const py = game.player.y + 12;
    const pOuter = 23 + (1 - phase) * 18;
    ctx.strokeStyle = inPerfectWindow
      ? 'rgba(255, 224, 102, 0.78)'
      : `rgba(255, 190, 96, ${0.14 + phase * 0.3})`;
    ctx.lineWidth = inPerfectWindow ? 2.4 : 1.4;
    ctx.beginPath();
    ctx.ellipse(px, py, pOuter, pOuter * 0.6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawAcousticWave(ctx: CanvasRenderingContext2D, w: AcousticWave): void {
    const progress = w.life / w.maxLife;
    const alpha = Math.max(0, 1 - progress);

    ctx.save();
    ctx.translate(w.x, w.y);

    if (w.kind === 'kereplo') {
      const fillGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, w.currentRadius);
      if (w.isPerfect) {
        fillGrad.addColorStop(0, `rgba(255, 232, 130, ${alpha * 0.16})`);
        fillGrad.addColorStop(0.62, `rgba(255, 196, 68, ${alpha * 0.48})`);
        fillGrad.addColorStop(1, `rgba(255, 248, 206, ${alpha * 0.88})`);
      } else {
        fillGrad.addColorStop(0, `rgba(245, 160, 75, ${alpha * 0.12})`);
        fillGrad.addColorStop(0.68, `rgba(240, 138, 60, ${alpha * 0.36})`);
        fillGrad.addColorStop(1, `rgba(255, 214, 146, ${alpha * 0.75})`);
      }

      ctx.fillStyle = fillGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, w.currentRadius, w.angle - w.halfAngle, w.angle + w.halfAngle);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = w.isPerfect
        ? `rgba(255, 240, 152, ${alpha})`
        : `rgba(255, 196, 114, ${alpha * 0.92})`;
      ctx.lineWidth = w.isPerfect ? 6 : 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, w.currentRadius, w.angle - w.halfAngle, w.angle + w.halfAngle);
      ctx.stroke();

      if (w.currentRadius > 45) {
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          w.currentRadius * 0.74,
          w.angle - w.halfAngle * 0.92,
          w.angle + w.halfAngle * 0.92
        );
        ctx.stroke();
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          w.currentRadius * 0.5,
          w.angle - w.halfAngle * 0.84,
          w.angle + w.halfAngle * 0.84
        );
        ctx.stroke();
      }
    } else if (
      w.kind === 'kolomp' ||
      w.kind === 'chain_echo' ||
      w.kind === 'brazier_pulse' ||
      w.kind === 'kolo_pulse'
    ) {
      const isChain = w.kind === 'chain_echo' || w.kind === 'kolo_pulse';
      const strokeColor = isChain
        ? `rgba(255, 224, 102, ${alpha * 0.95})`
        : w.isPerfect
          ? `rgba(255, 210, 96, ${alpha * 0.9})`
          : `rgba(235, 178, 92, ${alpha * 0.75})`;

      ctx.fillStyle = isChain
        ? `rgba(255, 214, 102, ${alpha * 0.16})`
        : `rgba(255, 184, 88, ${alpha * 0.1})`;
      ctx.beginPath();
      ctx.arc(0, 0, w.currentRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = isChain ? 5.5 : 4;
      ctx.beginPath();
      ctx.arc(0, 0, w.currentRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, w.currentRadius * 0.82, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const isSolar = w.kind === 'solar_flare';
      const grad = ctx.createRadialGradient(
        0,
        0,
        Math.max(10, w.currentRadius * 0.55),
        0,
        0,
        w.currentRadius
      );
      grad.addColorStop(0, 'rgba(255, 140, 40, 0)');
      grad.addColorStop(
        0.75,
        isSolar ? `rgba(255, 145, 42, ${alpha * 0.42})` : `rgba(255, 185, 68, ${alpha * 0.35})`
      );
      grad.addColorStop(1, `rgba(255, 244, 186, ${alpha * 0.92})`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, w.currentRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 238, 168, ${alpha})`;
      ctx.lineWidth = isSolar ? 8 : 6;
      ctx.beginPath();
      ctx.arc(0, 0, w.currentRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawChainArc(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    alpha: number
  ): void {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 224, 102, ${alpha * 0.92})`;
    ctx.lineWidth = 4;
    ctx.shadowColor = '#ffbe44';
    ctx.shadowBlur = 12;

    const midX = (x1 + x2) * 0.5;
    const midY = (y1 + y2) * 0.5 - 24;
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 8);
    ctx.quadraticCurveTo(midX, midY, x2, y2 - 8);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 250, 220, ${alpha})`;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  private drawFrostGust(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    time: number
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 8);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 1.4);
    g.addColorStop(0, '#e8fbff');
    g.addColorStop(0.5, 'rgba(110, 212, 255, 0.8)');
    g.addColorStop(1, 'rgba(70, 165, 230, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.85, a, a + 1.1);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawAtmosphericLighting(ctx: CanvasRenderingContext2D, game: GameEngine): void {
    const thaw = game.visualThaw;
    const hpRatio = game.bonfireHp / game.bonfireMaxHp;
    const flicker = Math.sin(game.worldTime * 11) * 8 + Math.cos(game.worldTime * 17) * 5;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const fireR = 190 + hpRatio * 185 + game.bonfireFlareGlow * 160 + flicker;
    const fireGlow = ctx.createRadialGradient(BONFIRE_X, BONFIRE_Y, 18, BONFIRE_X, BONFIRE_Y, fireR);
    fireGlow.addColorStop(0, `rgba(255, 168, 66, ${0.24 + game.bonfireFlareGlow * 0.16})`);
    fireGlow.addColorStop(0.45, `rgba(235, 96, 36, ${0.11 + hpRatio * 0.06})`);
    fireGlow.addColorStop(1, 'rgba(235, 96, 36, 0)');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    for (const b of game.braziers) {
      if (b.warmth <= 0.05) continue;
      const br = 125 * b.warmth + flicker * 0.4;
      const bg = ctx.createRadialGradient(b.x, b.y, 8, b.x, b.y, br);
      bg.addColorStop(0, `rgba(255, 178, 72, ${0.22 * b.warmth})`);
      bg.addColorStop(1, 'rgba(255, 120, 40, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(b.x, b.y, br, 0, Math.PI * 2);
      ctx.fill();
    }

    if (thaw > 0.55) {
      const sunAlpha = (thaw - 0.55) * 0.28;
      const sunGrad = ctx.createLinearGradient(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      sunGrad.addColorStop(0, `rgba(255, 224, 145, ${sunAlpha})`);
      sunGrad.addColorStop(1, `rgba(255, 190, 110, ${sunAlpha * 0.4})`);
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    }

    ctx.globalCompositeOperation = 'source-over';

    const vigDark = clamp(0.56 - thaw * 0.42, 0.12, 0.56);
    const vig = ctx.createRadialGradient(
      BONFIRE_X,
      BONFIRE_Y,
      240 + thaw * 260,
      BONFIRE_X,
      BONFIRE_Y,
      820
    );
    vig.addColorStop(0, 'rgba(8, 14, 28, 0)');
    vig.addColorStop(1, `rgba(6, 12, 26, ${vigDark})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, game: GameEngine): void {
    for (const pt of game.fx.particles) {
      const alpha = pt.alpha * Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rotation);
      ctx.fillStyle = pt.color;

      if (pt.kind === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.kind === 'frost') {
        ctx.beginPath();
        ctx.moveTo(0, -pt.size);
        ctx.lineTo(pt.size * 0.7, 0);
        ctx.lineTo(0, pt.size);
        ctx.lineTo(-pt.size * 0.7, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawFloatingTexts(ctx: CanvasRenderingContext2D, game: GameEngine): void {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ft of game.fx.floatingTexts) {
      const progress = ft.life / ft.maxLife;
      const alpha = progress < 0.7 ? 1 : Math.max(0, 1 - (progress - 0.7) / 0.3);
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${Math.round(16 * ft.scale)}px "Cinzel", Georgia, serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(18, 10, 8, 0.88)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }
}
