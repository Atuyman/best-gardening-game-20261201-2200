// Sunpatch Garden — mouse and keyboard input: tool selection, planting,
// watering, harvesting, buying seeds and ending the day.

import { CROPS, CROP_ORDER } from './config.js';
import {
  plantSeed, waterPlot, harvestPlot, buySeed, endDay, setToast, addParticles,
} from './state.js';
import {
  LAYOUT, plotAtPoint, seedCardAtPoint, toolButtonAtPoint,
  endDayButtonRect, helpButtonRect,
} from './render.js';
import { playSound, unlockAudio } from './audio.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function applyResult(state, res, plot) {
  const now = performance.now();
  if (res.ok) {
    if (res.sound) playSound(state, res.sound);
    if (res.toast) setToast(state, res.toast, now);
    if (res.splash && plot) addParticles(state, plot.x + 46, plot.y + 30, '#4fc3f7', 14);
    if (res.sound === 'harvest' && plot) addParticles(state, plot.x + 46, plot.y + 40, '#ffd54f', 12);
    if (res.sound === 'plant' && plot) addParticles(state, plot.x + 46, plot.y + 60, '#aed581', 8);
  } else if (res.why) {
    playSound(state, 'error');
    setToast(state, res.why, now);
  }
}

function clickPlot(state, hit) {
  let res;
  if (state.tool === 'water') res = waterPlot(state, hit.bed, hit.plot);
  else if (state.tool === 'harvest') res = harvestPlot(state, hit.bed, hit.plot);
  else res = plantSeed(state, hit.bed, hit.plot);
  applyResult(state, res, hit);
}

export function attachInput(canvas, state) {
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    state.mouse.inside = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    const p = toGame(e);
    if (state.showHelp) {
      state.showHelp = false;
      return;
    }
    if (inRect(p.x, p.y, helpButtonRect())) {
      state.showHelp = true;
      return;
    }
    if (inRect(p.x, p.y, endDayButtonRect())) {
      applyResult(state, endDay(state));
      return;
    }
    const card = seedCardAtPoint(p.x, p.y);
    if (card) {
      if (card.buy) applyResult(state, buySeed(state, card.crop));
      else {
        state.tool = card.crop;
        playSound(state, 'buy');
      }
      return;
    }
    const tool = toolButtonAtPoint(p.x, p.y);
    if (tool) {
      state.tool = tool;
      playSound(state, 'buy');
      return;
    }
    const hit = plotAtPoint(p.x, p.y);
    if (hit) clickPlot(state, hit);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') {
      e.preventDefault();
      applyResult(state, endDay(state));
      return;
    }
    const k = e.key.toLowerCase();
    if (k === 'w') { state.tool = 'water'; return; }
    if (k === 'h') { state.tool = 'harvest'; return; }
    if (k === 'm') { state.muted = !state.muted; return; }
    if (k === '?') { state.showHelp = !state.showHelp; return; }
    for (const id of CROP_ORDER) {
      if (CROPS[id].key === e.key) { state.tool = id; return; }
    }
  });
}
