// Sapna Studio — 1080x1350 canvas poster renderer (no external assets, fully deterministic).

import { hashString } from './analyzer.js';
import { drawMotif } from './poster-motifs.js';

export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1350;

const SERIF = 'Georgia, "Times New Roman", "Noto Serif Devanagari", "Noto Serif Kannada", "Nirmala UI", serif';
const SANS = '"Segoe UI", system-ui, -apple-system, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Kannada", "Nirmala UI", Arial, sans-serif';

const SKY_NEG = ['#030616', '#081026', '#101A3C', '#1B2350', '#262455'];
const SKY_MID = ['#080C22', '#131845', '#2A2270', '#4B3294', '#7A4E9E'];
const SKY_POS = ['#151545', '#3C2A85', '#7D4597', '#D06E77', '#F6BA72'];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function clampMood(mood) {
  return clamp(Number.isFinite(mood) ? mood : 0, -1, 1);
}

function hexToRgb(hex) {
  const clean = String(hex).replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((ch) => ch + ch).join('') : clean.padEnd(6, '0').slice(0, 6);
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

function toHex(value) {
  return Math.round(clamp(value, 0, 255)).toString(16).padStart(2, '0');
}

function rgbToHex(rgb) {
  return `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;
}

export function mixHex(a, b, t) {
  const ra = hexToRgb(a);
  const rb = hexToRgb(b);
  const k = clamp(t, 0, 1);
  return rgbToHex([ra[0] + (rb[0] - ra[0]) * k, ra[1] + (rb[1] - ra[1]) * k, ra[2] + (rb[2] - ra[2]) * k]);
}

export function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${clamp(alpha, 0, 1)})`;
}

/** Five-stop gradient sky, blended between heavy / mixed / radiant palettes. */
export function moodSkyPalette(mood) {
  const m = clampMood(mood);
  if (m <= 0) {
    const t = m + 1;
    return SKY_NEG.map((color, i) => mixHex(color, SKY_MID[i], t));
  }
  return SKY_MID.map((color, i) => mixHex(color, SKY_POS[i], m));
}

export function celestialKind(mood) {
  return clampMood(mood) >= 0.2 ? 'sun' : 'moon';
}

export function accentFor(mood) {
  const m = clampMood(mood);
  if (m < -0.15) return '#5ED3C8';
  if (m > 0.15) return '#F6C47B';
  return '#C9C2FF';
}

/** Short, single-line excerpt for the poster (first act, word-boundary trimmed). */
export function buildExcerpt(story, maxLen = 150) {
  const text = story && Array.isArray(story.acts) && story.acts[0] && typeof story.acts[0].text === 'string'
    ? story.acts[0].text
    : '';
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return 'A dream remembered in three small acts.';
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = (lastSpace > maxLen * 0.5 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-–—]+$/, '');
  return `${trimmed}…`;
}

export function posterFilename(title, date) {
  const slug = String(title || 'dream')
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 40)
    .replace(/^-|-$/g, '') || 'dream';
  const time = Date.parse(date);
  const day = Number.isFinite(time) ? new Date(time).toISOString().slice(0, 10) : 'undated';
  return `sapna-studio-${slug}-${day}.png`;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text).replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines = [];
  let index = 0;
  while (index < words.length && lines.length < maxLines) {
    let line = '';
    while (index < words.length) {
      const candidate = line ? `${line} ${words[index]}` : words[index];
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
        index += 1;
      } else break;
    }
    if (!line) {
      let word = words[index];
      index += 1;
      while (word.length > 1 && ctx.measureText(word).width > maxWidth) word = word.slice(0, -1);
      line = word;
    }
    const lastAllowed = lines.length === maxLines - 1;
    if (lastAllowed && index < words.length) {
      let clipped = line;
      while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
        const at = clipped.lastIndexOf(' ');
        clipped = at > 0 ? clipped.slice(0, at) : clipped.slice(0, -1);
      }
      lines.push(`${clipped}…`);
      return lines;
    }
    lines.push(line);
  }
  return lines;
}

function fitTitle(ctx, title, maxWidth, maxLines) {
  for (let size = 94; size >= 52; size -= 2) {
    ctx.font = `700 ${size}px ${SERIF}`;
    const lines = wrapLines(ctx, title, maxWidth, maxLines);
    if (lines.length <= maxLines && !lines[lines.length - 1].endsWith('…')) {
      return { lines, size, lineHeight: Math.round(size * 1.07) };
    }
    if (size === 52) return { lines, size, lineHeight: Math.round(size * 1.07) };
  }
  return { lines: [title], size: 52, lineHeight: 56 };
}

