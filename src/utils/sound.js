import { useAcademyStore } from '../store/useAcademyStore';

let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  if (!useAcademyStore.getState().soundEnabled) return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'triangle', gain = 0.14, delay = 0 }) {
  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
  }

  vol.gain.setValueAtTime(0.0001, start);
  vol.gain.linearRampToValueAtTime(gain, start + 0.012);
  vol.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playClick() {
  playTone({ freq: 520, endFreq: 760, duration: 0.07, type: 'triangle', gain: 0.1 });
}

export function playSoftHint() {
  playTone({ freq: 310, endFreq: 260, duration: 0.14, type: 'sine', gain: 0.08 });
}

export function playBreak() {
  playTone({ freq: 180, endFreq: 68, duration: 0.18, type: 'sawtooth', gain: 0.16 });
  playTone({ freq: 720, endFreq: 1180, duration: 0.14, type: 'triangle', gain: 0.11, delay: 0.04 });
}

export function playCoin() {
  playTone({ freq: 987.77, duration: 0.08, type: 'sine', gain: 0.12 });
  playTone({ freq: 1318.51, duration: 0.16, type: 'sine', gain: 0.12, delay: 0.07 });
}

export function playSuccess() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone({ freq: n, duration: 0.15, type: 'triangle', gain: 0.13, delay: idx * 0.07 });
  });
}

export function playFever() {
  const notes = [587.33, 739.99, 880, 1174.66];
  notes.forEach((n, idx) => {
    playTone({ freq: n, duration: 0.18, type: 'sawtooth', gain: 0.09, delay: idx * 0.055 });
  });
}

export function playUpgrade() {
  const notes = [440, 554.37, 659.25, 880, 1108.73];
  notes.forEach((n, idx) => {
    playTone({ freq: n, duration: 0.18, type: 'triangle', gain: 0.14, delay: idx * 0.07 });
  });
}

export function playWrong() {
  playTone({ freq: 240, endFreq: 150, duration: 0.18, type: 'sawtooth', gain: 0.12 });
  playTone({ freq: 180, endFreq: 110, duration: 0.22, type: 'triangle', gain: 0.12, delay: 0.08 });
}

export function playGameOver() {
  const notes = [392, 349.23, 311.13, 261.63];
  notes.forEach((n, idx) => {
    playTone({ freq: n, duration: 0.22, type: 'triangle', gain: 0.14, delay: idx * 0.14 });
  });
}

/* ---------------- Train station (stage 1-4) & intro sounds ---------------- */

function playNoise({ duration = 0.3, gain = 0.12, delay = 0, filterFreq = 1800, q = 0.8, sweepTo = null }) {
  const ctx = getContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, start);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, start + duration);
  filter.Q.value = q;
  const vol = ctx.createGain();
  vol.gain.setValueAtTime(0.0001, start);
  vol.gain.linearRampToValueAtTime(gain, start + 0.02);
  vol.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  src.connect(filter);
  filter.connect(vol);
  vol.connect(ctx.destination);
  src.start(start);
  src.stop(start + duration + 0.02);
}

/** Clock hand moving one minute. */
export function playTick() {
  playTone({ freq: 1900, duration: 0.025, type: 'square', gain: 0.035 });
}

/** Two-tone steam whistle "뿌우~". */
export function playWhistle() {
  playTone({ freq: 587, endFreq: 620, duration: 0.55, type: 'sawtooth', gain: 0.06 });
  playTone({ freq: 740, endFreq: 780, duration: 0.55, type: 'triangle', gain: 0.08 });
  playTone({ freq: 587, endFreq: 560, duration: 0.7, type: 'sawtooth', gain: 0.06, delay: 0.62 });
  playTone({ freq: 740, endFreq: 700, duration: 0.7, type: 'triangle', gain: 0.08, delay: 0.62 });
  playNoise({ duration: 1.2, gain: 0.03, filterFreq: 3200, q: 0.6 });
}

/** Steam engine chugging: `count` puffs speeding up. */
export function playChug(count = 6) {
  let t = 0;
  for (let i = 0; i < count; i += 1) {
    playNoise({ duration: 0.16, gain: 0.09, delay: t, filterFreq: 900, q: 1.2, sweepTo: 400 });
    t += Math.max(0.12, 0.34 - i * 0.04);
  }
}

/** Rail piece clicking into place "철컥!". */
export function playClack() {
  playTone({ freq: 220, endFreq: 120, duration: 0.09, type: 'square', gain: 0.1 });
  playNoise({ duration: 0.08, gain: 0.12, filterFreq: 2600, q: 2, delay: 0.01 });
}

/** Intro: heavy impact "쾅!". */
export function playImpact() {
  playTone({ freq: 140, endFreq: 40, duration: 0.45, type: 'sine', gain: 0.28 });
  playNoise({ duration: 0.35, gain: 0.16, filterFreq: 1200, q: 0.5, sweepTo: 200 });
}

/** Intro: rising whoosh before a reveal. */
export function playWhoosh(delay = 0) {
  playNoise({ duration: 0.5, gain: 0.1, filterFreq: 400, q: 1.5, sweepTo: 3800, delay });
}

/** Intro: title fanfare. */
export function playFanfare() {
  const notes = [523.25, 523.25, 523.25, 698.46, 880, 1046.5];
  const times = [0, 0.12, 0.24, 0.38, 0.62, 0.86];
  notes.forEach((n, idx) => {
    playTone({ freq: n, duration: idx === notes.length - 1 ? 0.6 : 0.16, type: 'triangle', gain: 0.14, delay: times[idx] });
    playTone({ freq: n / 2, duration: 0.16, type: 'square', gain: 0.04, delay: times[idx] });
  });
}

/* ---------------- 내 성 짓기 (castle builder) ---------------- */

/** One hammer knock "뚝!" while a castle piece is being built. */
export function playHammer(delay = 0) {
  playTone({ freq: 340, endFreq: 150, duration: 0.07, type: 'square', gain: 0.08, delay });
  playNoise({ duration: 0.06, gain: 0.11, filterFreq: 2200, q: 1.6, delay });
}

/** Piece drops into place: low thump + bright rising chime. */
export function playBuildDone() {
  playTone({ freq: 160, endFreq: 70, duration: 0.25, type: 'sine', gain: 0.22 });
  playNoise({ duration: 0.22, gain: 0.08, filterFreq: 700, q: 0.7, sweepTo: 250 });
  [659.25, 783.99, 987.77, 1318.51].forEach((n, idx) => {
    playTone({ freq: n, duration: 0.16, type: 'triangle', gain: 0.12, delay: 0.12 + idx * 0.07 });
  });
}
