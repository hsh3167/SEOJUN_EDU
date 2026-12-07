import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { playTick } from '../../utils/sound';

export { josa, pickOne, rand, sample, shuffle } from '../quest/q';

/**
 * Countdown for one round. Restarts when `roundKey` changes, pauses while
 * `running` is false, and calls `onExpire` once when time is up.
 * Returns the time left in seconds (fractional).
 */
export function useCountdown(seconds, { roundKey, running = true, onExpire, tick = true }) {
  const [left, setLeft] = useState(seconds);
  const expireRef = useRef(onExpire);
  expireRef.current = onExpire;

  useEffect(() => {
    setLeft(seconds);
  }, [roundKey, seconds]);

  useEffect(() => {
    if (!running) return undefined;
    let last = performance.now();
    let lastWhole = Math.ceil(seconds);
    let fired = false;
    const id = setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      setLeft((l) => {
        const n = Math.max(0, l - dt);
        const whole = Math.ceil(n);
        if (tick && whole < lastWhole && whole <= 3 && whole > 0) playTick();
        lastWhole = whole;
        if (n <= 0 && !fired) {
          fired = true;
          setTimeout(() => expireRef.current?.(), 0);
        }
        return n;
      });
    }, 100);
    return () => clearInterval(id);
  }, [running, roundKey, seconds, tick]);

  return left;
}

export function TimerBar({ left, total, className = '' }) {
  const f = Math.max(0, Math.min(1, left / total));
  const color = f > 0.5 ? '#22B14C' : f > 0.25 ? '#F59E0B' : '#E52521';
  return (
    <div className={`h-3 rounded-full border-2 border-slate-900 bg-white overflow-hidden ${className}`}>
      <div className="h-full transition-[width] duration-100 ease-linear" style={{ width: `${f * 100}%`, backgroundColor: color }} />
    </div>
  );
}

/** Big prompt card shown at the top of a game scene. */
export function Prompt({ children, sub }) {
  return (
    <motion.div
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="rounded-2xl border-[3px] border-slate-900 bg-white px-4 py-2 text-center shadow-[0_4px_0_#0f172a]"
    >
      <div className="font-game text-2xl md:text-3xl text-slate-950 leading-tight">{children}</div>
      {sub && <div className="text-sm md:text-base font-black text-slate-600">{sub}</div>}
    </motion.div>
  );
}

/** Shake animation props for a wrong pick. */
export const shake = { x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } };

/** Calls fn after ms, cancelled on unmount. */
export function useLater() {
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  };
}

/** requestAnimationFrame loop while `running`; fn gets dt in seconds. */
export function useFrame(fn, running = true) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!running) return undefined;
    let raf;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ref.current(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}

/** Korean reading of a number up to 9999 (e.g. 2035 → 이천삼십오). */
export function readKo(n) {
  const d = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const units = [['천', 1000], ['백', 100], ['십', 10]];
  let s = '';
  let r = n;
  for (const [u, v] of units) {
    const q = Math.floor(r / v);
    if (q) s += (q === 1 ? '' : d[q]) + u;
    r %= v;
  }
  return s + d[r] || '영';
}