function star4(ctx, x, y, r, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Scene layers
// ---------------------------------------------------------------------------

function drawSky(ctx, palette) {
  const sky = ctx.createLinearGradient(0, 0, 0, POSTER_HEIGHT);
  palette.forEach((color, i) => sky.addColorStop(i / (palette.length - 1), color));
  // Make the lower third darker so the text block always has AA contrast.
  const shade = ctx.createLinearGradient(0, 560, 0, POSTER_HEIGHT);
  shade.addColorStop(0, 'rgba(4,7,20,0)');
  shade.addColorStop(0.32, 'rgba(4,7,20,0.72)');
  shade.addColorStop(0.62, 'rgba(4,7,20,0.9)');
  shade.addColorStop(1, 'rgba(3,5,16,0.96)');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
}

function drawNebula(ctx, rng, palette) {
  const tones = ['#8B7CFF', '#5ED3C8', palette[4], '#F2B866'];
  for (let i = 0; i < 5; i += 1) {
    const x = 120 + rng() * 840;
    const y = 80 + rng() * 620;
    const r = 240 + rng() * 280;
    const tone = tones[i % tones.length];
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(tone, 0.13 + rng() * 0.08));
    g.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function drawStars(ctx, rng, count, maxY) {
  const tones = ['#FFF6E0', '#EAE6FF', '#C9C2FF', '#B7F1EA'];
  for (let i = 0; i < count; i += 1) {
    const x = rng() * POSTER_WIDTH;
    const y = rng() * maxY;
    const r = 0.8 + rng() * 1.9;
    const alpha = 0.3 + rng() * 0.62 * (1 - (y / maxY) * 0.55);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(tones[Math.floor(rng() * tones.length)], alpha);
    ctx.fill();
    if (r > 2.25) {
      ctx.strokeStyle = rgba('#FFF6E0', alpha * 0.5);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - r * 4, y);
      ctx.lineTo(x + r * 4, y);
      ctx.moveTo(x, y - r * 4);
      ctx.lineTo(x, y + r * 4);
      ctx.stroke();
    }
  }
}

function drawCelestial(ctx, kind, palette, rng) {
  const cx = 790 + (rng() - 0.5) * 80;
  const cy = 300 + (rng() - 0.5) * 50;
  const r = kind === 'sun' ? 112 : 104;
  if (kind === 'sun') {
    const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 4.2);
    halo.addColorStop(0, rgba('#F6BA72', 0.5));
    halo.addColorStop(0.45, rgba('#E07A6E', 0.2));
    halo.addColorStop(1, rgba('#E07A6E', 0));
    ctx.fillStyle = halo;
    ctx.fillRect(cx - r * 4.3, cy - r * 4.3, r * 8.6, r * 8.6);
    ctx.save();
    ctx.strokeStyle = rgba('#F6C47B', 0.42);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const rays = 14;
    for (let i = 0; i < rays; i += 1) {
      const angle = (i / rays) * Math.PI * 2 + rng() * 0.15;
      const inner = r * 1.32;
      const outer = r * (1.55 + rng() * 0.34);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
      ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
    ctx.fillStyle = rgba('#F2B866', 0.22);
    ctx.fill();
    const core = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.1, cx, cy, r);
    core.addColorStop(0, '#FFF4D2');
    core.addColorStop(0.55, '#F8C57E');
    core.addColorStop(1, '#E8836F');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = core;
    ctx.fill();
    return;
  }
  const halo = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 3.6);
  halo.addColorStop(0, rgba('#DCD6FF', 0.34));
  halo.addColorStop(0.4, rgba('#8B7CFF', 0.16));
  halo.addColorStop(1, rgba('#8B7CFF', 0));
  ctx.fillStyle = halo;
  ctx.fillRect(cx - r * 3.7, cy - r * 3.7, r * 7.4, r * 7.4);
  const crescent = rng() < 0.55;
  const moonGradient = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  moonGradient.addColorStop(0, '#FFF8E6');
  moonGradient.addColorStop(0.6, '#F3E3BE');
  moonGradient.addColorStop(1, '#C9BDF0');
  if (crescent) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.46, cy - r * 0.2, r * 0.86, 0, Math.PI * 2, true);
    ctx.fillStyle = moonGradient;
    ctx.fill('evenodd');
    ctx.restore();
    star4(ctx, cx + r * 0.48, cy - r * 0.38, r * 0.2, '#F6C47B', 0.95);
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = moonGradient;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = rgba('#8E82C7', 0.2);
    const craters = [[-0.32, -0.2, 0.2], [0.24, 0.12, 0.26], [-0.1, 0.42, 0.14], [0.38, -0.34, 0.1], [-0.5, 0.24, 0.11]];
    for (const [dx, dy, cr] of craters) {
      ctx.beginPath();
      ctx.arc(cx + dx * r, cy + dy * r, cr * r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function silhouetteColors(palette) {
  return {
    far: mixHex(palette[1], '#03050F', 0.45),
    mid: mixHex(palette[2], '#03050F', 0.58),
    near: mixHex(palette[1], '#02040C', 0.78),
    lit: '#F6C47B'
  };
}

function drawPines(ctx, rng, baseY, count, minH, maxH, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const step = POSTER_WIDTH / (count - 1);
  for (let i = 0; i < count; i += 1) {
    const x = -30 + i * step + (rng() - 0.5) * step * 0.7;
    const h = minH + rng() * (maxH - minH);
    const w = h * 0.3;
    for (let tier = 0; tier < 3; tier += 1) {
      const top = baseY - h + (tier * h) / 3.4;
      const half = w * (0.55 + tier * 0.28);
      const bottom = top + h / 2.1;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + half, bottom);
      ctx.lineTo(x - half, bottom);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillRect(x - w * 0.1, baseY - 4, w * 0.2, 26);
  }
  ctx.restore();
}

function drawWindows(ctx, x, y, cols, rows, cellW, cellH, gap, rng, probability = 0.55) {
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (rng() > probability) continue;
      ctx.fillStyle = rgba('#F6C47B', 0.55 + rng() * 0.35);
      ctx.fillRect(x + col * (cellW + gap), y + row * (cellH + gap), cellW, cellH);
    }
  }
}

