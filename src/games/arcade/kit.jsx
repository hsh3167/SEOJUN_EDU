import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { playTick } from '../../utils/sound';
import AssetImage from '../../components/AssetImage';

export { josa, pickOne, rand, sample, shuffle } from '../quest/q';

const JIHO_ART = { idle: 'characters/jiho_idle.png', happy: 'characters/jiho_happy.png', surprised: 'characters/jiho_surprised.png' };

/** Jiho, the player, as a round face: mood is idle, happy or surprised. */
export function JihoFace({ mood = 'idle', className = 'w-14 h-14' }) {
  return (
    <div className={`relative shrink-0 rounded-full border-[3px] border-slate-900 bg-[#FBD000] overflow-hidden shadow-[0_3px_0_#0f172a] ${className}`}>
      <AssetImage
        src={JIHO_ART[mood] || JIHO_ART.idle}
        fallbackSrc={JIHO_ART.idle}
        variant="card"
        label="지호"
        accentColor="#34d399"
        className="w-full h-full rounded-full object-cover object-top"
        chibiClassName="absolute left-1/2 top-0 w-[170%] max-w-none h-auto -translate-x-1/2"
        chibiAlign="center"
      />
    </div>
  );
}

/** A screen point as a fake element, so api.hit can spark at a spot in a moving scene. */
export function pointEl(x, y) {
  return { getBoundingClientRect: () => ({ left: x, top: y, width: 0, height: 0 }) };
}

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

/** Boss portrait with HP bar and an attack-charge bar (charge counts down). */
export function BossBar({ face, name, hp, max, charge, chargeMax, anim, chargeLabel = '⚡ 보스 공격 준비' }) {
  return (
    <div className="flex items-center gap-3">
      <motion.div
        animate={anim === 'hit' ? { x: [0, 14, -14, 8, 0], filter: ['brightness(1)', 'brightness(2.5)', 'brightness(1)'] } : anim === 'hurt' ? { scale: [1, 1.3, 1] } : { y: [0, -6, 0] }}
        transition={anim ? { duration: 0.5 } : { duration: 2, repeat: Infinity }}
        className="text-6xl md:text-7xl"
      >
        {face}
      </motion.div>
      <div className="flex-1">
        <div className="flex items-center justify-between text-white font-black text-sm">
          <span>{name}</span>
          <span>
            HP {hp} / {max}
          </span>
        </div>
        <div className="h-5 rounded-full border-[3px] border-slate-900 bg-slate-700 overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-red-500 to-orange-400" animate={{ width: `${(hp / max) * 100}%` }} />
        </div>
        {chargeMax ? (
          <div className="mt-1 flex items-center gap-2 text-xs font-black text-amber-200">
            {chargeLabel}
            <div className="flex-1 h-2.5 rounded-full bg-slate-700 overflow-hidden">
              <div className="h-full bg-amber-400 transition-[width] duration-100" style={{ width: `${(1 - charge / chargeMax) * 100}%` }} />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Answer buttons; options in `bad` are greyed out after a wrong pick. */
export function OptionGrid({ opts, bad = [], onPick, cols = 3, className = '', big = false }) {
  const colCls = cols === 2 ? 'md:grid-cols-2' : cols === 4 ? 'grid-cols-2 md:grid-cols-4' : 'md:grid-cols-3';
  return (
    <div className={`grid gap-2 ${colCls} ${className}`}>
      {opts.map((o) => (
        <button
          key={o}
          type="button"
          onClick={(e) => onPick(o, e)}
          className={`mario-btn ${big ? 'min-h-[76px] font-game text-xl md:text-2xl' : 'min-h-[60px] text-base md:text-lg font-black'} rounded-2xl px-3 leading-snug cursor-pointer
            ${bad.includes(o) ? 'bg-slate-300 text-slate-500' : 'bg-white text-slate-900'}`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
