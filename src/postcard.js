/**
 * Dark Cosmic Neon 3D Postcard Exporter (1200 x 1600 PNG)
 * Composites the live 3D particle / meme figurine canvas onto a glowing neon cyber poster card.
 */

function wrapTextLines(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split(/\n/);
  const lines = [];
  for (const para of paragraphs) {
    if (!para) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const ch of para) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines.slice(0, 4);
}

export function generatePostcardDataURL(webglCanvas, cardData, themeInfo, meta = {}) {
  const W = 1200;
  const H = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const stops = themeInfo?.bgStops || ['#140928', '#090716', '#04030b'];
  const accent = themeInfo?.accentHex || '#ff2a85';
  const accent2 = themeInfo?.accent2Hex || '#00f0ff';

  // 1. Deep cosmic gradient background
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.38, 60, W * 0.5, H * 0.5, H * 0.78);
  bg.addColorStop(0, stops[0]);
  bg.addColorStop(0.55, stops[1]);
  bg.addColorStop(1, stops[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Neon outer frame
  const grad = ctx.createLinearGradient(40, 40, W - 40, H - 40);
  grad.addColorStop(0, accent);
  grad.addColorStop(1, accent2);
  ctx.strokeStyle = grad;
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  // 3. Top Header
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 34px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(cardData.title || 'NOËL · 2026', 84, 114);

  ctx.fillStyle = accent2;
  ctx.font = '600 18px "PingFang SC", "Microsoft YaHei", sans-serif';
  const modeLabel = meta.modeLabel || '3D 粒子圣诞树';
  ctx.fillText(`${modeLabel}   ·   ${themeInfo?.name || '赛博霓虹'}`, 84, 146);

  if (meta.heroName) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffe066';
    ctx.font = '700 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    const scorePart = meta.meritCount > 0 ? ` · 抽象值 ${meta.meritCount}` : '';
    ctx.fillText(`★ C位: ${meta.heroName}${scorePart}`, W - 84, 126);
    ctx.textAlign = 'left';
  }

  // 4. Artwork stage snapshot
  const artX = 76;
  const artY = 180;
  const artW = W - 152;
  const artH = 980;

  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fillRect(artX, artY, artW, artH);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(artX, artY, artW, artH);

  const srcW = webglCanvas.width;
  const srcH = webglCanvas.height;
  if (srcW > 0 && srcH > 0) {
    const srcAspect = srcW / srcH;
    const dstAspect = artW / artH;
    let sx = 0, sy = 0, sw = srcW, sh = srcH;
    if (srcAspect > dstAspect) {
      sw = srcH * dstAspect;
      sx = (srcW - sw) * 0.5;
    } else {
      sh = srcW / dstAspect;
      sy = Math.max(0, (srcH - sh) * 0.36);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(artX + 2, artY + 2, artW - 4, artH - 4);
    ctx.clip();
    ctx.drawImage(webglCanvas, sx, sy, sw, sh, artX, artY, artW, artH);
    ctx.restore();
  }

  // 5. Bottom Glassmorphic Greeting Plaque
  const px = 76;
  const py = 1192;
  const pw = W - 152;
  const ph = 324;

  ctx.fillStyle = 'rgba(14, 12, 28, 0.84)';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px, py, pw, ph);

  // Top neon accent bar
  ctx.fillStyle = grad;
  ctx.fillRect(px, py, pw, 6);

  ctx.fillStyle = accent2;
  ctx.font = '700 20px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('TO', px + 38, py + 58);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 30px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(cardData.to || '亲爱的朋友', px + 84, py + 60);

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '400 32px "PingFang SC", "Microsoft YaHei", sans-serif';
  const lines = wrapTextLines(ctx, cardData.msg, pw - 76);
  lines.forEach((line, idx) => {
    ctx.fillText(line, px + 38, py + 124 + idx * 46);
  });

  const footY = py + ph - 48;
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.moveTo(px + 38, footY - 34);
  ctx.lineTo(px + pw - 38, footY - 34);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '700 18px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('FROM', px + 38, footY);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(cardData.from || '你的朋友', px + 114, footY + 1);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '600 18px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('DEC · 2026', px + pw - 38, footY);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export function downloadDataURL(dataUrl, filename = 'noel-3d-card-2026.png') {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