function drawHorizon(ctx, settingId, palette, rng, accent) {
  const { far, mid, near } = silhouetteColors(palette);
  const baseY = 872;
  // Warm/cool light band sitting on the horizon.
  const band = ctx.createRadialGradient(740, baseY - 40, 20, 740, baseY - 40, 640);
  band.addColorStop(0, rgba(accent, 0.26));
  band.addColorStop(1, rgba(accent, 0));
  ctx.fillStyle = band;
  ctx.fillRect(0, baseY - 320, POSTER_WIDTH, 520);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, POSTER_WIDTH, 1010);
  ctx.clip();

  const id = settingId || 'unknown';
  if (id === 'water') {
    ctx.fillStyle = far;
    ctx.fillRect(0, baseY - 14, POSTER_WIDTH, 200);
    ctx.fillStyle = rgba('#0A1030', 0.55);
    ctx.fillRect(0, baseY - 14, POSTER_WIDTH, 200);
    for (let row = 0; row < 6; row += 1) {
      const y = baseY + row * 22;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= POSTER_WIDTH; x += 60) {
        ctx.quadraticCurveTo(x + 30, y + (row % 2 ? -9 : 9), x + 60, y);
      }
      ctx.strokeStyle = rgba(mixHex(palette[4], '#FFFFFF', 0.35), 0.28 - row * 0.03);
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    for (let i = 0; i < 9; i += 1) {
      const w = 90 + rng() * 150;
      const x = 720 + (rng() - 0.5) * 200 - w / 2;
      ctx.fillStyle = rgba('#FFE7B0', 0.3 - i * 0.025);
      roundRectPath(ctx, x, baseY + 4 + i * 16, w, 6, 3);
      ctx.fill();
    }
    ctx.fillStyle = near;
    ctx.beginPath();
    ctx.moveTo(0, 1010);
    ctx.lineTo(0, 900);
    ctx.quadraticCurveTo(180, 852, 340, 890);
    ctx.quadraticCurveTo(520, 920, 700, 884);
    ctx.quadraticCurveTo(880, 850, 1080, 900);
    ctx.lineTo(1080, 1010);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'forest') {
    drawPines(ctx, rng, baseY - 6, 18, 150, 260, far, 0.85);
    drawPines(ctx, rng, baseY + 22, 14, 190, 320, mid, 0.95);
    drawPines(ctx, rng, baseY + 58, 10, 230, 380, near, 1);
  } else if (id === 'home') {
    const houses = [[20, 150, 128], [190, 116, 170], [330, 172, 110], [540, 132, 150], [700, 162, 124], [880, 122, 170]];
    for (const [hx, hw, hh] of houses) {
      const top = baseY + 40 - hh;
      ctx.fillStyle = mid;
      ctx.fillRect(hx, top, hw, hh + 80);
      ctx.beginPath();
      ctx.moveTo(hx - 14, top);
      ctx.lineTo(hx + hw / 2, top - hw * 0.42);
      ctx.lineTo(hx + hw + 14, top);
      ctx.closePath();
      ctx.fillStyle = near;
      ctx.fill();
      ctx.fillRect(hx + hw * 0.68, top - hw * 0.34, 16, 34);
      const cols = Math.max(2, Math.floor(hw / 46));
      drawWindows(ctx, hx + 18, top + 26, cols, 2, 22, 26, (hw - 36 - cols * 22) / Math.max(1, cols - 1), rng, 0.55);
    }
    ctx.fillStyle = near;
    ctx.fillRect(0, baseY + 44, POSTER_WIDTH, 120);
  } else if (id === 'school') {
    ctx.fillStyle = far;
    ctx.fillRect(150, baseY - 110, 780, 200);
    ctx.fillStyle = mid;
    ctx.fillRect(330, baseY - 190, 420, 280);
    ctx.fillStyle = near;
    ctx.beginPath();
    ctx.moveTo(314, baseY - 190);
    ctx.lineTo(540, baseY - 250);
    ctx.lineTo(766, baseY - 190);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(498, baseY - 400, 84, 190);
    ctx.beginPath();
    ctx.moveTo(482, baseY - 400);
    ctx.lineTo(540, baseY - 460);
    ctx.lineTo(598, baseY - 400);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(540, baseY - 330, 26, 0, Math.PI * 2);
    ctx.fillStyle = rgba('#FFE7B0', 0.9);
    ctx.fill();
    ctx.strokeStyle = rgba('#0B1026', 0.8);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(540, baseY - 330);
    ctx.lineTo(540, baseY - 346);
    ctx.moveTo(540, baseY - 330);
    ctx.lineTo(553, baseY - 323);
    ctx.stroke();
    drawWindows(ctx, 190, baseY - 70, 4, 1, 34, 40, 22, rng, 0.75);
    drawWindows(ctx, 806, baseY - 70, 4, 1, 34, 40, 22, rng, 0.75);
    drawWindows(ctx, 366, baseY - 150, 7, 2, 30, 34, 22, rng, 0.55);
    ctx.fillStyle = near;
    ctx.fillRect(0, baseY + 86, POSTER_WIDTH, 80);
  } else if (id === 'road') {
    ctx.fillStyle = far;
    ctx.beginPath();
    ctx.moveTo(0, 1010);
    ctx.lineTo(0, baseY - 30);
    ctx.quadraticCurveTo(260, baseY - 150, 540, baseY - 50);
    ctx.quadraticCurveTo(820, baseY - 150, 1080, baseY - 40);
    ctx.lineTo(1080, 1010);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.moveTo(0, 1010);
    ctx.lineTo(0, baseY + 46);
    ctx.quadraticCurveTo(300, baseY - 20, 540, baseY + 16);
    ctx.quadraticCurveTo(800, baseY - 20, 1080, baseY + 52);
    ctx.lineTo(1080, 1010);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(526, baseY + 6);
    ctx.bezierCurveTo(470, baseY + 70, 640, baseY + 110, 470, 1010);
    ctx.lineTo(880, 1010);
    ctx.bezierCurveTo(690, baseY + 120, 590, baseY + 62, 552, baseY + 6);
    ctx.closePath();
    ctx.fillStyle = rgba(mixHex(palette[3], '#FFFFFF', 0.25), 0.4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(539, baseY + 10);
    ctx.bezierCurveTo(500, baseY + 74, 676, baseY + 130, 600, 1000);
    ctx.strokeStyle = rgba('#FFE7B0', 0.6);
    ctx.lineWidth = 7;
    ctx.setLineDash([30, 30]);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (id === 'work' || id === 'city') {
    const count = id === 'work' ? 10 : 11;
    let x = -20;
    for (let i = 0; i < count; i += 1) {
      const w = 74 + rng() * 70;
      const h = id === 'work' ? 150 + rng() * 220 : 110 + rng() * 240;
      const top = baseY + 70 - h;
      ctx.fillStyle = i % 2 ? mid : far;
      ctx.fillRect(x, top, w, h + 100);
      if (id === 'work') {
        ctx.fillStyle = near;
        ctx.fillRect(x + w * 0.2, top - 16, w * 0.6, 16);
        drawWindows(ctx, x + 12, top + 22, Math.floor((w - 24) / 26), Math.floor((h - 30) / 34), 12, 16, 14, rng, 0.35);
      } else {
        drawWindows(ctx, x + 12, top + 22, Math.floor((w - 24) / 30), Math.floor((h - 30) / 38), 14, 18, 16, rng, 0.4);
        if (i === 4 || i === 7) {
          ctx.fillStyle = near;
          ctx.beginPath();
          ctx.arc(x + w / 2, top, w * 0.34, Math.PI, 0);
          ctx.fill();
          ctx.fillRect(x + w / 2 - 3, top - w * 0.62, 6, w * 0.28);
        }
      }
      x += w + 8 + rng() * 18;
    }
    ctx.fillStyle = near;
    ctx.fillRect(0, baseY + 64, POSTER_WIDTH, 110);
  } else if (id === 'temple') {
    ctx.fillStyle = far;
    ctx.fillRect(0, baseY + 46, POSTER_WIDTH, 120);
    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.moveTo(400, baseY + 50);
    ctx.quadraticCurveTo(470, baseY - 70, 540, baseY - 250);
    ctx.quadraticCurveTo(610, baseY - 70, 680, baseY + 50);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(540, baseY - 250, 26, 0, Math.PI * 2);
    ctx.fillStyle = rgba('#FFE7B0', 0.9);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(540, baseY - 276);
    ctx.lineTo(540, baseY - 320);
    ctx.lineTo(590, baseY - 306);
    ctx.lineTo(540, baseY - 296);
    ctx.fillStyle = rgba('#F2B866', 0.85);
    ctx.fill();
    ctx.fillStyle = near;
    for (const sx of [180, 790]) {
      ctx.beginPath();
      ctx.moveTo(sx - 86, baseY + 50);
      ctx.quadraticCurveTo(sx - 60, baseY - 30, sx, baseY - 110);
      ctx.quadraticCurveTo(sx + 60, baseY - 30, sx + 86, baseY + 50);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(sx - 4, baseY - 160, 8, 56);
      ctx.beginPath();
      ctx.arc(sx, baseY - 164, 10, 0, Math.PI * 2);
      ctx.fillStyle = rgba(accent, 0.85);
      ctx.fill();
    }
    for (let i = 0; i < 5; i += 1) {
      const lx = 300 + i * 120;
      ctx.fillStyle = rgba('#F6C47B', 0.75);
      ctx.beginPath();
      ctx.ellipse(lx, baseY + 66, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      const g = ctx.createRadialGradient(lx, baseY + 60, 2, lx, baseY + 60, 46);
      g.addColorStop(0, rgba('#F6C47B', 0.4));
      g.addColorStop(1, rgba('#F6C47B', 0));
      ctx.fillStyle = g;
      ctx.fillRect(lx - 46, baseY + 14, 92, 92);
    }
  } else if (id === 'hospital') {
    ctx.fillStyle = far;
    ctx.fillRect(120, baseY - 40, 840, 180);
    ctx.fillStyle = mid;
    ctx.fillRect(330, baseY - 150, 420, 290);
    ctx.fillStyle = near;
    ctx.fillRect(500, baseY - 216, 80, 70);
    ctx.beginPath();
    ctx.arc(540, baseY - 230, 34, 0, Math.PI * 2);
    ctx.fillStyle = rgba('#5ED3C8', 0.85);
    ctx.fill();
    ctx.fillStyle = '#06121F';
    ctx.fillRect(533, baseY - 250, 14, 40);
    ctx.fillRect(520, baseY - 237, 40, 14);
    drawWindows(ctx, 150, baseY - 14, 5, 1, 34, 42, 24, rng, 0.6);
    drawWindows(ctx, 756, baseY - 14, 5, 1, 34, 42, 24, rng, 0.6);
    drawWindows(ctx, 366, baseY - 118, 6, 2, 34, 40, 30, rng, 0.5);
    ctx.fillStyle = near;
    ctx.fillRect(0, baseY + 140, POSTER_WIDTH, 40);
  } else if (id === 'garden') {
    ctx.fillStyle = far;
    ctx.beginPath();
    ctx.moveTo(0, 1010);
    ctx.lineTo(0, baseY + 20);
    ctx.quadraticCurveTo(270, baseY - 60, 540, baseY + 10);
    ctx.quadraticCurveTo(810, baseY - 60, 1080, baseY + 20);
    ctx.lineTo(1080, 1010);
    ctx.closePath();
    ctx.fill();
    const trees = [[150, 170], [900, 210], [420, 110], [700, 100]];
    for (const [tx, th] of trees) {
      ctx.fillStyle = near;
      ctx.beginPath();
      ctx.arc(tx, baseY + 4 - th * 0.72, th * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(tx - 8, baseY + 4 - th * 0.42, 16, th * 0.5);
    }
    ctx.fillStyle = mid;
    for (let i = 0; i < 9; i += 1) {
      const bx = 40 + i * 125 + (rng() - 0.5) * 40;
      const br = 50 + rng() * 42;
      ctx.beginPath();
      ctx.arc(bx, baseY + 96, br, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = rgba(rng() > 0.5 ? '#F6C47B' : '#5ED3C8', 0.8);
      for (let k = 0; k < 3; k += 1) {
        ctx.beginPath();
        ctx.arc(bx - br * 0.4 + k * br * 0.4, baseY + 80 - rng() * 30, 4 + rng() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = mid;
    }
  } else {
    ctx.fillStyle = far;
    ctx.beginPath();
    ctx.moveTo(0, 1010);
    ctx.lineTo(0, baseY - 20);
    ctx.quadraticCurveTo(240, baseY - 140, 520, baseY - 30);
    ctx.quadraticCurveTo(800, baseY - 130, 1080, baseY - 10);
    ctx.lineTo(1080, 1010);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.moveTo(0, 1010);
    ctx.lineTo(0, baseY + 50);
    ctx.quadraticCurveTo(300, baseY - 20, 560, baseY + 40);
    ctx.quadraticCurveTo(840, baseY - 10, 1080, baseY + 60);
    ctx.lineTo(1080, 1010);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba(palette[2], 0.35);
    ctx.fillRect(0, baseY + 30, POSTER_WIDTH, 40);
  }
  ctx.restore();
}

function drawMotifs(ctx, analysis, palette, rng, accent) {
  const themes = Array.isArray(analysis.themes) ? analysis.themes.slice(0, 2) : [];
  const colors = { accent, teal: '#5ED3C8', gold: '#F6C47B', ivory: '#FFF6E0' };
  const slots = [
    { x: 168 + rng() * 70, y: 200 + rng() * 150, scale: 1.02 },
    { x: 210 + rng() * 80, y: 560 + rng() * 80, scale: 0.96 }
  ];
  themes.forEach((theme, i) => {
    const slot = slots[i % slots.length];
    drawMotif(ctx, theme.id, slot.x, slot.y, slot.scale, colors, rng);
  });
}

function drawTextBlock(ctx, { analysis, story, date }, palette, accent) {
  const left = 96;
  const maxWidth = POSTER_WIDTH - left * 2;
  const title = (story && typeof story.title === 'string' && story.title.trim()) ? story.title.trim() : 'An Untitled Dream';

  // Eyebrow: setting · mood
  const settingLabel = (analysis && analysis.setting && analysis.setting.label) ? analysis.setting.label : 'A dream';
  const moodLabel = (analysis && typeof analysis.moodLabel === 'string') ? analysis.moodLabel : 'Mixed';
  ctx.save();
  ctx.font = `600 25px ${SANS}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillStyle = accent;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`${settingLabel}  ·  ${moodLabel}`.toUpperCase(), left, 872);
  ctx.restore();

  // Title (auto-fit, max 2 lines)
  const fitted = fitTitle(ctx, title, maxWidth, 2);
  ctx.save();
  ctx.font = `700 ${fitted.size}px ${SERIF}`;
  ctx.fillStyle = '#FBF7EE';
  ctx.shadowColor = 'rgba(3,5,16,0.65)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 4;
  let baseline = 888 + fitted.size;
  fitted.lines.forEach((line, i) => {
    ctx.fillText(line, left, baseline);
    if (i < fitted.lines.length - 1) baseline += fitted.lineHeight;
  });
  ctx.restore();

  // Gold rule + excerpt (exactly two lines max)
  const excerptTop = baseline + 58;
  ctx.save();
  const excerpt = buildExcerpt(story, 170);
  ctx.font = `400 34px ${SANS}`;
  ctx.fillStyle = 'rgba(240,238,255,0.93)';
  ctx.textBaseline = 'alphabetic';
  const excerptLines = wrapLines(ctx, excerpt, maxWidth, 2);
  excerptLines.forEach((line, i) => {
    ctx.fillText(line, left, excerptTop + i * 48);
  });
  ctx.restore();

  // Footer: divider, star mark + wordmark, date
  ctx.save();
  ctx.strokeStyle = rgba('#F2B866', 0.38);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, 1238);
  ctx.lineTo(POSTER_WIDTH - left, 1238);
  ctx.stroke();

  star4(ctx, left + 14, 1290, 17, '#F2B866', 0.98);
  star4(ctx, left + 34, 1274, 6, '#5ED3C8', 0.9);
  ctx.font = `700 42px ${SERIF}`;
  ctx.fillStyle = '#FFF6E0';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Sapna Studio', left + 52, 1304);

  const time = Date.parse(date);
  const dateText = Number.isFinite(time)
    ? new Date(time).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).toUpperCase()
    : '';
  if (dateText) {
    ctx.font = `600 24px ${SANS}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
    ctx.fillStyle = 'rgba(233,231,250,0.78)';
    ctx.textAlign = 'right';
    ctx.fillText(dateText, POSTER_WIDTH - left, 1298);
  }
  ctx.restore();
}

/**
 * Render the 1080x1350 poster into a canvas element.
 * @param {HTMLCanvasElement} canvas
 * @param {{analysis: object, story: object, date?: string}} entry
 */
export function renderPoster(canvas, entry = {}) {
  const analysis = entry.analysis && typeof entry.analysis === 'object' ? entry.analysis : {};
  const story = entry.story && typeof entry.story === 'object' ? entry.story : {};
  const date = entry.date || '';
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  const mood = clampMood(Number(analysis.mood));
  const palette = moodSkyPalette(mood);
  const accent = accentFor(mood);
  const seedSource = [
    story.title || '',
    Array.isArray(story.acts) ? story.acts.map((a) => (a && a.text) || '').join('|') : '',
    (analysis.setting && analysis.setting.id) || 'unknown',
    String(mood)
  ].join('#');
  const rng = mulberry32(hashString(seedSource));
  const kind = celestialKind(mood);

  drawSky(ctx, palette);
  drawNebula(ctx, rng, palette);
  drawStars(ctx, rng, kind === 'sun' ? 70 : 135, 760);
  drawCelestial(ctx, kind, palette, rng);
  drawMotifs(ctx, analysis, palette, rng, accent);
  drawHorizon(ctx, analysis.setting && analysis.setting.id, palette, rng, accent);
  // Soft scrim gradient rising from the horizon to keep the horizon grounded.
  const mist = ctx.createLinearGradient(0, 700, 0, 940);
  mist.addColorStop(0, 'rgba(4,7,20,0)');
  mist.addColorStop(1, 'rgba(4,7,20,0.55)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 700, POSTER_WIDTH, 260);
  drawTextBlock(ctx, { analysis, story, date }, palette, accent);
  return canvas;
}

export function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not create the PNG.'));
      }, 'image/png');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const binary = atob(dataUrl.split(',')[1]);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      resolve(new Blob([bytes], { type: 'image/png' }));
    } catch (error) {
      reject(error);
    }
  });
}

/** Download the poster as a PNG (browser only). */
export async function downloadPoster(canvas, filename) {
  const blob = await canvasToBlob(canvas);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || 'sapna-studio-poster.png';
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return blob;
}

/** Share the poster as a PNG file where the Web Share API supports files. */
export async function sharePoster(canvas, { title = 'Sapna Studio dream', text = 'A dream from Sapna Studio', filename = 'sapna-studio-poster.png' } = {}) {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
    return 'unsupported';
  }
  const blob = await canvasToBlob(canvas);
  const file = new File([blob], filename, { type: 'image/png' });
  if (!navigator.canShare({ files: [file] })) return 'unsupported';
  try {
    await navigator.share({ files: [file], title, text });
    return 'shared';
  } catch (error) {
    if (error && error.name === 'AbortError') return 'cancelled';
    throw error;
  }
}
