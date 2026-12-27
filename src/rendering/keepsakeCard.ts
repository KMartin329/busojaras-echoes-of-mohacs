import { BLESSINGS_CATALOG } from '../data/blessings';
import { GameStateSnapshot } from '../game/types';
import { Locale, TRANSLATIONS } from '../i18n/translations';

/**
 * Generates an ornate 1200x675 Hungarian folk-woodcut Mohács Carnival Keepsake Certificate
 * purely on an offscreen 2D Canvas (zero external images -> zero CORS taint!) so players
 * and evaluators can download & share their victory card as PNG.
 */
export function renderKeepsakeCanvas(
  snap: GameStateSnapshot,
  locale: Locale,
  rankTitle: string
): HTMLCanvasElement {
  const W = 1200;
  const H = 675;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const t = TRANSLATIONS[locale];
  const isVictory = snap.phase === 'victory';

  // 1. Warm smoked-walnut / sunrise background
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.34, 40, W * 0.5, H * 0.5, 760);
  if (isVictory) {
    bg.addColorStop(0, '#442416');
    bg.addColorStop(0.55, '#201318');
    bg.addColorStop(1, '#0e0c15');
  } else {
    bg.addColorStop(0, '#1e2c44');
    bg.addColorStop(0.6, '#141726');
    bg.addColorStop(1, '#0b0d17');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative rays behind crest
  ctx.save();
  ctx.translate(W * 0.5, 130);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.strokeStyle = isVictory ? 'rgba(255, 209, 102, 0.08)' : 'rgba(130, 210, 255, 0.07)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 520, Math.sin(a) * 520);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Ornate double folk-gold border frame
  ctx.strokeStyle = isVictory ? '#ffd166' : '#85d6ff';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, W - 52, H - 52);

  ctx.strokeStyle = 'rgba(244, 178, 86, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(38, 38, W - 76, H - 76);

  // Corner folk diamonds
  for (const [cx, cy] of [
    [38, 38],
    [W - 38, 38],
    [38, H - 38],
    [W - 38, H - 38],
  ]) {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 10, cy);
    ctx.lineTo(cx, cy + 10);
    ctx.lineTo(cx - 10, cy);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Vector Horned Busó Mask Emblem at top center
  drawMaskEmblem(ctx, W * 0.5, 102, 1.15);

  // 4. Headings & Heritage Kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e89a48';
  ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(t.unescoBadge.toUpperCase(), W * 0.5, 172);

  ctx.fillStyle = isVictory ? '#ffe588' : '#bceeff';
  ctx.font = '800 44px "Cinzel", Georgia, serif';
  ctx.fillText(
    isVictory ? t.endScreen.victoryTitle : t.endScreen.defeatTitle,
    W * 0.5,
    226
  );

  ctx.fillStyle = '#f5ead8';
  ctx.font = '600 20px "Cinzel", Georgia, serif';
  const diffLabel = t.difficulty[snap.difficulty].label;
  ctx.fillText(
    `${t.title}: ${t.subtitle}  ·  ${rankTitle}  (${diffLabel})`,
    W * 0.5,
    264
  );

  // 5. Stat Cards Grid (2x3)
  const statItems: Array<[string, string]> = [
    [t.endScreen.finalScore, snap.stats.score.toLocaleString()],
    [t.endScreen.rhythmAccuracy, `${snap.rhythmAccuracy}%`],
    [t.endScreen.maxCombo, `×${snap.stats.maxCombo}`],
    [t.endScreen.chainEchoes, `${snap.stats.chainEchoes} (Max ×${Math.max(1, snap.stats.peakChainDepth)})`],
    [t.endScreen.spiritsBanished, String(snap.stats.spiritsBanished)],
    [t.endScreen.perfectBeats, String(snap.stats.perfectBeats)],
  ];

  const cardW = 326;
  const cardH = 88;
  const gapX = 24;
  const gapY = 20;
  const startX = (W - (cardW * 3 + gapX * 2)) * 0.5;
  const startY = 298;

  statItems.forEach(([label, val], i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c8b8a4';
    ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(label.toUpperCase(), x + cardW * 0.5, y + 31);

    ctx.fillStyle = '#ffd166';
    ctx.font = '800 28px "Cinzel", Georgia, serif';
    ctx.fillText(val, x + cardW * 0.5, y + 67);
  });

  // 6. Carved Blessings Collected row
  if (snap.activeBlessings.length > 0) {
    const unique = Array.from(new Set(snap.activeBlessings));
    const names = unique
      .map((id) => {
        const meta = BLESSINGS_CATALOG.find((m) => m.id === id);
        return `${meta?.symbol ?? '✦'} ${t.blessings[id].name}`;
      })
      .slice(0, 4)
      .join('   ·   ');

    ctx.fillStyle = '#f2dec0';
    ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(names, W * 0.5, 542);
  }

  // 7. Authentic Mohács Quote footer
  ctx.fillStyle = '#c8b8a4';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(
    isVictory ? t.endScreen.victoryQuote : t.endScreen.defeatQuote,
    W * 0.5,
    598
  );

  ctx.fillStyle = 'rgba(255, 209, 102, 0.6)';
  ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('kmartin329.github.io/busojaras-echoes-of-mohacs', W * 0.5, 628);

  return canvas;
}

function drawMaskEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Medallion circle
  ctx.fillStyle = '#241312';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ram horns
  ctx.fillStyle = '#f0dec0';
  ctx.strokeStyle = '#1d0d0a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.quadraticCurveTo(-30, -24, -22, -38);
  ctx.quadraticCurveTo(-14, -26, -4, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(10, -14);
  ctx.quadraticCurveTo(30, -24, 22, -38);
  ctx.quadraticCurveTo(14, -26, 4, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Carved wooden mask
  ctx.fillStyle = '#c73e24';
  ctx.beginPath();
  ctx.ellipse(0, 2, 18, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing eyes
  ctx.fillStyle = '#180a08';
  ctx.beginPath();
  ctx.ellipse(-7, -3, 4.5, 3, 0.2, 0, Math.PI * 2);
  ctx.ellipse(7, -3, 4.5, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(-7, -3, 1.8, 0, Math.PI * 2);
  ctx.arc(7, -3, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // White mustache
  ctx.strokeStyle = '#f5e8d0';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 9);
  ctx.quadraticCurveTo(-5, 5, 0, 8);
  ctx.quadraticCurveTo(5, 5, 12, 9);
  ctx.stroke();

  ctx.restore();
}

export function downloadKeepsakePng(
  snap: GameStateSnapshot,
  locale: Locale,
  rankTitle: string
): void {
  const canvas = renderKeepsakeCanvas(snap, locale, rankTitle);
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = `busojaras-mohacs-${snap.stats.score}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
