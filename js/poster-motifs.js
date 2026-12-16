// Sapna Studio — theme-based line-art motifs for the 1080x1350 poster.

function glow(ctx, color, blur) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}

function noGlow(ctx) {
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
}

function stroke(ctx, color, width, alpha = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function fill(ctx, color, alpha = 1) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.fill();
}

function star4(ctx, x, y, r, color, alpha = 1) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.closePath();
  fill(ctx, color, alpha);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const MOTIFS = {
  water(ctx, c, rng) {
    glow(ctx, c.accent, 18);
    for (let row = 0; row < 3; row += 1) {
      const width = 150 - row * 26;
      const y = row * 32 - 34 + (rng() - 0.5) * 10;
      ctx.beginPath();
      ctx.moveTo(-width, y);
      for (let i = 0; i < 3; i += 1) {
        const x0 = -width + (i * (2 * width)) / 3;
        ctx.quadraticCurveTo(x0 + width / 3, y - 20, x0 + (2 * width) / 3, y);
      }
      stroke(ctx, c.accent, 6, 0.9);
    }
    noGlow(ctx);
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc((rng() - 0.5) * 190, -78 + rng() * 44, 4 + rng() * 4, 0, Math.PI * 2);
      fill(ctx, c.teal, 0.8);
    }
  },

  flying(ctx, c) {
    glow(ctx, c.accent, 16);
    const birds = [[-60, 10, 26], [10, -34, 20], [58, 22, 15]];
    for (const [bx, by, s] of birds) {
      ctx.beginPath();
      ctx.moveTo(bx - s, by);
      ctx.quadraticCurveTo(bx - s / 2, by - s * 0.9, bx, by);
      ctx.quadraticCurveTo(bx + s / 2, by - s * 0.9, bx + s, by);
      stroke(ctx, c.accent, 6, 0.92);
    }
    noGlow(ctx);
    ctx.beginPath();
    ctx.moveTo(40, 70);
    ctx.quadraticCurveTo(-20, 90, -80, 40);
    stroke(ctx, c.teal, 4, 0.55);
    ctx.setLineDash([4, 14]);
    ctx.beginPath();
    ctx.moveTo(70, 64);
    ctx.lineTo(130, 52);
    ctx.lineTo(96, 86);
    ctx.lineTo(88, 64);
    stroke(ctx, c.ivory, 4, 0.7);
    ctx.setLineDash([]);
  },

  falling(ctx, c, rng) {
    glow(ctx, c.accent, 14);
    for (let i = 0; i < 5; i += 1) {
      const x = -110 + i * 56 + (rng() - 0.5) * 20;
      const y = -60 + i * 18;
      const len = 46 + rng() * 50;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len * 0.35, y + len);
      stroke(ctx, i % 2 ? c.teal : c.accent, 5, 0.75);
    }
    noGlow(ctx);
    ctx.save();
    ctx.translate(-60, 44);
    ctx.rotate(-0.7);
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.quadraticCurveTo(0, -24, 30, 0);
    ctx.quadraticCurveTo(0, 24, -30, 0);
    stroke(ctx, c.accent, 5, 0.95);
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.lineTo(42, 0);
    stroke(ctx, c.accent, 4, 0.8);
    ctx.restore();
  },

  school(ctx, c) {
    glow(ctx, c.accent, 14);
    ctx.beginPath();
    ctx.moveTo(-120, -20);
    ctx.quadraticCurveTo(-60, -70, 0, -24);
    ctx.quadraticCurveTo(60, -70, 120, -20);
    ctx.lineTo(120, 46);
    ctx.quadraticCurveTo(60, 22, 0, 56);
    ctx.quadraticCurveTo(-60, 22, -120, 46);
    ctx.closePath();
    stroke(ctx, c.accent, 6, 0.92);
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 56);
    stroke(ctx, c.accent, 5, 0.85);
    noGlow(ctx);
    for (let side = -1; side <= 1; side += 2) {
      for (let row = 0; row < 3; row += 1) {
        ctx.beginPath();
        ctx.moveTo(side * 62, -8 + row * 18);
        ctx.lineTo(side * 20, 2 + row * 18);
        stroke(ctx, c.ivory, 4, 0.55);
      }
    }
    star4(ctx, 0, -104, 18, c.gold, 0.95);
  },

  exam(ctx, c) {
    ctx.save();
    ctx.translate(0, 0);
    ctx.rotate(-0.12);
    glow(ctx, c.accent, 14);
    ctx.beginPath();
    roundRect(ctx, -62, -82, 124, 158, 10);
    stroke(ctx, c.accent, 6, 0.92);
    noGlow(ctx);
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-36, -44 + i * 26);
      ctx.lineTo(34 - (i % 2) * 22, -44 + i * 26);
      stroke(ctx, c.ivory, 4, 0.55);
    }
    ctx.beginPath();
    ctx.moveTo(-30, 58);
    ctx.lineTo(-10, 76);
    ctx.lineTo(34, 34);
    stroke(ctx, c.teal, 7, 0.95);
    ctx.restore();
  },

  home(ctx, c) {
    glow(ctx, c.accent, 16);
    ctx.beginPath();
    ctx.moveTo(-92, -4);
    ctx.lineTo(0, -84);
    ctx.lineTo(92, -4);
    stroke(ctx, c.accent, 6, 0.92);
    ctx.beginPath();
    ctx.rect(-70, -4, 140, 104);
    stroke(ctx, c.accent, 6, 0.92);
    noGlow(ctx);
    ctx.beginPath();
    ctx.rect(-16, 40, 32, 60);
    stroke(ctx, c.accent, 5, 0.85);
    ctx.beginPath();
    ctx.rect(-52, 16, 26, 26);
    ctx.fillStyle = c.gold;
    ctx.globalAlpha = 0.9;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(40, -84);
    ctx.lineTo(40, -114);
    ctx.lineTo(58, -114);
    ctx.lineTo(58, -66);
    stroke(ctx, c.accent, 5, 0.9);
    star4(ctx, -104, -72, 14, c.gold, 0.9);
  },

  forest(ctx, c) {
    glow(ctx, c.accent, 14);
    const trees = [[-84, 40, 86], [0, 46, 116], [84, 40, 78]];
    for (const [tx, base, h] of trees) {
      ctx.beginPath();
      ctx.moveTo(tx, base - h);
      ctx.lineTo(tx + h * 0.42, base - h * 0.42);
      ctx.lineTo(tx + h * 0.22, base - h * 0.42);
      ctx.lineTo(tx + h * 0.56, base);
      ctx.lineTo(tx - h * 0.56, base);
      ctx.lineTo(tx - h * 0.22, base - h * 0.42);
      ctx.lineTo(tx - h * 0.42, base - h * 0.42);
      ctx.closePath();
      stroke(ctx, c.accent, 6, 0.9);
      ctx.beginPath();
      ctx.moveTo(tx, base);
      ctx.lineTo(tx, base + 22);
      stroke(ctx, c.accent, 6, 0.85);
    }
    noGlow(ctx);
    star4(ctx, 58, -84, 14, c.gold, 0.9);
  },

  road(ctx, c) {
    glow(ctx, c.accent, 14);
    ctx.beginPath();
    ctx.moveTo(-34, -96);
    ctx.bezierCurveTo(-130, -20, 140, 10, 30, 96);
    stroke(ctx, c.accent, 6, 0.9);
    ctx.beginPath();
    ctx.moveTo(34, -96);
    ctx.bezierCurveTo(-74, -18, 196, 14, 98, 96);
    stroke(ctx, c.teal, 6, 0.85);
    noGlow(ctx);
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.bezierCurveTo(-102, -19, 168, 12, 64, 96);
    ctx.setLineDash([16, 18]);
    stroke(ctx, c.ivory, 5, 0.8);
    ctx.setLineDash([]);
    star4(ctx, -116, -70, 14, c.gold, 0.85);
  },

  animals(ctx, c) {
    glow(ctx, c.accent, 12);
    ctx.beginPath();
    ctx.ellipse(0, 22, 44, 36, -0.15, 0, Math.PI * 2);
    stroke(ctx, c.accent, 6, 0.92);
    const toes = [[-52, -18, -0.5], [-18, -46, -0.15], [22, -46, 0.15], [54, -18, 0.5]];
    for (const [tx, ty, rot] of toes) {
      ctx.beginPath();
      ctx.ellipse(tx, ty, 15, 21, rot, 0, Math.PI * 2);
      stroke(ctx, c.accent, 6, 0.92);
    }
    noGlow(ctx);
    ctx.beginPath();
    ctx.moveTo(-130, -58);
    ctx.quadraticCurveTo(-112, -76, -96, -58);
    ctx.quadraticCurveTo(-80, -76, -62, -58);
    stroke(ctx, c.teal, 5, 0.8);
    ctx.beginPath();
    ctx.moveTo(92, 56);
    ctx.quadraticCurveTo(108, 40, 124, 56);
    ctx.quadraticCurveTo(140, 40, 156, 56);
    stroke(ctx, c.teal, 5, 0.8);
  },

  chase(ctx, c) {
    glow(ctx, c.accent, 12);
    for (let i = 0; i < 4; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      ctx.save();
      ctx.translate(-86 + i * 58, -70 + i * 46);
      ctx.rotate(0.6);
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 30 + i * 2, 0, 0, Math.PI * 2);
      stroke(ctx, i % 2 ? c.teal : c.accent, 6, 0.85);
      ctx.restore();
    }
    noGlow(ctx);
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-128 - i * 4, -86 + i * 22);
      ctx.lineTo(-84 - i * 4, -86 + i * 22);
      stroke(ctx, c.ivory, 4, 0.45);
    }
  },

  deathLoss(ctx, c) {
    glow(ctx, c.gold, 20);
    ctx.beginPath();
    roundRect(ctx, -18, -16, 36, 104, 8);
    stroke(ctx, c.accent, 6, 0.9);
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.bezierCurveTo(26, -54, 12, -82, 0, -96);
    ctx.bezierCurveTo(-12, -82, -26, -54, 0, -26);
    fill(ctx, c.gold, 0.95);
    noGlow(ctx);
    ctx.beginPath();
    ctx.moveTo(-14, 88);
    ctx.lineTo(14, 88);
    stroke(ctx, c.accent, 6, 0.9);
    star4(ctx, 58, -58, 13, c.ivory, 0.75);
    star4(ctx, -64, -34, 10, c.teal, 0.75);
  },

  celebration(ctx, c) {
    glow(ctx, c.gold, 18);
    ctx.beginPath();
    ctx.moveTo(-130, -72);
    ctx.quadraticCurveTo(0, -20, 130, -72);
    stroke(ctx, c.accent, 5, 0.85);
    const lanterns = [[-78, -42, 28], [2, -26, 34], [80, -42, 26]];
    for (const [lx, ly, r] of lanterns) {
      ctx.beginPath();
      ctx.moveTo(lx, ly - r - 8);
      ctx.lineTo(lx, ly - r - 28);
      stroke(ctx, c.accent, 4, 0.8);
      ctx.beginPath();
      ctx.ellipse(lx, ly, r, r * 1.15, 0, 0, Math.PI * 2);
      fill(ctx, c.gold, 0.9);
      ctx.beginPath();
      ctx.moveTo(lx, ly + r * 1.15);
      ctx.lineTo(lx, ly + r * 1.15 + 18);
      stroke(ctx, c.accent, 4, 0.85);
    }
    noGlow(ctx);
    for (let i = 0; i < 8; i += 1) {
      star4(ctx, -110 + i * 32, 44 + (i % 3) * 14, 6 + (i % 2) * 3, i % 2 ? c.teal : c.accent, 0.8);
    }
  },

  work(ctx, c) {
    glow(ctx, c.accent, 14);
    ctx.beginPath();
    roundRect(ctx, -118, -52, 96, 124, 8);
    stroke(ctx, c.teal, 5, 0.75);
    ctx.beginPath();
    ctx.moveTo(-96, -24);
    ctx.lineTo(-42, -24);
    ctx.moveTo(-96, 0);
    ctx.lineTo(-42, 0);
    ctx.moveTo(-96, 24);
    ctx.lineTo(-62, 24);
    stroke(ctx, c.teal, 5, 0.75);
    ctx.beginPath();
    ctx.arc(36, 14, 58, 0, Math.PI * 2);
    stroke(ctx, c.accent, 6, 0.92);
    ctx.beginPath();
    ctx.moveTo(36, 14);
    ctx.lineTo(36, -24);
    ctx.moveTo(36, 14);
    ctx.lineTo(64, 28);
    stroke(ctx, c.accent, 6, 0.95);
    noGlow(ctx);
    ctx.beginPath();
    ctx.moveTo(36, -70);
    ctx.lineTo(36, -82);
    ctx.moveTo(-24, 14);
    ctx.lineTo(-10, 14);
    stroke(ctx, c.ivory, 4, 0.6);
  },

  money(ctx, c) {
    glow(ctx, c.gold, 18);
    const coins = [[-46, 26, 42], [10, -12, 46], [60, 32, 36]];
    for (const [cx, cy, r] of coins) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      stroke(ctx, c.accent, 6, 0.92);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.68, 0, Math.PI * 2);
      stroke(ctx, c.accent, 4, 0.65);
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.36);
      ctx.lineTo(cx, cy + r * 0.36);
      stroke(ctx, c.accent, 5, 0.9);
    }
    noGlow(ctx);
    star4(ctx, -98, -48, 15, c.gold, 0.9);
    star4(ctx, 106, -38, 10, c.teal, 0.85);
  },

  health(ctx, c) {
    glow(ctx, c.accent, 16);
    ctx.beginPath();
    ctx.moveTo(0, 72);
    ctx.bezierCurveTo(-132, -12, -64, -104, 0, -38);
    ctx.bezierCurveTo(64, -104, 132, -12, 0, 72);
    ctx.closePath();
    stroke(ctx, c.accent, 6, 0.92);
    noGlow(ctx);
    ctx.beginPath();
    ctx.moveTo(-104, 8);
    ctx.lineTo(-42, 8);
    ctx.lineTo(-24, -26);
    ctx.lineTo(0, 42);
    ctx.lineTo(24, -12);
    ctx.lineTo(40, 8);
    ctx.lineTo(104, 8);
    stroke(ctx, c.teal, 6, 0.95);
  },

  spiritual(ctx, c) {
    glow(ctx, c.gold, 22);
    for (const angle of [-0.7, -0.34, 0, 0.34, 0.7]) {
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 46);
      ctx.quadraticCurveTo(-38, -8, 0, -76);
      ctx.quadraticCurveTo(38, -8, 0, 46);
      stroke(ctx, angle === 0 ? c.gold : c.accent, 6, 0.9);
      ctx.restore();
    }
    noGlow(ctx);
    ctx.beginPath();
    ctx.moveTo(-92, 52);
    ctx.quadraticCurveTo(0, 96, 92, 52);
    stroke(ctx, c.teal, 6, 0.85);
    for (let i = 0; i < 5; i += 1) {
      const rx = -96 + i * 48;
      ctx.beginPath();
      ctx.moveTo(rx, -94 - (i % 2) * 12);
      ctx.lineTo(rx, -114 - (i % 2) * 12);
      stroke(ctx, c.gold, 4, 0.6);
    }
  },

  technology(ctx, c) {
    glow(ctx, c.accent, 16);
    ctx.beginPath();
    roundRect(ctx, -48, -84, 96, 160, 16);
    stroke(ctx, c.accent, 6, 0.92);
    noGlow(ctx);
    ctx.beginPath();
    ctx.moveTo(-14, -70);
    ctx.lineTo(14, -70);
    ctx.moveTo(-18, 58);
    ctx.lineTo(18, 58);
    stroke(ctx, c.ivory, 4, 0.6);
    glow(ctx, c.teal, 16);
    ctx.beginPath();
    ctx.arc(72, -56, 16, -1.2, 0.6);
    stroke(ctx, c.teal, 6, 0.85);
    ctx.beginPath();
    ctx.arc(72, -56, 38, -1.2, 0.6);
    stroke(ctx, c.teal, 6, 0.7);
    noGlow(ctx);
    ctx.beginPath();
    ctx.arc(-84, 64, 10, 0, Math.PI * 2);
    fill(ctx, c.gold, 0.9);
  },

  fire(ctx, c) {
    glow(ctx, c.gold, 24);
    ctx.beginPath();
    ctx.moveTo(0, 80);
    ctx.bezierCurveTo(-78, 76, -70, 8, -30, -34);
    ctx.bezierCurveTo(-24, -6, -10, -12, -6, -88);
    ctx.bezierCurveTo(34, -48, 82, 4, 56, 46);
    ctx.bezierCurveTo(42, 72, 18, 82, 0, 80);
    ctx.closePath();
    stroke(ctx, c.accent, 6, 0.95);
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.bezierCurveTo(-34, 58, -28, 22, 0, -12);
    ctx.bezierCurveTo(30, 22, 34, 56, 0, 62);
    ctx.closePath();
    stroke(ctx, c.gold, 5, 0.95);
    noGlow(ctx);
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-70 + i * 36, -104 - (i % 3) * 12, 5, 0, Math.PI * 2);
      fill(ctx, c.gold, 0.8);
    }
  },

  storm(ctx, c) {
    glow(ctx, c.accent, 14);
    ctx.beginPath();
    ctx.arc(-52, -38, 34, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(-4, -76, 46, Math.PI, Math.PI * 1.85);
    ctx.arc(50, -42, 34, Math.PI * 1.15, Math.PI * 0.5);
    ctx.closePath();
    stroke(ctx, c.accent, 6, 0.9);
    ctx.beginPath();
    ctx.moveTo(-44, 4);
    ctx.lineTo(-20, 4);
    ctx.lineTo(-40, 44);
    ctx.lineTo(-10, 44);
    ctx.lineTo(-34, 98);
    ctx.lineTo(-14, 58);
    ctx.lineTo(-46, 58);
    ctx.closePath();
    stroke(ctx, c.gold, 5, 0.95);
    ctx.beginPath();
    ctx.moveTo(34, 10);
    ctx.lineTo(54, 10);
    ctx.lineTo(36, 46);
    ctx.lineTo(62, 46);
    ctx.lineTo(44, 92);
    ctx.lineTo(60, 56);
    ctx.lineTo(34, 56);
    ctx.closePath();
    stroke(ctx, c.gold, 5, 0.9);
    noGlow(ctx);
    for (let i = 0; i < 4; i += 1) {
      const rx = 78 + i * 14;
      ctx.beginPath();
      ctx.moveTo(rx, 8 + i * 12);
      ctx.lineTo(rx - 6, 26 + i * 12);
      stroke(ctx, c.teal, 4, 0.7);
    }
  }
};

/**
 * Draw a subtle line-art motif for a theme.
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} themeId
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {{accent:string, teal:string, gold:string, ivory:string}} colors
 * @param {() => number} rng deterministic random function
 */
export function drawMotif(ctx, themeId, x, y, scale, colors, rng) {
  const draw = MOTIFS[themeId];
  if (!draw) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = 0.72;
  draw(ctx, colors, typeof rng === 'function' ? rng : () => 0.5);
  ctx.restore();
}

export const MOTIF_THEMES = Object.keys(MOTIFS);
