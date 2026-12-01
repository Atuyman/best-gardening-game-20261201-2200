// Sunpatch Garden — game state: beds, plots, seasons, inventory, days.
// Pure state transitions live here so the renderer and the input layer stay thin.

import { CROPS, CROP_ORDER, SEASONS, TUNING } from './config.js';

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, matureDays: 0, withered: false };
}

export function createState() {
  const beds = [];
  for (let b = 0; b < TUNING.beds; b++) {
    const plots = [];
    for (let p = 0; p < TUNING.plotsPerBed; p++) plots.push(emptyPlot());
    beds.push({ name: ['North Bed', 'South Bed', 'East Bed', 'West Bed'][b], plots });
  }
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = TUNING.startSeeds[id] ?? 0;
    harvest[id] = 0;
  }
  return {
    beds,
    coins: TUNING.startCoins,
    earned: 0,
    seeds,
    harvest,
    season: 0,          // index into SEASONS
    day: 1,
    year: 1,
    tool: 'water',      // 'water' | 'harvest' | crop id (plant that seed)
    master: false,
    toast: '',
    toastUntil: 0,
    particles: [],
    mouse: { x: -100, y: -100, inside: false },
    muted: false,
    showHelp: false,
    totalPlanted: 0,
    totalHarvested: 0,
  };
}

export function seasonOf(state) {
  return SEASONS[state.season];
}

export function growthRate(state, crop) {
  let rate = 1 / crop.daysToGrow;
  const season = seasonOf(state).id;
  if (season === crop.season) rate *= TUNING.seasonBonus;
  else if (season === crop.disliked) rate *= TUNING.seasonPenalty;
  return rate;
}

export function sellValue(state, crop) {
  const v = crop.value * (seasonOf(state).id === crop.season ? TUNING.seasonValueBonus : 1);
  return Math.round(v);
}

export function stageOf(plot) {
  if (!plot.crop) return 'empty';
  if (plot.withered) return 'withered';
  if (plot.growth >= 1) return 'mature';
  if (plot.growth >= 0.75) return 'budding';
  if (plot.growth >= 0.5) return 'growing';
  if (plot.growth >= 0.25) return 'sprout';
  return 'seed';
}

export function plantSeed(state, bedIdx, plotIdx) {
  const tool = state.tool;
  if (!CROPS[tool]) return { ok: false, why: 'pick a seed first' };
  const plot = state.beds[bedIdx].plots[plotIdx];
  if (plot.crop) return { ok: false, why: 'plot already planted' };
  if (state.seeds[tool] <= 0) return { ok: false, why: `no ${CROPS[tool].name} seeds left — buy more below` };
  state.seeds[tool]--;
  plot.crop = tool;
  plot.growth = 0;
  plot.moisture = 0.4;
  plot.matureDays = 0;
  plot.withered = false;
  state.totalPlanted++;
  return { ok: true, sound: 'plant', toast: `${CROPS[tool].name} planted` };
}

export function waterPlot(state, bedIdx, plotIdx) {
  const plot = state.beds[bedIdx].plots[plotIdx];
  if (!plot.crop) return { ok: false, why: 'nothing to water here' };
  if (plot.withered) return { ok: false, why: 'withered — clear it with harvest' };
  if (plot.moisture >= 0.99) return { ok: false, why: 'already soaked' };
  plot.moisture = 1;
  return { ok: true, sound: 'water', splash: true };
}

export function harvestPlot(state, bedIdx, plotIdx) {
  const plot = state.beds[bedIdx].plots[plotIdx];
  if (!plot.crop) return { ok: false, why: 'nothing to harvest here' };
  if (plot.withered) {
    plot.crop = null; plot.growth = 0; plot.moisture = 0; plot.withered = false;
    return { ok: true, sound: 'clear', toast: 'withered crop cleared' };
  }
  if (plot.growth < 1) return { ok: false, why: 'not ripe yet — water it and wait' };
  const crop = CROPS[plot.crop];
  const value = sellValue(state, crop);
  state.coins += value;
  state.earned += value;
  state.harvest[plot.crop]++;
  state.totalHarvested++;
  plot.crop = null; plot.growth = 0; plot.moisture = 0; plot.matureDays = 0;
  if (!state.master && state.earned >= TUNING.goalCoins) state.master = true;
  return { ok: true, sound: 'harvest', toast: `+${value} coins · ${crop.name} harvested` };
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return { ok: false };
  if (state.coins < crop.seedPrice) return { ok: false, why: `need ${crop.seedPrice} coins for ${crop.name} seeds` };
  state.coins -= crop.seedPrice;
  state.seeds[cropId]++;
  return { ok: true, sound: 'buy', toast: `bought 1 ${crop.name} seed` };
}

export function endDay(state) {
  let grew = 0;
  let withered = 0;
  for (const bed of state.beds) {
    for (const plot of bed.plots) {
      if (!plot.crop || plot.withered) continue;
      const crop = CROPS[plot.crop];
      const watered = plot.moisture > 0.25;
      const step = growthRate(state, crop) * (watered ? 1 : TUNING.dryGrowth);
      if (plot.growth < 1) {
        plot.growth = Math.min(1, plot.growth + step);
        grew++;
      } else {
        plot.matureDays++;
        if (plot.matureDays >= TUNING.witherDays) {
          plot.withered = true;
          withered++;
        }
      }
      plot.moisture = Math.max(0, plot.moisture - 0.55);
    }
  }
  state.day++;
  if (state.day > SEASONS[state.season].days) {
    state.day = 1;
    state.season = (state.season + 1) % SEASONS.length;
    if (state.season === 0) state.year++;
  }
  const season = seasonOf(state);
  let toast = `Day ${state.day} of ${season.name} — ${grew} crops grew`;
  if (withered > 0) toast += ` · ${withered} withered!`;
  return { ok: true, sound: 'day', toast };
}

export function setToast(state, text, now) {
  state.toast = text;
  state.toastUntil = now + 2600;
}

export function addParticles(state, x, y, color, n = 12) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x: x + (Math.random() - 0.5) * 40,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 1.6,
      vy: -(1 + Math.random() * 2),
      life: 1,
      color,
      r: 2 + Math.random() * 3,
    });
  }
}

export function tickParticles(state) {
  for (const p of state.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.life -= 0.03;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}
