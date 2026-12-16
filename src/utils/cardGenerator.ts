import { FestiveCard } from '../types';

export interface AwardPreset {
  badge: string;
  headline: string;
  wish: string;
}

export const AWARD_PRESETS: AwardPreset[] = [
  {
    badge: '👑 MVP DELLA CENA 2026',
    headline: 'Buon Natale!',
    wish: 'Un brindisi alla squadra più brillante di sempre 🥂',
  },
  {
    badge: '🥂 CAMPIONI DEL BRINDISI',
    headline: 'Auguri Samsonite!',
    wish: 'Che il 2027 sia pieno di sorrisi e nuovi viaggi ✨',
  },
  {
    badge: '✨ SCATTO LEGGENDARIO',
    headline: 'Magia di Natale',
    wish: 'Ricordi d’oro dalla nostra Cena di Natale 2026 🎄',
  },
  {
    badge: '🎅 SPIRITO NATALIZIO 100%',
    headline: 'Feste Indimenticabili',
    wish: 'Sorrisi, amici e spirito di squadra sotto l’albero 🎁',
  },
  {
    badge: '⭐ STELLE DELLA SERATA',
    headline: 'Buone Feste!',
    wish: 'Pronti a partire insieme verso un super 2027 🧳',
  },
];

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let dx = x;
  let dy = y;
  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    dx = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    dy = y - (drawH - h) / 2;
  }
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function drawSparkleStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const x1 = cx + Math.cos(angle) * size;
    const y1 = cy + Math.sin(angle) * size;
    const mid = angle + Math.PI / 4;
    const x2 = cx + Math.cos(mid) * (size * 0.24);
    const y2 = cy + Math.sin(mid) * (size * 0.24);
    if (i === 0) ctx.moveTo(x1, y1);
    else ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFestiveBackdrop(ctx: CanvasRenderingContext2D, W: number, H: number) {
  // Deep crimson & pine luxury holiday gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#3a0715');
  bg.addColorStop(0.45, '#1c050c');
  bg.addColorStop(1, '#0c1b15');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft warm gold bokeh glows
  const glows: [number, number, number, string][] = [
    [W * 0.18, H * 0.12, W * 0.42, 'rgba(220, 42, 72, 0.25)'],
    [W * 0.85, H * 0.22, W * 0.36, 'rgba(245, 196, 81, 0.16)'],
    [W * 0.5, H * 0.88, W * 0.55, 'rgba(20, 110, 74, 0.24)'],
  ];
  for (const [gx, gy, gr, col] of glows) {
    const rad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    rad.addColorStop(0, col);
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);
  }

  // Delicate falling snow dots & golden stars
  for (let i = 0; i < 42; i++) {
    const sx = ((i * 197 + 43) % 1000) / 1000 * W;
    const sy = ((i * 313 + 71) % 1000) / 1000 * H;
    const sr = 2.5 + (i % 5) * 1.8;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 232, 160, 0.45)' : 'rgba(255, 250, 240, 0.35)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ornate double champagne-gold border
  const goldStroke = ctx.createLinearGradient(0, 0, W, H);
  goldStroke.addColorStop(0, '#fff2b8');
  goldStroke.addColorStop(0.5, '#d69e2e');
  goldStroke.addColorStop(1, '#fff0ad');
  ctx.strokeStyle = goldStroke;
  ctx.lineWidth = 4;
  drawRoundedRectPath(ctx, 32, 32, W - 64, H - 64, 42);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 232, 165, 0.28)';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, 48, 48, W - 96, H - 96, 32);
  ctx.stroke();
}

