// Sunpatch Garden — all canvas drawing: sky, beds, plants, HUD, calendar,
// toolbar, inventory, particles and the tool held in the hand.

import { CANVAS_W, CANVAS_H, CROPS, CROP_ORDER, SEASONS, TUNING } from './config.js';
import { seasonOf, stageOf, sellValue } from './state.js';

export const LAYOUT = {
  hudH: 72,
  bedW: 612,
  bedH: 138,
  bedXs: [36, 632],
  bedYs: [124, 330],
  plot: TUNING.plotSize,
  gap: 8,
  pad: 10,
  toolbarY: 700,
  toolbarH: 92,
};

export function plotAtPoint(x, y) {
  for (let b = 0; b < TUNING.beds; b++) {
    const bx = LAYOUT.bedXs[b % 2];
    const by = LAYOUT.bedYs[Math.floor(b / 2)];
    for (let p = 0; p < TUNING.plotsPerBed; p++) {
      const px = bx + LAYOUT.pad + p * (LAYOUT.plot + LAYOUT.gap);
      const py = by + 30;
      if (x >= px && x <= px + LAYOUT.plot && y >= py && y <= py + LAYOUT.plot) {
        return { bed: b, plot: p, x: px, y: py };
      }
    }
  }
  return null;
}

export function seedCardAtPoint(x, y) {
  if (y < LAYOUT.toolbarY + 8 || y > LAYOUT.toolbarY + LAYOUT.toolbarH - 8) return null;
  let cx = 24;
  for (const id of CROP_ORDER) {
    if (x >= cx && x <= cx + 148) return { crop: id, x: cx, buy: x >= cx + 112 };
    cx += 158;
  }
  return null;
}

export function toolButtonAtPoint(x, y) {
  if (y < LAYOUT.toolbarY + 8 || y > LAYOUT.toolbarY + LAYOUT.toolbarH - 8) return null;
  const bx = 24 + CROP_ORDER.length * 158 + 16;
  if (x >= bx && x <= bx + 96) return 'water';
  if (x >= bx + 106 && x <= bx + 202) return 'harvest';
  return null;
}

export function endDayButtonRect() {
  return { x: CANVAS_W - 176, y: 12, w: 160, h: 48 };
}

export function helpButtonRect() {
  return { x: CANVAS_W - 228, y: 12, w: 40, h: 48 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, px, py, size) {
  const cx = px + size / 2;
  const base = py + size - 10;
  if (stage === 'seed') {
    ctx.fillStyle = '#f5e6c8';
    for (const [dx, dy] of [[-8, -2], [6, -6], [0, 4]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base - 6 + dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 'withered') {
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx - 14, base - 22, cx - 20, base - 34);
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx + 12, base - 18, cx + 16, base - 30);
    ctx.stroke();
    return;
  }
  const h = stage === 'sprout' ? 16 : stage === 'growing' ? 30 : stage === 'budding' ? 40 : 46;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.lineTo(cx, base - h);
  ctx.stroke();
  drawLeaf(ctx, cx, base - h * 0.45, 18, -0.7, crop.leaf);
  drawLeaf(ctx, cx, base - h * 0.6, 18, Math.PI + 0.7, crop.leaf);
  if (stage === 'growing') {
    drawLeaf(ctx, cx, base - h * 0.85, 15, -0.9, crop.sprout);
    drawLeaf(ctx, cx, base - h * 0.95, 15, Math.PI + 0.9, crop.sprout);
  }
  if (stage === 'budding') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx, base - h - 6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8e1';
    ctx.beginPath();
    ctx.arc(cx - 2, base - h - 8, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage !== 'mature') return;
  // Mature fruit, one shape per crop so every plant reads at a glance.
  if (crop.id === 'sunflower') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 58);
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 15, base - 62 + Math.sin(a) * 15, 8, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit2;
    ctx.beginPath();
    ctx.arc(cx, base - 62, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.strokeStyle = crop.fruit2;
    ctx.lineWidth = 3;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, base - 12);
      ctx.lineTo(cx + dx * 1.6, base - 34);
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 10, base - 4);
    ctx.lineTo(cx + 10, base - 4);
    ctx.lineTo(cx, base + 8);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'tomato') {
    drawLeaf(ctx, cx, base - 30, 26, -0.5, crop.leaf);
    drawLeaf(ctx, cx, base - 30, 26, Math.PI + 0.5, crop.leaf);
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-12, -22], [10, -28], [0, -12]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base + dy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(cx - 14, base - 25, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'strawberry') {
    drawLeaf(ctx, cx, base - 22, 24, -0.6, crop.leaf);
    drawLeaf(ctx, cx, base - 22, 24, Math.PI + 0.6, crop.leaf);
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-11, -14], [11, -16], [0, -6]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, base + dy);
      ctx.quadraticCurveTo(cx + dx - 7, base + dy + 8, cx + dx, base + dy + 13);
      ctx.quadraticCurveTo(cx + dx + 7, base + dy + 8, cx + dx, base + dy);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit2;
    ctx.beginPath();
    ctx.arc(cx - 11, base - 12, 1.5, 0, Math.PI * 2);
    ctx.arc(cx + 11, base - 14, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx, base - 12, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c25e22';
    ctx.lineWidth = 2;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.ellipse(cx, base - 12, 24 - Math.abs(dx), 18, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    ctx.strokeStyle = crop.fruit2;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, base - 28);
    ctx.quadraticCurveTo(cx + 4, base - 36, cx + 10, base - 34);
    ctx.stroke();
  }
}

