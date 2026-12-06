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
