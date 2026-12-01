// Sunpatch Garden — screenshot staging: deterministic garden states so each
// screenshot shows the game at its best, rendered by the game's own code.
// ?shot=1..4 picks a scene; without it the game starts fresh for the player.

import { createState, endDay } from './state.js';

function plant(state, bed, plot, crop, growth, moisture = 1) {
  const p = state.beds[bed].plots[plot];
  p.crop = crop;
  p.growth = growth;
  p.moisture = moisture;
  p.matureDays = 0;
  p.withered = false;
}

function fillBedRow(state, bed, crops, growths) {
  for (let i = 0; i < 6; i++) {
    plant(state, bed, i, crops[i % crops.length], growths[i % growths.length]);
  }
}

export function applyShot(state, n) {
  // Start from a clean garden, then stage the scene.
  const fresh = createState();
  Object.assign(state, fresh);
  state.coins = 40;
  state.earned = 0;

  if (n === 1) {
    // Cover: Spring day 4, beds at every growth stage, can in hand.
    state.season = 0; state.day = 4;
    state.coins = 86; state.earned = 46;
    state.seeds = { sunflower: 4, carrot: 2, tomato: 3, strawberry: 1, pumpkin: 2 };
    state.harvest = { sunflower: 3, carrot: 5, tomato: 2, strawberry: 1, pumpkin: 0 };
    fillBedRow(state, 0, ['tomato', 'carrot', 'sunflower'], [0.1, 0.35, 0.6, 0.85, 1, 0.45]);
    fillBedRow(state, 1, ['strawberry', 'pumpkin', 'carrot'], [0.3, 0.55, 0.8, 1, 0.2, 0.95]);
    fillBedRow(state, 2, ['sunflower', 'tomato'], [1, 0.7, 0.15, 0.5, 1, 0.9]);
    fillBedRow(state, 3, ['pumpkin', 'strawberry', 'carrot'], [0.05, 0.4, 0.65, 1, 0.75, 0.25]);
    state.tool = 'water';
    state.mouse = { x: 300, y: 210, inside: true };
    state.toast = 'Watered! Crops grow overnight';
    state.toastUntil = performance.now() + 60000;
  } else if (n === 2) {
    // Summer harvest: many ripe crops, hand in hand, full basket.
    state.season = 1; state.day = 7;
    state.coins = 132; state.earned = 118;
    state.seeds = { sunflower: 6, carrot: 4, tomato: 2, strawberry: 3, pumpkin: 1 };
    state.harvest = { sunflower: 8, carrot: 6, tomato: 5, strawberry: 4, pumpkin: 2 };
    fillBedRow(state, 0, ['tomato', 'sunflower'], [1, 1, 0.9, 1, 0.7, 1]);
    fillBedRow(state, 1, ['carrot', 'strawberry'], [1, 0.85, 1, 1, 0.6, 1]);
    fillBedRow(state, 2, ['sunflower', 'tomato', 'pumpkin'], [1, 1, 1, 0.8, 1, 0.9]);
    fillBedRow(state, 3, ['strawberry', 'carrot'], [0.9, 1, 1, 0.75, 1, 1]);
    state.tool = 'harvest';
    state.mouse = { x: 760, y: 210, inside: true };
    state.toast = '+12 coins · Tomato harvested';
    state.toastUntil = performance.now() + 60000;
  } else if (n === 3) {
    // Autumn pumpkins: the season calendar turns, pumpkins pay best.
    state.season = 2; state.day = 2;
    state.coins = 64; state.earned = 96;
    state.seeds = { sunflower: 2, carrot: 3, tomato: 1, strawberry: 2, pumpkin: 4 };
    state.harvest = { sunflower: 5, carrot: 7, tomato: 4, strawberry: 3, pumpkin: 3 };
    fillBedRow(state, 0, ['pumpkin'], [1, 0.9, 0.6, 1, 0.4, 0.8]);
    fillBedRow(state, 1, ['pumpkin', 'carrot'], [0.7, 1, 0.3, 0.9, 1, 0.5]);
    fillBedRow(state, 2, ['tomato', 'pumpkin'], [0.85, 1, 0.55, 1, 0.2, 0.95]);
    fillBedRow(state, 3, ['strawberry', 'pumpkin'], [0.5, 0.8, 1, 0.35, 0.9, 1]);
    state.tool = 'water';
    state.mouse = { x: 700, y: 420, inside: true };
    state.toast = 'Autumn! Pumpkins sell for +50%';
    state.toastUntil = performance.now() + 60000;
  } else {
    // Master Gardener: late spring, goal reached, every bed full.
    state.season = 0; state.day = 9;
    state.coins = 214; state.earned = 174;
    state.master = true;
    state.seeds = { sunflower: 5, carrot: 5, tomato: 4, strawberry: 3, pumpkin: 2 };
    state.harvest = { sunflower: 9, carrot: 8, tomato: 7, strawberry: 6, pumpkin: 4 };
    fillBedRow(state, 0, ['tomato', 'carrot', 'sunflower', 'strawberry'], [1, 0.9, 1, 0.8, 1, 0.95]);
    fillBedRow(state, 1, ['pumpkin', 'sunflower', 'tomato'], [0.9, 1, 1, 0.7, 1, 0.85]);
    fillBedRow(state, 2, ['strawberry', 'carrot', 'pumpkin'], [1, 0.8, 1, 0.9, 1, 1]);
    fillBedRow(state, 3, ['sunflower', 'tomato', 'carrot', 'pumpkin'], [0.85, 1, 0.9, 1, 0.75, 1]);
    state.tool = 'tomato';
    state.mouse = { x: 420, y: 420, inside: true };
  }
  return state;
}

export function shotFromUrl() {
  const m = /[?&]shot=([1-4])/.exec(window.location.search);
  return m ? Number(m[1]) : 0;
}
