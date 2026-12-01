// Sunpatch Garden — tiny synthesized sound effects (WebAudio, no audio files).
// Every blip is generated at play time, so the game ships no sound assets.

let ctx = null;

function audioContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function blip(freq, dur, type, vol, when = 0) {
  const ac = audioContext();
  if (!ac || ac.state === 'suspended') return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const SOUNDS = {
  plant(state) {
    if (state.muted) return;
    blip(220, 0.12, 'triangle', 0.12);
    blip(330, 0.14, 'triangle', 0.1, 0.07);
  },
  water(state) {
    if (state.muted) return;
    blip(520, 0.1, 'sine', 0.09);
    blip(760, 0.12, 'sine', 0.07, 0.08);
    blip(980, 0.14, 'sine', 0.05, 0.16);
  },
  harvest(state) {
    if (state.muted) return;
    blip(523, 0.1, 'triangle', 0.12);
    blip(659, 0.1, 'triangle', 0.12, 0.08);
    blip(784, 0.18, 'triangle', 0.12, 0.16);
  },
  buy(state) {
    if (state.muted) return;
    blip(880, 0.08, 'square', 0.05);
    blip(1174, 0.12, 'square', 0.05, 0.07);
  },
  clear(state) {
    if (state.muted) return;
    blip(180, 0.15, 'sawtooth', 0.05);
  },
  day(state) {
    if (state.muted) return;
    blip(392, 0.14, 'sine', 0.09);
    blip(523, 0.2, 'sine', 0.09, 0.12);
  },
  error(state) {
    if (state.muted) return;
    blip(140, 0.16, 'square', 0.05);
  },
};

export function playSound(state, name) {
  const fn = SOUNDS[name];
  if (fn) fn(state);
}

export function unlockAudio() {
  const ac = audioContext();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}