function drawGoldLogoWithHat(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement,
  centerX: number,
  topY: number,
  logoWidth: number
) {
  const logoH = (logo.height / logo.width) * logoWidth;
  const x = centerX - logoWidth / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(246, 206, 105, 0.45)';
  ctx.shadowBlur = 18;
  ctx.drawImage(logo, x, topY, logoWidth, logoH);
  ctx.restore();

  // Cute festive Santa hat perched on the "S"
  ctx.save();
  ctx.translate(x + logoWidth * 0.04, topY + logoH * 0.05);
  ctx.rotate(-0.36);
  const s = logoWidth * 0.14;
  ctx.fillStyle = '#cf1b36';
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, 0);
  ctx.quadraticCurveTo(0, -s * 1.05, s * 0.8, -s * 0.55);
  ctx.quadraticCurveTo(s * 0.45, -s * 0.2, s * 0.45, 0);
  ctx.closePath();
  ctx.fill();
  // Pom-pom
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.arc(s * 0.85, -s * 0.42, s * 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Fur trim
  drawRoundedRectPath(ctx, -s * 0.58, -s * 0.12, s * 1.12, s * 0.28, s * 0.14);
  ctx.fill();
  ctx.restore();

  // Golden star above the swirl
  drawSparkleStar(ctx, x + logoWidth * 0.61, topY - 12, 16, '#ffe99e');
  return logoH;
}

/**
 * Generates Option #1: Luxury 1080x1920 Christmas Greeting Card / WhatsApp Story PNG
 */
export async function generateHolidayPostcard(
  card: FestiveCard,
  award: AwardPreset,
  isJackpot: boolean
): Promise<string> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  drawFestiveBackdrop(ctx, W, H);

  const [photo, logo] = await Promise.all([
    loadImg(`./${card.cardImage}`),
    loadImg('./samsonite-gold.png'),
  ]);

  // Top Samsonite Gold Logo + Santa Hat
  drawGoldLogoWithHat(ctx, logo, W / 2, 108, 420);

  // Subtle Christmas Edition Subtitle
  ctx.fillStyle = 'rgba(255, 232, 170, 0.82)';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CENA DI NATALE 2026 · EDIZIONE SPECIALE', W / 2, 236);

  // Award / Jackpot Ribbon Pill
  const pillW = 650;
  const pillH = 68;
  const pillX = (W - pillW) / 2;
  const pillY = 278;
  const pillGrad = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY);
  pillGrad.addColorStop(0, '#e5b243');
  pillGrad.addColorStop(0.5, '#fff0b3');
  pillGrad.addColorStop(1, '#d99c2b');
  ctx.fillStyle = pillGrad;
  drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 34);
  ctx.fill();

  ctx.fillStyle = '#2b0710';
  ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(isJackpot ? `🎰 JACKPOT · ${award.badge}` : award.badge, W / 2, pillY + 45);

  // Large Centerpiece Portrait Photo in Ornate Gold Frame
  const frameX = 115;
  const frameY = 390;
  const frameW = W - 230; // 850
  const frameH = 1090;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 45;
  ctx.shadowOffsetY = 22;
  const frameGrad = ctx.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH);
  frameGrad.addColorStop(0, '#ffe89e');
  frameGrad.addColorStop(0.5, '#b87d1e');
  frameGrad.addColorStop(1, '#fff0ba');
  ctx.fillStyle = frameGrad;
  drawRoundedRectPath(ctx, frameX - 10, frameY - 10, frameW + 20, frameH + 20, 42);
  ctx.fill();
  ctx.restore();

  drawCoverImage(ctx, photo, frameX, frameY, frameW, frameH, 34);

  // Corner sparkles on photo frame
  drawSparkleStar(ctx, frameX + 8, frameY + 8, 28, '#fff4c2');
  drawSparkleStar(ctx, frameX + frameW - 8, frameY + frameH - 8, 28, '#fff4c2');

  // Bottom Warm Holiday Greeting Typography
  const headlineGrad = ctx.createLinearGradient(200, 1540, 880, 1660);
  headlineGrad.addColorStop(0, '#fff7d6');
  headlineGrad.addColorStop(0.5, '#f6ce69');
  headlineGrad.addColorStop(1, '#fff0b3');
  ctx.fillStyle = headlineGrad;
  ctx.font = 'italic 700 84px "Playfair Display", Georgia, serif';
  ctx.fillText(award.headline, W / 2, 1612);

  ctx.fillStyle = 'rgba(255, 245, 226, 0.9)';
  ctx.font = '500 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(award.wish, W / 2, 1682);

  // Stats / Memory Stamp
  ctx.fillStyle = 'rgba(255, 224, 145, 0.72)';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `🎄 Spirito ${card.stats.spirito}   ·   ✨ Sorriso ${card.stats.sorriso}   ·   🥂 Brindisi ${card.stats.brindisi}`,
    W / 2,
    1768
  );

  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Figurina #${String(card.cardNumber).padStart(3, '0')} · 15 Dicembre 2026`, W / 2, 1828);

  return canvas.toDataURL('image/png');
}

