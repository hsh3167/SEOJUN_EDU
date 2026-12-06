import { useEffect, useRef } from 'react';
import { useAcademyStore } from '../store/useAcademyStore';

/**
 * Korean read-aloud using the browser's built-in speechSynthesis
 * (works offline on Galaxy Tab Chrome / Samsung Internet with the Samsung or Google TTS engine).
 */

let koVoice = null;

function pickVoice() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  const ko = voices.filter((v) => /^ko(-|_|$)/i.test(v.lang));
  koVoice =
    ko.find((v) => /google/i.test(v.name)) ||
    ko.find((v) => /samsung/i.test(v.name)) ||
    ko.find((v) => v.localService) ||
    ko[0] ||
    null;
  return koVoice;
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  pickVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** Does the word, as read aloud in Korean, end in a final consonant (받침)? */
function endsWithBatchim(word) {
  const w = word.trim();
  if (/\d$/.test(w)) {
    const n = Number(w.match(/\d+$/)[0]);
    if (n === 0) return true; // 영
    const d = n % 10;
    if (d === 0) return true; // 십·백·천·만
    return [1, 3, 6, 7, 8].includes(d); // 일 삼 육 칠 팔
  }
  const code = w.charCodeAt(w.length - 1);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0;
  return false;
}

/** "267 = ?" -> "267은 얼마일까요?", "9 × 3 = 27" -> "9 곱하기 3은 27" */
function readEquals(text) {
  return text.replace(/(\S+)\s*=\s*(\?)?/g, (_, prev, q) => {
    const josa = endsWithBatchim(prev) ? '은' : '는';
    return `${prev}${josa} ${q ? '얼마일까요?' : ''}`;
  });
}

/** Turns on-screen game text into something that sounds natural when read aloud. */
export function toSpeakable(raw) {
  if (!raw) return '';
  const text = String(raw)
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, ' ')
    .replace(/\[([^\]]+)\]/g, '$1') // [10블록 쪼개기] -> 10블록 쪼개기
    .replace(/(\d)\s*cm\b/gi, '$1 센티미터')
    .replace(/(\d)\s*m\b/g, '$1 미터')
    .replace(/(\d)\s*×\s*/g, '$1 곱하기 ')
    .replace(/×/g, ' 곱하기 ')
    .replace(/□/g, ' 네모 ')
    .replace(/(\d)\s+-\s+(\d)/g, '$1 빼기 $2') // "484 - 267", but not stage codes like "1-3"
    .replace(/(\d)\s*\+\s*(\d)/g, '$1 더하기 $2')
    .replace(/\+\s*(\d)/g, '플러스 $1')
    .replace(/(\d+)\s*\/\s*(\d+)/g, '$2 중에 $1');
  return readEquals(text)
    .replace(/[~·•→↙↘⇒▶◀👇“”"'`*_#|<>{}]/g, ' ')
    .replace(/!{2,}/g, '!')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Speaks text if the voice option is on. A new line interrupts the previous one
 * so the narration always matches what is on screen.
 */
export function speak(text, { force = false, rate = 1.02, pitch = 1.08 } = {}) {
  if (!isSpeechSupported()) return;
  if (!force && !useAcademyStore.getState().voiceEnabled) return;
  const line = toSpeakable(text);
  if (!line) return;

  const synth = window.speechSynthesis;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(line);
  utter.lang = 'ko-KR';
  const voice = koVoice || pickVoice();
  if (voice) utter.voice = voice;
  utter.rate = rate;
  utter.pitch = pitch;
  // Chrome sometimes drops an utterance queued in the same tick as cancel().
  setTimeout(() => synth.speak(utter), 40);
}

export function stopSpeaking() {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}

/**
 * Tutorials: reads the heading of the step that is on screen each time `step` changes.
 * The tutorial root carries `data-tutorial`; we wait for the page-flip animation.
 */
export function useSpeakTutorialStep(step) {
  useEffect(() => {
    const t = setTimeout(() => {
      const root = document.querySelector('[data-tutorial]');
      const headings = root ? root.querySelectorAll('main h2') : [];
      const heading = headings[headings.length - 1];
      if (heading?.innerText) speak(heading.innerText);
    }, 550);
    return () => clearTimeout(t);
  }, [step]);

  useEffect(() => () => stopSpeaking(), []);
}

/**
 * Reads `text` aloud whenever it changes (and once on mount).
 * `delay` lets a typewriter or entrance animation start first.
 */
export function useSpeakOnChange(text, { enabled = true, delay = 250 } = {}) {
  const lastRef = useRef(null);
  useEffect(() => {
    if (!text) {
      lastRef.current = null; // so the same message can be read again next time it appears
      return undefined;
    }
    if (!enabled || text === lastRef.current) return undefined;
    lastRef.current = text;
    const t = setTimeout(() => speak(text), delay);
    return () => clearTimeout(t);
  }, [text, enabled, delay]);

  useEffect(() => () => stopSpeaking(), []);
}
