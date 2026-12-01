// Sunpatch Garden — boot and game loop: state, input, render, particles.

import { CANVAS_W, CANVAS_H } from './config.js';
import { createState, setToast, tickParticles } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const ctx = canvas.getContext('2d');
const state = createState();
window.__garden = state; // exposed for play-testing and screenshots
attachInput(canvas, state);

const shot = shotFromUrl();
if (shot > 0) {
  applyShot(state, shot);
} else {
  setToast(state, 'Welcome to Sunpatch Garden! Pick a seed and plant it.', performance.now());
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  tickParticles(state);
  render(ctx, state, now);
  window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