/**
 * Generates Option #2: Classic 900x2080 Festive Christmas Photobooth 3-Photo Strip PNG
 */
export async function generatePhotoboothStrip(stripCards: FestiveCard[]): Promise<string> {
  const W = 900;
  const H = 2080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  drawFestiveBackdrop(ctx, W, H);

  const selected = stripCards.slice(0, 3);
  while (selected.length < 3 && stripCards.length > 0) {
    selected.push(stripCards[selected.length % stripCards.length]);
  }

  const [logo, ...photos] = await Promise.all([
    loadImg('./samsonite-gold.png'),
    ...selected.map((c) => loadImg(`./${c.cardImage}`)),
  ]);

  // Top Header Strip
  ctx.fillStyle = 'rgba(255, 232, 168, 0.85)';
  ctx.font = '800 25px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('❄️  PHOTOBOOTH DI NATALE 2026  ❄️', W / 2, 118);

  // 3 Stacked Photo Frames (clean classic vertical photobooth proportion!)
  const boxW = 736;
  const boxH = 515;
  const boxX = (W - boxW) / 2;
  const startY = 160;
  const gap = 36;

  photos.forEach((img, idx) => {
    const y = startY + idx * (boxH + gap);

    // Subtle white/gold Polaroid-style thin bezel
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#fff8ea';
    drawRoundedRectPath(ctx, boxX - 10, y - 10, boxW + 20, boxH + 20, 22);
    ctx.fill();
    ctx.restore();

    // Inner photo (slightly smart top-weighted cover crop so faces stay centered!)
    ctx.save();
    drawRoundedRectPath(ctx, boxX, y, boxW, boxH, 16);
    ctx.clip();
    const imgRatio = img.width / img.height;
    const boxRatio = boxW / boxH;
    let dw = boxW;
    let dh = boxH;
    let dx = boxX;
    let dy = y;
    if (imgRatio > boxRatio) {
      dw = boxH * imgRatio;
      dx = boxX - (dw - boxW) / 2;
    } else {
      dh = boxW / imgRatio;
      // Keep top 22% bias so heads/faces are never cropped!
      dy = y - (dh - boxH) * 0.24;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();

    // Tiny golden film-strip timestamp badge in bottom-right of each frame
    const c = selected[idx];
    if (c) {
      ctx.fillStyle = 'rgba(18, 6, 10, 0.72)';
      drawRoundedRectPath(ctx, boxX + boxW - 146, y + boxH - 42, 132, 30, 15);
      ctx.fill();
      ctx.fillStyle = '#ffe9a3';
      ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`#${String(c.cardNumber).padStart(3, '0')} · ${c.timeFormatted}`, boxX + boxW - 80, y + boxH - 21);
    }
  });

  // Bottom Festive Samsonite Seal
  const footerTop = startY + 3 * (boxH + gap) + 28;
  drawGoldLogoWithHat(ctx, logo, W / 2, footerTop, 370);

  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'italic 700 44px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Buon Natale dal Team!', W / 2, footerTop + 132);

  ctx.fillStyle = 'rgba(255, 240, 210, 0.65)';
  ctx.font = '700 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('CENA DI NATALE · 15 DICEMBRE 2026', W / 2, footerTop + 174);

  return canvas.toDataURL('image/png');
}