function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5b93b5';
  rr(ctx, -22, -14, 40, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#4a7a99';
  ctx.fillRect(-26, -8, 8, 14); // spout base
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.lineTo(-40, 4);
  ctx.lineTo(-38, 10);
  ctx.lineTo(-24, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a7a99';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(6, -16, 10, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#7fb8d8';
  ctx.beginPath();
  ctx.arc(-40, 8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBed(ctx, state, bedIdx) {
  const bx = LAYOUT.bedXs[bedIdx % 2];
  const by = LAYOUT.bedYs[Math.floor(bedIdx / 2)];
  const bed = state.beds[bedIdx];
  // Wooden frame
  ctx.fillStyle = '#8d6e63';
  rr(ctx, bx, by, LAYOUT.bedW, LAYOUT.bedH, 12);
  ctx.fill();
  ctx.fillStyle = '#a1887f';
  rr(ctx, bx + 4, by + 4, LAYOUT.bedW - 8, LAYOUT.bedH - 8, 9);
  ctx.fill();
  // Bed label
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(bed.name, bx + 12, by + 22);
  // Plots
  for (let p = 0; p < TUNING.plotsPerBed; p++) {
    const plot = bed.plots[p];
    const px = bx + LAYOUT.pad + p * (LAYOUT.plot + LAYOUT.gap);
    const py = by + 30;
    const moist = plot.moisture;
    ctx.fillStyle = moist > 0.6 ? '#4e3421' : moist > 0.25 ? '#6d4c41' : '#8d6e63';
    rr(ctx, px, py, LAYOUT.plot, LAYOUT.plot, 8);
    ctx.fill();
    if (moist < 0.2 && plot.crop) {
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px + 12, py + 20);
      ctx.lineTo(px + 30, py + 34);
      ctx.moveTo(px + 60, py + 60);
      ctx.lineTo(px + 78, py + 74);
      ctx.stroke();
    }
    if (plot.crop) {
      const crop = CROPS[plot.crop];
      drawPlant(ctx, crop, stageOf(plot), px, py, LAYOUT.plot);
      // Growth bar
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      rr(ctx, px + 8, py + LAYOUT.plot - 12, LAYOUT.plot - 16, 6, 3);
      ctx.fill();
      ctx.fillStyle = plot.withered ? '#8d6e63' : '#8bc34a';
      rr(ctx, px + 8, py + LAYOUT.plot - 12, (LAYOUT.plot - 16) * Math.min(1, plot.growth), 6, 3);
      ctx.fill();
      if (stageOf(plot) === 'mature' || plot.withered) {
        const label = plot.withered ? 'WITHERED' : 'READY';
        ctx.font = 'bold 11px system-ui, sans-serif';
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        rr(ctx, px + LAYOUT.plot / 2 - tw / 2 - 5, py + LAYOUT.plot - 28, tw + 10, 15, 4);
        ctx.fill();
        ctx.fillStyle = plot.withered ? '#d7ccc8' : '#ffd54f';
        ctx.textAlign = 'center';
        ctx.fillText(label, px + LAYOUT.plot / 2, py + LAYOUT.plot - 16);
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', px + LAYOUT.plot / 2, py + LAYOUT.plot / 2 + 5);
    }
  }
}

function drawPath(ctx) {
  // Dirt path between the bed columns (drawn before the beds).
  ctx.fillStyle = '#d7c9a3';
  ctx.fillRect(624, 110, 32, 360);
  ctx.fillStyle = '#c9b78d';
  for (let y = 120; y < 460; y += 34) {
    ctx.beginPath();
    ctx.ellipse(640, y, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDecorations(ctx, state, now) {
  // Pond, bottom right
  ctx.fillStyle = '#7fb8d8';
  ctx.beginPath();
  ctx.ellipse(1060, 580, 150, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a5d3e8';
  ctx.beginPath();
  ctx.ellipse(1060, 576, 132, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(1030, 570, 34, 8, -0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(1095, 592, 26, 6, 0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Pond', 1060, 652);
  // Scarecrow, bottom left
  const sx = 130;
  const sy = 560;
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 70);
  ctx.lineTo(sx, sy + 40);
  ctx.moveTo(sx - 34, sy - 40);
  ctx.lineTo(sx + 34, sy - 40);
  ctx.stroke();
  ctx.fillStyle = '#ef7d1a';
  ctx.beginPath();
  ctx.moveTo(sx - 26, sy - 72);
  ctx.lineTo(sx + 26, sy - 72);
  ctx.lineTo(sx, sy - 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath();
  ctx.arc(sx, sy - 52, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.arc(sx - 5, sy - 54, 1.8, 0, Math.PI * 2);
  ctx.arc(sx + 5, sy - 54, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7cb342';
  ctx.beginPath();
  ctx.moveTo(sx - 30, sy - 40);
  ctx.lineTo(sx + 30, sy - 40);
  ctx.lineTo(sx + 22, sy + 6);
  ctx.lineTo(sx - 22, sy + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('Old Bram the Scarecrow', sx + 60, sy + 62);
  // Butterflies
  for (let i = 0; i < 2; i++) {
    const t = now / 1400 + i * 2.4;
    const bx = 420 + Math.sin(t * 0.7) * 180 + i * 220;
    const by = 520 + Math.cos(t * 1.1) * 26;
    const flap = Math.sin(now / 90 + i) * 0.6;
    ctx.fillStyle = i === 0 ? '#ff8a65' : '#ba68c8';
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(flap * 0.3);
    ctx.beginPath();
    ctx.ellipse(-5, -flap * 4, 6, 9, -0.5, 0, Math.PI * 2);
    ctx.ellipse(5, -flap * 4, 6, 9, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Wildflowers along the bottom edge
  for (let i = 0; i < 14; i++) {
    const fx = 330 + i * 52 + (i % 3) * 8;
    const fy = 668 + (i % 2) * 10;
    ctx.strokeStyle = '#4e8a2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx, fy - 14);
    ctx.stroke();
    ctx.fillStyle = ['#ff8a65', '#ffd54f', '#ba68c8', '#fff'][i % 4];
    ctx.beginPath();
    ctx.arc(fx, fy - 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHUD(ctx, state, now) {
  ctx.fillStyle = '#fff8e1';
  ctx.fillRect(0, 0, CANVAS_W, LAYOUT.hudH);
  ctx.fillStyle = '#d7c9a3';
  ctx.fillRect(0, LAYOUT.hudH - 4, CANVAS_W, 4);
  // Title
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sunpatch Garden', 20, 34);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#8d6e63';
  ctx.fillText('Plant · Water · Harvest · Repeat', 22, 54);
  // Coins
  ctx.fillStyle = '#fff3c4';
  rr(ctx, 330, 12, 150, 48, 10);
  ctx.fill();
  ctx.strokeStyle = '#d9a41c';
  ctx.lineWidth = 2;
  rr(ctx, 330, 12, 150, 48, 10);
  ctx.stroke();
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.arc(356, 36, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d00';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('¢', 356, 41);
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins}`, 378, 43);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#8d6e63';
  ctx.fillText(`earned ${state.earned}/${TUNING.goalCoins}`, 378, 56 - 0);
  // Goal progress
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  rr(ctx, 492, 20, 130, 10, 5);
  ctx.fill();
  ctx.fillStyle = state.master ? '#ffd54f' : '#8bc34a';
  rr(ctx, 492, 20, 130 * Math.min(1, state.earned / TUNING.goalCoins), 10, 5);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.master ? '★ Master Gardener!' : 'Goal: Master Gardener', 492, 46);
  // Season calendar: chips + day dots + the current day, all inside one box.
  const calX = 640;
  ctx.fillStyle = '#f1f8e9';
  rr(ctx, calX, 6, 400, 60, 10);
  ctx.fill();
  ctx.strokeStyle = '#c5e1a5';
  ctx.lineWidth = 1.5;
  rr(ctx, calX, 6, 400, 60, 10);
  ctx.stroke();
  let sx = calX + 10;
  for (let i = 0; i < SEASONS.length; i++) {
    const s = SEASONS[i];
    const cur = i === state.season;
    ctx.fillStyle = cur ? s.chip : '#e0e0e0';
    rr(ctx, sx, 12, 88, 20, 6);
    ctx.fill();
    ctx.fillStyle = cur ? '#fff' : '#757575';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.name, sx + 44, 26);
    // Day dots
    for (let d = 0; d < s.days; d++) {
      const dx = sx + 10 + d * 8.4;
      const dy = 42;
      const isToday = cur && d === state.day - 1;
      const past = cur && d < state.day - 1;
      ctx.fillStyle = isToday ? '#d93a2b' : past ? s.chip : '#cfd8dc';
      ctx.beginPath();
      ctx.arc(dx, dy, isToday ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
    sx += 94;
  }
  const season = seasonOf(state);
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${season.name} · Day ${state.day}/${season.days} · Year ${state.year}`, calX + 200, 59);
  // Help + End Day buttons
  const help = helpButtonRect();
  ctx.fillStyle = '#eceff1';
  rr(ctx, help.x, help.y, help.w, help.h, 8);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('?', help.x + help.w / 2, help.y + 33);
  const end = endDayButtonRect();
  ctx.fillStyle = '#5d4037';
  rr(ctx, end.x, end.y, end.w, end.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('End Day', end.x + end.w / 2, end.y + 31);
  // Toast
  if (state.toast && now < state.toastUntil) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    const w = ctx.measureText(state.toast).width + 32;
    ctx.fillStyle = 'rgba(93,64,55,0.92)';
    rr(ctx, (CANVAS_W - w) / 2, 82, w, 34, 9);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, CANVAS_W / 2, 105);
  }
}

// Small crop icon for the seed cards: just the ripe fruit, sized to fit the card.
function drawCropIcon(ctx, crop, x, y) {
  const cx = x + 18;
  const cy = y + 26;
  if (crop.id === 'sunflower') {
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, 5, 2.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit2;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.strokeStyle = crop.fruit2;
    ctx.lineWidth = 2.5;
    for (const dx of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - 4);
      ctx.lineTo(cx + dx * 1.4, cy - 11);
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 2);
    ctx.lineTo(cx + 7, cy - 2);
    ctx.lineTo(cx, cy + 10);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'tomato') {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-6, -3], [6, -3], [0, 5]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit2;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'strawberry') {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-6, -2], [6, -2], [0, 7]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy + dy);
      ctx.quadraticCurveTo(cx + dx - 5, cy + dy + 5, cx + dx, cy + dy + 9);
      ctx.quadraticCurveTo(cx + dx + 5, cy + dy + 5, cx + dx, cy + dy);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit2;
    ctx.beginPath();
    ctx.arc(cx - 6, cy, 1.5, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c25e22';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 6, 10, 0, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
}

function drawToolbar(ctx, state) {
  ctx.fillStyle = '#fff8e1';
  ctx.fillRect(0, LAYOUT.toolbarY, CANVAS_W, LAYOUT.toolbarH);
  ctx.fillStyle = '#d7c9a3';
  ctx.fillRect(0, LAYOUT.toolbarY, CANVAS_W, 4);
  let cx = 24;
  ctx.textAlign = 'left';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const selected = state.tool === id;
    ctx.fillStyle = selected ? '#ffe082' : '#fff';
    rr(ctx, cx, LAYOUT.toolbarY + 8, 148, 76, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#d9a41c' : '#d7ccc8';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, cx, LAYOUT.toolbarY + 8, 148, 76, 10);
    ctx.stroke();
    // Mini crop icon
    drawCropIcon(ctx, crop, cx + 4, LAYOUT.toolbarY + 22);
    ctx.fillStyle = '#5d4037';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(crop.name, cx + 56, LAYOUT.toolbarY + 30);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#8d6e63';
    ctx.fillText(`seeds x${state.seeds[id]} · ${crop.seedPrice} coins`, cx + 56, LAYOUT.toolbarY + 48);
    ctx.fillStyle = '#5d4037';
    ctx.fillText(`harvest x${state.harvest[id]}`, cx + 56, LAYOUT.toolbarY + 66);
    // Buy button
    ctx.fillStyle = '#8bc34a';
    rr(ctx, cx + 116, LAYOUT.toolbarY + 52, 26, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+', cx + 129, LAYOUT.toolbarY + 70);
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillStyle = '#8d6e63';
    ctx.fillText(`[${crop.key}]`, cx + 68, LAYOUT.toolbarY + 14);
    cx += 158;
  }
  // Tool buttons
  const bx = 24 + CROP_ORDER.length * 158 + 16;
  for (const [tool, label, sub] of [
    ['water', 'Watering Can', '[W]'],
    ['harvest', 'Harvest', '[H]'],
  ]) {
    const selected = state.tool === tool;
    const tx = tool === 'water' ? bx : bx + 106;
    ctx.fillStyle = selected ? '#b3e5fc' : '#fff';
    rr(ctx, tx, LAYOUT.toolbarY + 8, 96, 76, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#0288d1' : '#d7ccc8';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, tx, LAYOUT.toolbarY + 8, 96, 76, 10);
    ctx.stroke();
    ctx.fillStyle = '#5d4037';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, tx + 48, LAYOUT.toolbarY + 40);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#8d6e63';
    ctx.fillText(sub, tx + 48, LAYOUT.toolbarY + 60);
    ctx.fillText(selected ? '● in hand' : 'click to hold', tx + 48, LAYOUT.toolbarY + 76);
  }
}

function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fffde7';
  rr(ctx, 340, 150, 600, 480, 16);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('How to play Sunpatch Garden', 370, 196);
  const lines = [
    '1. Pick a seed below (keys 1–5), click an empty plot to plant it.',
    '2. Hold the watering can (W) and click a plot to soak its soil.',
    '   Watered crops grow overnight; dry crops crawl.',
    '3. Click the hand (H) and pick ripe crops to sell for coins.',
    '4. Buy more seeds with the green + button on each seed card.',
    '5. Press Space (or End Day) to sleep and grow the garden.',
    '',
    'Seasons turn every 10 days. Each crop loves one season:',
    'it grows 30% faster and sells for 50% more while it lasts.',
    'A ripe crop left 3 days withers — harvest in time!',
    '',
    'Earn 150 coins to become a Master Gardener.',
    '',
    'Click anywhere to close this help.',
  ];
  ctx.font = '15px system-ui, sans-serif';
  let y = 228;
  for (const line of lines) {
    ctx.fillText(line, 370, y);
    y += 26;
  }
}

function drawCursor(ctx, state) {
  if (!state.mouse.inside) return;
  const { x, y } = state.mouse;
  ctx.save();
  if (state.tool === 'water') {
    drawWateringCan(ctx, x + 6, y - 6, 0.9);
    const hit = plotAtPoint(x, y);
    if (hit) {
      ctx.strokeStyle = '#0288d1';
      ctx.lineWidth = 3;
      ctx.strokeRect(hit.x - 3, hit.y - 3, LAYOUT.plot + 6, LAYOUT.plot + 6);
      // falling drops
      ctx.fillStyle = 'rgba(2,136,209,0.8)';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(x - 18 + i * 8, y + 14 + (i % 2) * 6, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (state.tool === 'harvest') {
    // Simple glove: palm circle with four finger bumps.
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
    for (let i = -1; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(x + i * 7 - 3, y - 11, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d9a41c';
    ctx.fillRect(x - 8, y + 8, 16, 10);
    const hit = plotAtPoint(x, y);
    if (hit) {
      ctx.strokeStyle = '#7cb342';
      ctx.lineWidth = 3;
      ctx.strokeRect(hit.x - 3, hit.y - 3, LAYOUT.plot + 6, LAYOUT.plot + 6);
    }
  } else if (CROPS[state.tool]) {
    const crop = CROPS[state.tool];
    ctx.fillStyle = '#fff8e1';
    rr(ctx, x - 16, y - 22, 32, 40, 6);
    ctx.fill();
    ctx.strokeStyle = '#d7ccc8';
    ctx.lineWidth = 1.5;
    rr(ctx, x - 16, y - 22, 32, 40, 6);
    ctx.stroke();
    drawPlant(ctx, crop, 'sprout', x - 26, y - 26, 52);
    const hit = plotAtPoint(x, y);
    if (hit) {
      ctx.strokeStyle = '#d9a41c';
      ctx.lineWidth = 3;
      ctx.strokeRect(hit.x - 3, hit.y - 3, LAYOUT.plot + 6, LAYOUT.plot + 6);
    }
  }
  ctx.restore();
}

export function render(ctx, state, now) {
  // Grass background
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#a5d6a7');
  g.addColorStop(0.5, '#9ccc65');
  g.addColorStop(1, '#8bc34a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Grass texture dots
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 137) % CANVAS_W;
    const y = 90 + ((i * 89) % 580);
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sun
  ctx.fillStyle = '#fff176';
  ctx.beginPath();
  ctx.arc(1180, 100, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,241,118,0.35)';
  ctx.beginPath();
  ctx.arc(1180, 100, 38, 0, Math.PI * 2);
  ctx.fill();
  drawPath(ctx);
  for (let b = 0; b < TUNING.beds; b++) drawBed(ctx, state, b);
  drawDecorations(ctx, state, now);
  // Particles
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHUD(ctx, state, now);
  drawToolbar(ctx, state);
  if (state.master) {
    ctx.fillStyle = 'rgba(255,213,79,0.95)';
    rr(ctx, CANVAS_W / 2 - 190, 84, 380, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#5d4037';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ You are a Master Gardener! Keep growing! ★', CANVAS_W / 2, 104);
  }
  if (state.showHelp) drawHelp(ctx, state);
  drawCursor(ctx, state);
}

export function describeScene(state) {
  const counts = {};
  for (const bed of state.beds) {
    for (const plot of bed.plots) {
      if (!plot.crop) continue;
      const s = stageOf(plot);
      counts[s] = (counts[s] ?? 0) + 1;
    }
  }
  return counts;
}
