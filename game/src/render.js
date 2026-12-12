// All drawing for Ember Ledger: the drowned tower, big readable cards, enemy
// intent bubbles, the branching map and every overlay screen. Canvas 1280x720.

import { CARDS, SUIT_COLORS, cardTitle, upgradedFx } from './cards.js';
import { NODE_STYLE, nodeById, reachableNodes } from './map.js';
import { currentIntent } from './combat.js';

export const W = 1280;
export const H = 720;
const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = weight + ' ' + size + 'px ' + FONT;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawIcon(ctx, icon, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.14;
  ctx.lineCap = 'round';
  if (icon === 'flame' || icon === 'spark' || icon === 'burst') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.85, -s * 0.1, s * 0.55, s * 0.55);
    ctx.quadraticCurveTo(s * 0.3, s, 0, s);
    ctx.quadraticCurveTo(-s * 0.75, s * 0.85, -s * 0.6, s * 0.1);
    ctx.quadraticCurveTo(-s * 0.45, -s * 0.45, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.45, s * 0.28, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'shield') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.8, -s * 0.65);
    ctx.quadraticCurveTo(s * 0.8, s * 0.45, 0, s);
    ctx.quadraticCurveTo(-s * 0.8, s * 0.45, -s * 0.8, -s * 0.65);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'bell') {
    ctx.beginPath();
    ctx.arc(0, -s * 0.1, s * 0.72, Math.PI, 0);
    ctx.lineTo(s * 0.9, s * 0.65);
    ctx.lineTo(-s * 0.9, s * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath(); ctx.arc(0, s * 0.85, s * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-s * 0.14, -s * 1.05, s * 0.28, s * 0.3);
  } else if (icon === 'wave') {
    for (let row = -1; row <= 1; row++) {
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const px = -s + (2 * s * i) / 20;
        const py = row * s * 0.55 + Math.sin(i * 0.9) * s * 0.22;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (icon === 'coin') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    text(ctx, 'G', 0, s * 0.05, s * 1.05, 'rgba(0,0,0,0.45)');
  } else if (icon === 'heart') {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.9);
    ctx.bezierCurveTo(-s * 1.3, -s * 0.1, -s * 0.55, -s, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.55, -s, s * 1.3, -s * 0.1, 0, s * 0.9);
    ctx.fill();
  } else if (icon === 'swords') {
    ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.8); ctx.lineTo(s * 0.65, -s * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.8, s * 0.8); ctx.lineTo(-s * 0.65, -s * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.8, s * 0.85, s * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.8, s * 0.85, s * 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'skull') {
    ctx.beginPath(); ctx.arc(0, -s * 0.15, s * 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-s * 0.45, s * 0.4, s * 0.9, s * 0.55);
    ctx.fillStyle = '#14101f';
    ctx.beginPath(); ctx.arc(-s * 0.32, -s * 0.15, s * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.32, -s * 0.15, s * 0.22, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'moon') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(s * 0.45, -s * 0.3, s * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  } else if (icon === 'gem' || icon === 'key' || icon === 'paper' || icon === 'veil') {
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, -s * 0.2); ctx.lineTo(0, s); ctx.lineTo(-s * 0.8, -s * 0.2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, -s * 0.2); ctx.lineTo(-s * 0.8, -s * 0.2);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawBackground(ctx, t, particles) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#171233');
  grad.addColorStop(0.55, '#241a4a');
  grad.addColorStop(1, '#0d0a1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Great round bell-window with a pale moon behind it.
  const moon = ctx.createRadialGradient(640, 235, 30, 640, 235, 300);
  moon.addColorStop(0, 'rgba(255,226,160,0.95)');
  moon.addColorStop(0.45, 'rgba(255,176,58,0.35)');
  moon.addColorStop(1, 'rgba(255,176,58,0)');
  ctx.fillStyle = moon;
  ctx.beginPath(); ctx.arc(640, 235, 300, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7e3b0';
  ctx.beginPath(); ctx.arc(640, 235, 118, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,14,44,0.9)';
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.arc(640, 235, 124, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 7;
  for (const a of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
    ctx.beginPath();
    ctx.moveTo(640 - Math.cos(a) * 118, 235 - Math.sin(a) * 118);
    ctx.lineTo(640 + Math.cos(a) * 118, 235 + Math.sin(a) * 118);
    ctx.stroke();
  }
  // Tower arches and flooded floor.
  ctx.fillStyle = 'rgba(10,7,26,0.85)';
  for (const x of [40, 190, 1010, 1160]) {
    ctx.fillRect(x, 90, 70, 470);
    ctx.beginPath(); ctx.arc(x + 35, 90, 35, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = '#120d2a';
  ctx.fillRect(0, 520, W, 200);
  ctx.strokeStyle = 'rgba(53,196,181,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const y = 545 + i * 34 + Math.sin(x * 0.02 + t * 1.4 + i) * 4;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (const p of particles) {
    ctx.fillStyle = 'rgba(255,' + (140 + Math.floor(p.glow * 80)) + ',60,' + p.alpha + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawHud(ctx, run) {
  ctx.fillStyle = 'rgba(10,7,26,0.88)';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = '#ffb03a';
  ctx.fillRect(0, 58, W, 3);
  text(ctx, 'EMBER LEDGER', 24, 30, 25, '#ffb03a', 'left');
  drawIcon(ctx, 'heart', 268, 29, 13, '#ff5c7a');
  text(ctx, run.hp + ' / ' + run.maxHp, 292, 30, 25, '#ffffff', 'left');
  drawIcon(ctx, 'coin', 440, 29, 13, '#f2c14e');
  text(ctx, String(run.gold), 464, 30, 25, '#ffe28a', 'left');
  text(ctx, 'ROOM ' + Math.min(9, run.floor + 1) + ' / 9', 610, 30, 25, '#ffffff');
  text(ctx, 'DECK ' + run.deck.length, 800, 30, 25, '#b8c4d8', 'left');
  text(ctx, 'SEED ' + run.seed, 1256, 30, 19, '#8d97b5', 'right');
  let rx = 950;
  for (const id of run.relics) {
    drawIcon(ctx, id === 'emberLens' ? 'flame' : id === 'saltHeart' ? 'heart' : id === 'tideCharm' ? 'wave' : id === 'widePockets' ? 'coin' : 'gem', rx, 29, 12, '#c9a2ff');
    rx += 34;
  }
}

function hpBar(ctx, x, y, w, hp, maxHp, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  roundRect(ctx, x, y, w, 26, 13); ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  ctx.fillStyle = color;
  if (frac > 0) { roundRect(ctx, x + 3, y + 3, (w - 6) * frac, 20, 10); ctx.fill(); }
  text(ctx, hp + ' / ' + maxHp, x + w / 2, y + 14, 19, '#ffffff');
}

export function drawPlayer(ctx, x, y, scale, hurtFlash) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 118, 78, 17, 0, 0, Math.PI * 2); ctx.fill();
  const robe = ctx.createLinearGradient(0, -90, 0, 120);
  robe.addColorStop(0, hurtFlash > 0 ? '#ff8a7a' : '#2e7f86');
  robe.addColorStop(1, '#123a4d');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(58, -70, 52, 10);
  ctx.quadraticCurveTo(70, 80, 82, 116);
  ctx.lineTo(-82, 116);
  ctx.quadraticCurveTo(-66, 70, -52, 4);
  ctx.quadraticCurveTo(-56, -72, 0, -96);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-52, 22, 104, 12);
  // Hood and face in shadow, two ember eyes.
  ctx.fillStyle = '#1b5a63';
  ctx.beginPath(); ctx.arc(0, -74, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0b1026';
  ctx.beginPath(); ctx.ellipse(0, -70, 27, 31, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb03a';
  ctx.beginPath(); ctx.arc(-10, -74, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, -74, 4.5, 0, Math.PI * 2); ctx.fill();
  // Lantern arm: the keeper carries the last dry flame.
  ctx.strokeStyle = '#1b5a63';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(44, -18); ctx.quadraticCurveTo(92, 6, 96, 44); ctx.stroke();
  const glow = ctx.createRadialGradient(96, 74, 4, 96, 74, 72);
  glow.addColorStop(0, 'rgba(255,205,90,0.95)');
  glow.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(96, 74, 72, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2135';
  roundRect(ctx, 76, 44, 40, 58, 8); ctx.fill();
  drawIcon(ctx, 'flame', 96, 74, 17, '#ffb03a');
  // Ledger book in the other hand.
  ctx.fillStyle = '#7a2c10';
  roundRect(ctx, -104, 26, 52, 66, 6); ctx.fill();
  ctx.fillStyle = '#fff1e2';
  roundRect(ctx, -98, 32, 40, 54, 4); ctx.fill();
  drawIcon(ctx, 'coin', -78, 59, 13, '#c98a1b');
  ctx.restore();
}

export function drawEnemyArt(ctx, art, x, y, scale, tint, hurtFlash, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2) * 5);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 128, 105, 19, 0, 0, Math.PI * 2); ctx.fill();
  const body = hurtFlash > 0 ? '#ffffff' : tint;
  ctx.fillStyle = body;
  ctx.strokeStyle = body;
  ctx.lineCap = 'round';
  if (art === 'moth') {
    for (const side of [-1, 1]) {
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.ellipse(side * 82, -38, 78, 44, side * -0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(side * 66, 34, 58, 34, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#241a4a';
      ctx.beginPath(); ctx.arc(side * 92, -52, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = body;
    }
    ctx.beginPath(); ctx.ellipse(0, 8, 38, 82, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-14, -66); ctx.quadraticCurveTo(-52, -118, -78, -112); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -66); ctx.quadraticCurveTo(52, -118, 78, -112); ctx.stroke();
  } else if (art === 'eel') {
    ctx.lineWidth = 52;
    ctx.beginPath();
    ctx.moveTo(-110, 96);
    ctx.bezierCurveTo(-40, 20, 30, 118, 62, 26);
    ctx.bezierCurveTo(82, -34, 40, -72, 4, -96);
    ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-2, -104, 46, 34, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-34 + i * 15, -84);
      ctx.lineTo(-27 + i * 15, -62);
      ctx.lineTo(-20 + i * 15, -84);
      ctx.fill();
    }
  } else if (art === 'boss') {
    // A colossal cracked bell with arms, one great eye in its mouth.
    const bell = ctx.createLinearGradient(0, -150, 0, 110);
    bell.addColorStop(0, hurtFlash > 0 ? '#ffffff' : '#ffd27a');
    bell.addColorStop(1, hurtFlash > 0 ? '#ffd9c9' : '#9c5a12');
    ctx.fillStyle = bell;
    ctx.beginPath();
    ctx.arc(0, -58, 92, Math.PI, 0);
    ctx.quadraticCurveTo(104, 30, 122, 84);
    ctx.lineTo(-122, 84);
    ctx.quadraticCurveTo(-104, 30, -92, -58);
    ctx.fill();
    ctx.fillStyle = '#6e3d08';
    ctx.fillRect(-126, 78, 252, 22);
    ctx.strokeStyle = 'rgba(70,38,4,0.8)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-30, -138); ctx.lineTo(-12, -80); ctx.lineTo(-34, -28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(52, -126); ctx.lineTo(38, -70); ctx.stroke();
    ctx.fillStyle = '#2b1503';
    ctx.beginPath(); ctx.ellipse(0, 34, 56, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb03a';
    ctx.beginPath(); ctx.arc(0, 34, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#140b02';
    ctx.beginPath(); ctx.arc(0, 34, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9c5a12';
    ctx.lineWidth = 30;
    ctx.beginPath(); ctx.moveTo(-104, -6); ctx.quadraticCurveTo(-168, 42, -150, 104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(104, -6); ctx.quadraticCurveTo(168, 42, 150, 104); ctx.stroke();
    ctx.fillStyle = '#2b1503';
    ctx.beginPath(); ctx.arc(0, 122, 26, 0, Math.PI * 2); ctx.fill();
  } else {
    // Humanoid family: golem, knight, witch, saint, seraph share a silhouette
    // with different crowns, wings and weapons.
    if (art === 'seraph' || art === 'saint') {
      ctx.globalAlpha = 0.8;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.ellipse(side * (86 + i * 16), -46 + i * 42, 72, 24, side * (0.5 - i * 0.32), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    const robe = ctx.createLinearGradient(0, -100, 0, 130);
    robe.addColorStop(0, body);
    robe.addColorStop(1, '#241a4a');
    ctx.fillStyle = robe;
    ctx.beginPath();
    ctx.moveTo(0, -104);
    ctx.quadraticCurveTo(66, -76, 58, 8);
    ctx.quadraticCurveTo(78, 82, 92, 126);
    ctx.lineTo(-92, 126);
    ctx.quadraticCurveTo(-74, 76, -58, 2);
    ctx.quadraticCurveTo(-64, -80, 0, -104);
    ctx.fill();
    ctx.fillStyle = '#14101f';
    ctx.beginPath(); ctx.ellipse(0, -82, 31, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe28a';
    ctx.beginPath(); ctx.arc(-11, -86, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, -86, 5, 0, Math.PI * 2); ctx.fill();
    if (art === 'witch') {
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-66, -104); ctx.lineTo(66, -104); ctx.lineTo(6, -196); ctx.closePath(); ctx.fill();
      ctx.fillRect(-78, -112, 156, 14);
    } else if (art === 'knight' || art === 'golem') {
      ctx.fillStyle = body;
      ctx.fillRect(-40, -142, 80, 34);
      for (let i = 0; i < 4; i++) ctx.fillRect(-40 + i * 22, -166, 13, 28);
      ctx.fillStyle = '#241a4a';
      roundRect(ctx, 52, -34, 76, 104, 18); ctx.fill();
      ctx.strokeStyle = body; ctx.lineWidth = 6;
      roundRect(ctx, 52, -34, 76, 104, 18); ctx.stroke();
      drawIcon(ctx, 'coin', 90, 18, 24, body);
    } else {
      ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(0, -140, 42, 13, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = body;
    ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(-52, -20); ctx.quadraticCurveTo(-112, 26, -104, 84); ctx.stroke();
    if (art !== 'knight' && art !== 'golem') {
      ctx.beginPath(); ctx.moveTo(52, -20); ctx.quadraticCurveTo(112, 26, 104, 84); ctx.stroke();
    }
  }
  ctx.restore();
}

function statusPills(ctx, items, cx, y) {
  const widths = items.map((s) => 34 + s.label.length * 13);
  let x = cx - widths.reduce((a, b) => a + b + 8, -8) / 2;
  items.forEach((item, i) => {
    ctx.fillStyle = item.color;
    roundRect(ctx, x, y, widths[i], 36, 18); ctx.fill();
    drawIcon(ctx, item.icon, x + 20, y + 18, 10, '#14101f');
    text(ctx, item.label, x + widths[i] / 2 + 12, y + 19, 20, '#14101f');
    x += widths[i] + 8;
  });
}

export function cardRects(count) {
  const w = 172;
  const h = 236;
  const gap = count > 6 ? 8 : 14;
  const total = count * w + (count - 1) * gap;
  const startX = (W - total) / 2;
  return Array.from({ length: count }, (_, i) => ({ x: startX + i * (w + gap), y: 468, w, h }));
}

export function drawCard(ctx, instance, rect, opts = {}) {
  const card = CARDS[instance.id];
  const suit = SUIT_COLORS[card.suit];
  const lift = opts.hover ? -26 : 0;
  const x = rect.x;
  const y = rect.y + lift;
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.55;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = suit.paper;
  roundRect(ctx, x, y, rect.w, rect.h, 16); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.hover ? '#ffffff' : suit.main;
  ctx.lineWidth = opts.hover ? 6 : 4;
  roundRect(ctx, x, y, rect.w, rect.h, 16); ctx.stroke();
  ctx.fillStyle = suit.main;
  roundRect(ctx, x, y, rect.w, 54, 16); ctx.fill();
  ctx.fillRect(x, y + 34, rect.w, 20);
  const titleSize = card.name.length > 13 ? 15 : card.name.length > 10 ? 17 : 20;
  text(ctx, cardTitle(instance), x + 52, y + 28, titleSize, '#14101f', 'left');
  // Cost orb.
  ctx.fillStyle = '#14101f';
  ctx.beginPath(); ctx.arc(x + 26, y + 27, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 26, y + 27, 21, 0, Math.PI * 2); ctx.stroke();
  text(ctx, String(card.cost), x + 26, y + 29, 26, '#ffb03a');
  // Art window.
  const artGrad = ctx.createLinearGradient(0, y + 62, 0, y + 140);
  artGrad.addColorStop(0, suit.dark);
  artGrad.addColorStop(1, '#14101f');
  ctx.fillStyle = artGrad;
  roundRect(ctx, x + 12, y + 62, rect.w - 24, 78, 10); ctx.fill();
  drawIcon(ctx, card.icon, x + rect.w / 2, y + 101, 30, suit.main);
  text(ctx, card.kind.toUpperCase() + ' - ' + card.suit.toUpperCase(), x + rect.w / 2, y + 156, 15, suit.dark);
  const fx = instance.plus ? upgradedFx(card) : card.fx;
  let body = card.text;
  if (instance.plus) {
    body = body
      .replace(/Deal \d+/, 'Deal ' + (fx.damage || ''))
      .replace(/Gain \d+ Block/, 'Gain ' + (fx.block || '') + ' Block')
      .replace(/Apply \d+ Burn/, 'Apply ' + (fx.burn || '') + ' Burn')
      .replace(/Heal \d+/, 'Heal ' + (fx.heal || ''));
  }
  body.split('\n').forEach((line, i) => {
    text(ctx, line, x + rect.w / 2, y + 184 + i * 24, 19, '#241a3a', 'center', '600');
  });
  if (card.exhaust) text(ctx, 'EXHAUST', x + rect.w / 2, y + rect.h - 15, 14, '#a33b5c');
  if (opts.key) {
    ctx.fillStyle = 'rgba(20,16,31,0.85)';
    roundRect(ctx, x + rect.w - 34, y + rect.h - 34, 26, 26, 7); ctx.fill();
    text(ctx, opts.key, x + rect.w - 21, y + rect.h - 20, 17, '#ffffff');
  }
  ctx.restore();
}

export function drawCombat(ctx, view) {
  const { run, combat, hoverCard, t, floaters, enemyFlash, playerFlash } = view;
  const e = combat.enemy;
  const intent = currentIntent(combat);

  drawPlayer(ctx, 300, 318, 1.0, playerFlash);
  text(ctx, 'THE KEEPER', 300, 172, 24, '#9fe8df');
  hpBar(ctx, 190, 430, 220, run.hp, run.maxHp, '#35c4b5');
  const playerPills = [];
  if (combat.block > 0) playerPills.push({ icon: 'shield', label: 'BLOCK ' + combat.block, color: '#8fd0ff' });
  if (combat.strength > 0) playerPills.push({ icon: 'flame', label: 'STR +' + combat.strength, color: '#ffb03a' });
  if (combat.weak > 0) playerPills.push({ icon: 'wave', label: 'WEAK ' + combat.weak, color: '#c9a2ff' });
  if (combat.vulnerable > 0) playerPills.push({ icon: 'burst', label: 'VULN ' + combat.vulnerable, color: '#ff8a5c' });
  statusPills(ctx, playerPills, 300, 390);

  const bossScale = e.def.boss ? 1.05 : 0.92;
  drawEnemyArt(ctx, e.def.art, 930, 322, bossScale, e.def.tint, enemyFlash, t);
  text(ctx, e.def.name, 930, 104, e.def.boss ? 34 : 30, e.def.tint);
  text(ctx, e.def.blurb, 930, 136, 17, '#cdd6ee', 'center', '600');
  hpBar(ctx, 790, 430, 280, e.hp, e.maxHp, '#ff5c7a');
  const enemyPills = [];
  if (e.block > 0) enemyPills.push({ icon: 'shield', label: 'BLOCK ' + e.block, color: '#8fd0ff' });
  if (e.burn > 0) enemyPills.push({ icon: 'flame', label: 'BURN ' + e.burn, color: '#ff7a2f' });
  if (e.weak > 0) enemyPills.push({ icon: 'wave', label: 'WEAK ' + e.weak, color: '#c9a2ff' });
  if (e.vulnerable > 0) enemyPills.push({ icon: 'burst', label: 'VULN ' + e.vulnerable, color: '#ff8a5c' });
  if (e.strength > 0) enemyPills.push({ icon: 'burst', label: 'STR +' + e.strength, color: '#ffb03a' });
  if (e.enraged) enemyPills.push({ icon: 'bell', label: 'ENRAGED', color: '#ff5c7a' });
  statusPills(ctx, enemyPills, 930, 390);

  // Intent bubble: what the enemy will do, readable before it hits.
  const intentIcon = intent.kind === 'block' ? 'shield' : intent.kind === 'buff' ? 'burst' : intent.kind === 'debuff' ? 'wave' : 'swords';
  ctx.fillStyle = '#fff7dd';
  roundRect(ctx, 812, 152, 236, 58, 29); ctx.fill();
  ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 4;
  roundRect(ctx, 812, 152, 236, 58, 29); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(912, 210); ctx.lineTo(948, 210); ctx.lineTo(930, 236); ctx.closePath();
  ctx.fillStyle = '#fff7dd'; ctx.fill();
  drawIcon(ctx, intentIcon, 852, 181, 19, '#a33b12');
  text(ctx, intent.label, 952, 183, 31, '#7a2c10');

  // Turn + run counters, centre stage.
  ctx.fillStyle = 'rgba(10,7,26,0.75)';
  roundRect(ctx, 520, 196, 240, 104, 16); ctx.fill();
  text(ctx, 'TURN ' + combat.turn, 640, 226, 30, '#ffffff');
  text(ctx, 'DMG DEALT ' + run.stats.damageDealt, 640, 262, 21, '#ffb03a');
  text(ctx, 'CARDS PLAYED ' + run.stats.cardsPlayed, 640, 288, 21, '#9fe8df');

  // Energy orbs stacked at the left edge, draw and discard piles in corners.
  text(ctx, 'ENERGY', 62, 150, 20, '#ffb03a');
  for (let i = 0; i < Math.max(3, combat.energy); i++) {
    const y = 196 + i * 58;
    ctx.fillStyle = i < combat.energy ? '#ffb03a' : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(62, y, 25, 0, Math.PI * 2); ctx.fill();
    drawIcon(ctx, 'flame', 62, y, 13, i < combat.energy ? '#7a2c10' : 'rgba(255,255,255,0.4)');
  }
  text(ctx, combat.energy + ' / 3', 62, 196 + Math.max(3, combat.energy) * 58, 22, '#ffb03a');
  text(ctx, 'DRAW ' + combat.drawPile.length, 24, 694, 20, '#b8c4d8', 'left');
  text(ctx, 'DISCARD ' + combat.discardPile.length, 1256, 694, 20, '#b8c4d8', 'right');

  // End turn button, clear of the hand.
  ctx.fillStyle = '#ffb03a';
  roundRect(ctx, 1082, 352, 182, 68, 16); ctx.fill();
  text(ctx, 'END TURN', 1173, 380, 27, '#241a3a');
  text(ctx, 'E / SPACE', 1173, 404, 15, '#6e5212');

  const rects = cardRects(combat.hand.length);
  combat.hand.forEach((instance, i) => {
    drawCard(ctx, instance, rects[i], {
      hover: hoverCard === i,
      dim: CARDS[instance.id].cost > combat.energy,
      key: String(i + 1),
    });
  });
  if (combat.hand.length === 0) text(ctx, 'No cards in hand - end your turn', 640, 580, 28, '#cdd6ee');

  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.1);
    text(ctx, f.label, f.x, f.y - f.age * 62, f.size, f.color);
    ctx.globalAlpha = 1;
  }
  if (view.message) {
    ctx.fillStyle = 'rgba(10,7,26,0.88)';
    roundRect(ctx, 150, 76, 560, 48, 14); ctx.fill();
    text(ctx, view.message, 430, 101, 23, '#ffe28a');
  }
}

export function mapNodePos(node) {
  const cols = [2, 3, 3, 3, 3, 3, 3, 2, 1][node.floor];
  const x = cols === 1 ? 640 : 340 + (600 * node.col) / (cols - 1);
  const y = 664 - node.floor * 58;
  return { x, y };
}

export function drawMap(ctx, run, hoverNode) {
  ctx.fillStyle = 'rgba(8,5,22,0.55)';
  ctx.fillRect(0, 61, W, H - 61);
  text(ctx, 'THE DROWNED BELL TOWER', 640, 94, 38, '#ffb03a');
  text(ctx, 'Choose your road up. The Bell Warden waits at the top.', 640, 130, 21, '#cdd6ee', 'center', '600');
  const reachable = reachableNodes(run.map).map((n) => n.id);
  for (const row of run.map.rows) {
    for (const node of row) {
      const from = mapNodePos(node);
      for (const linkId of node.links) {
        const to = mapNodePos(nodeById(run.map, linkId));
        const hot = run.map.currentId === node.id && reachable.includes(linkId);
        ctx.strokeStyle = hot ? '#ffb03a' : node.visited ? 'rgba(53,196,181,0.75)' : 'rgba(184,196,216,0.4)';
        ctx.lineWidth = hot ? 6 : 3;
        ctx.setLineDash(hot ? [] : [7, 8]);
        ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  for (const row of run.map.rows) {
    for (const node of row) {
      const { x, y } = mapNodePos(node);
      const style = NODE_STYLE[node.type];
      const isHere = run.map.currentId === node.id;
      const canPick = reachable.includes(node.id);
      const r = node.type === 'boss' ? 38 : 27;
      if (canPick) {
        ctx.fillStyle = 'rgba(255,176,58,0.28)';
        ctx.beginPath(); ctx.arc(x, y, r + 14, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = node.visited ? '#173f3a' : '#241a4a';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isHere ? '#ffffff' : style.color;
      ctx.lineWidth = isHere || hoverNode === node.id ? 6 : 4;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      drawIcon(ctx, style.icon, x, y - 9, node.type === 'boss' ? 20 : 14, style.color);
      text(ctx, style.label, x, y + 17, 14, canPick ? '#ffe28a' : node.visited ? '#35c4b5' : '#aab6d4');
    }
  }
  if (run.map.currentId) {
    const here = mapNodePos(nodeById(run.map, run.map.currentId));
    drawPlayer(ctx, here.x - 74, here.y - 8, 0.34, 0);
    text(ctx, 'YOU', here.x - 74, here.y - 62, 17, '#9fe8df');
  } else {
    text(ctx, 'Click a glowing room on floor 1 to begin the climb', 640, 700, 22, '#ffe28a');
  }
  text(ctx, 'FLOOR', 240, 706, 16, '#8d97b5');
  for (let f = 0; f < 9; f++) text(ctx, String(f + 1), 240, 664 - f * 58, 20, '#8d97b5');
}

export function drawChoiceCards(ctx, title, subtitle, instances, hover, footer) {
  ctx.fillStyle = 'rgba(8,5,22,0.72)';
  ctx.fillRect(0, 61, W, H - 61);
  text(ctx, title, 640, 128, 44, '#ffb03a');
  text(ctx, subtitle, 640, 172, 24, '#ffffff', 'center', '600');
  const rects = instances.map((_, i) => ({ x: 640 - instances.length * 112 + i * 224 + 18, y: 226, w: 188, h: 258 }));
  instances.forEach((instance, i) => drawCard(ctx, instance, rects[i], { hover: hover === i, key: String(i + 1) }));
  if (footer) text(ctx, footer, 640, 566, 24, '#ffe28a');
  return rects;
}

export function drawButton(ctx, rect, label, sub, hot) {
  ctx.fillStyle = hot ? '#ffd27a' : '#ffb03a';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16); ctx.fill();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 - (sub ? 13 : 0), 27, '#241a3a');
  if (sub) text(ctx, sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 20, 17, '#6e5212');
}

export function drawTitle(ctx, run) {
  drawPlayer(ctx, 300, 400, 1.35, 0);
  drawEnemyArt(ctx, 'boss', 980, 380, 1.25, '#ffb03a', 0, 0);
  text(ctx, 'EMBER LEDGER', 640, 150, 86, '#ffb03a');
  text(ctx, 'A roguelike deckbuilder in a drowned bell tower', 640, 208, 27, '#ffffff', 'center', '600');
  text(ctx, 'Climb 9 rooms. Build a deck of fire, gold and tide.', 640, 258, 24, '#cdd6ee', 'center', '600');
  text(ctx, 'Read every enemy intent. Ring the Bell Warden down.', 640, 292, 24, '#cdd6ee', 'center', '600');
  drawButton(ctx, { x: 490, y: 348, w: 300, h: 78 }, 'START THE CLIMB', 'click or press Enter', false);
  text(ctx, 'Mouse: click cards and rooms    Keys 1-9: play card    E: end turn    M: map', 640, 486, 22, '#9fe8df');
  text(ctx, 'Seed ' + run.seed + ' - same seed, same tower, same shuffles', 640, 526, 20, '#8d97b5', 'center', '600');
}

export function drawEnd(ctx, run, won) {
  ctx.fillStyle = 'rgba(8,5,22,0.78)';
  ctx.fillRect(0, 61, W, H - 61);
  if (won) drawEnemyArt(ctx, 'boss', 640, 300, 0.9, '#8d97b5', 0, 0);
  else drawPlayer(ctx, 640, 310, 1.05, 1);
  text(ctx, won ? 'THE BELL RINGS DRY' : 'THE LEDGER CLOSES', 640, 128, 56, won ? '#ffe28a' : '#ff8a7a');
  text(ctx, won ? 'You rang the Warden down and the tower breathes again.' : 'The tower keeps your name on page ' + (run.floor + 1) + '.', 640, 176, 25, '#ffffff', 'center', '600');
  const stats = [
    'Rooms cleared  ' + run.stats.roomsCleared + ' / 9',
    'Damage dealt  ' + run.stats.damageDealt,
    'Cards played  ' + run.stats.cardsPlayed,
    'Turns taken  ' + run.stats.turns,
    'Deck size  ' + run.deck.length + '    Gold  ' + run.gold,
  ];
  stats.forEach((line, i) => text(ctx, line, 640, 452 + i * 34, 25, '#cdd6ee'));
  drawButton(ctx, { x: 490, y: 632, w: 300, h: 62 }, 'CLIMB AGAIN', 'Enter - new seed', false);
}
