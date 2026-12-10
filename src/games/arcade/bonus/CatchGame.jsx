import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { JihoFace, josa, pickOne, pointEl, useFrame, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/**
 * Bonus action engine: things fall from the sky and Jiho runs with a basket.
 * Catch only what the round asks for; a wrong catch is a mistake, a missed
 * good one just falls away. Every `perRound` catches the rule changes.
 *
 * rounds: [{ title, prompt, bg, good: [[emoji, name]], bad?: [[emoji, name]], why?(name) }]
 *   bad defaults to the other rounds' good items.
 * Drag (or touch) anywhere in the field to move, or use the ◀ ▶ buttons / arrow keys.
 */

const PLAYER_Y = 0.86; // basket line, as a fraction of the field height
const REACH = 0.11; // half the basket width, as a fraction of the field width

export function makeCatchGame({ rounds, perRound = 3, startFall = 3.4, endFall = 2.3, goodShare = 0.55 }) {
  const goal = rounds.length * perRound;
  const badOf = (i) =>
    rounds[i].bad || rounds.flatMap((r, j) => (j === i ? [] : r.good)).filter(([, n]) => !rounds[i].good.some(([, g]) => g === n));

  function CatchGame({ api }) {
    const fieldRef = useRef(null);
    const later = useLater();
    const sim = useRef({ items: [], x: 0.5, target: 0.5, spawnIn: 0.6, uid: 0, hold: 0, caught: 0, round: 0, paused: false });
    const [, setFrame] = useState(0);
    const [round, setRound] = useState(0);
    const [mood, setMood] = useState('idle');
    const [flash, setFlash] = useState(null);
    const [title, setTitle] = useState({ key: 0, text: rounds[0].title });

    const r = rounds[round];

    useEffect(() => {
      const key = (e) => {
        if (e.key === 'ArrowLeft') sim.current.hold = -1;
        if (e.key === 'ArrowRight') sim.current.hold = 1;
      };
      const up = (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') sim.current.hold = 0;
      };
      window.addEventListener('keydown', key);
      window.addEventListener('keyup', up);
      return () => {
        window.removeEventListener('keydown', key);
        window.removeEventListener('keyup', up);
      };
    }, []);

    const nextRound = () => {
      const s = sim.current;
      s.round += 1;
      s.caught = 0;
      s.items = [];
      s.paused = true;
      s.spawnIn = 1.2;
      setRound(s.round);
      setTitle({ key: Date.now(), text: rounds[s.round].title });
      playWhoosh();
      api.say(rounds[s.round].prompt, 'info');
      later(() => {
        s.paused = false;
      }, 1300);
    };

    const screenPoint = (fx, fy) => {
      const rect = fieldRef.current?.getBoundingClientRect();
      return rect ? pointEl(rect.left + fx * rect.width, rect.top + fy * rect.height) : null;
    };

    useFrame((dt) => {
      const s = sim.current;
      if (s.paused) return;
      // move toward the finger, or by the held button
      if (s.hold) s.target = Math.max(0.06, Math.min(0.94, s.target + s.hold * 1.4 * dt));
      const d = s.target - s.x;
      s.x += Math.sign(d) * Math.min(Math.abs(d), 2.4 * dt);

      const progress = Math.min(1, api.hits / Math.max(1, goal - 1));
      const fall = startFall + (endFall - startFall) * progress;
      s.spawnIn -= dt;
      if (s.spawnIn <= 0 && s.items.length < 5) {
        const good = Math.random() < goodShare;
        const pool = good ? rounds[s.round].good : badOf(s.round);
        const [emoji, name] = pickOne(pool);
        let x = 0.08 + Math.random() * 0.84;
        // keep new drops apart from the ones still high up
        for (let tries = 0; tries < 6 && s.items.some((it) => it.y < 0.3 && Math.abs(it.x - x) < 0.16); tries += 1) {
          x = 0.08 + Math.random() * 0.84;
        }
        s.items.push({ id: (s.uid += 1), emoji, name, good, x, y: -0.08, vy: 1 / fall, wob: Math.random() * 6 });
        s.spawnIn = 0.75 + Math.random() * 0.45 - progress * 0.25;
      }

      const keep = [];
      for (const it of s.items) {
        it.y += it.vy * dt;
        const inBasket = it.y >= PLAYER_Y - 0.05 && it.y <= PLAYER_Y + 0.04 && Math.abs(it.x - s.x) < REACH;
        if (inBasket) {
          const pt = screenPoint(it.x, PLAYER_Y - 0.06);
          if (it.good) {
            s.caught += 1;
            setMood('happy');
            api.hit(pt, `${josa(it.name, '을/를')} 담았어요!`);
            setFlash({ key: it.id, text: '+', good: true });
            if (s.caught >= perRound && s.round < rounds.length - 1) later(nextRound, 500);
          } else {
            setMood('surprised');
            const why = rounds[s.round].why ? rounds[s.round].why(it.name) : `${josa(it.name, '은/는')} ${rounds[s.round].title}에 맞지 않아요!`;
            api.miss(`앗! ${why}`);
            setFlash({ key: it.id, text: '✖', good: false });
          }
          later(() => setMood('idle'), 700);
          continue;
        }
        if (it.y < 1.08) keep.push(it);
      }
      s.items = keep;
      setFrame((f) => (f + 1) % 1000000);
    }, !api.done);

    const steer = (e) => {
      const rect = fieldRef.current?.getBoundingClientRect();
      if (!rect) return;
      sim.current.target = Math.max(0.06, Math.min(0.94, (e.clientX - rect.left) / rect.width));
    };

    const s = sim.current;
    return (
      <div className={`absolute inset-0 flex flex-col bg-gradient-to-b ${r.bg || 'from-sky-200 to-emerald-100'}`}>
        <div className="shrink-0 px-3 pt-2 flex items-center gap-2">
          <motion.span
            key={title.key}
            initial={{ scale: 1.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            className="shrink-0 rounded-2xl border-[3px] border-slate-900 bg-[#FBD000] px-3 py-1 font-game text-lg text-slate-950 shadow-[0_3px_0_#0f172a]"
          >
            {title.text}
          </motion.span>
          <div className="flex-1 min-w-0 rounded-2xl border-[3px] border-slate-900 bg-white px-3 py-1 font-black text-sm md:text-base text-slate-900 leading-snug shadow-[0_3px_0_#0f172a]">
            {r.prompt}
          </div>
          <span className="shrink-0 hidden sm:flex items-center gap-0.5 rounded-xl border-2 border-slate-900 bg-white/90 px-2 py-1 text-lg">
            {r.good.slice(0, 4).map(([em]) => (
              <span key={em}>{em}</span>
            ))}
          </span>
        </div>

        <div
          ref={fieldRef}
          onPointerDown={steer}
          onPointerMove={(e) => (e.buttons || e.pointerType === 'touch') && steer(e)}
          className="relative flex-1 min-h-0 touch-none select-none cursor-pointer overflow-hidden"
        >
          <div className="absolute inset-x-0 bottom-0 h-[10%] bg-[#22B14C] border-t-[3px] border-slate-900" />
          {s.items.map((it) => (
            <div
              key={it.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
              style={{ left: `${it.x * 100}%`, top: `${it.y * 100}%`, transform: `translate(-50%, -50%) rotate(${Math.sin(it.y * 9 + it.wob) * 12}deg)` }}
            >
              <span className="text-4xl md:text-5xl leading-none drop-shadow-[0_3px_0_rgba(15,23,42,0.35)]">{it.emoji}</span>
              <span className="mt-0.5 rounded-md bg-white/85 border border-slate-900/40 px-1 text-[11px] md:text-xs font-black text-slate-800 whitespace-nowrap">
                {it.name}
              </span>
            </div>
          ))}

          <div
            className="absolute flex flex-col items-center pointer-events-none"
            style={{ left: `${s.x * 100}%`, top: `${PLAYER_Y * 100}%`, transform: 'translate(-50%, -62%)' }}
          >
            <AnimatePresence>
              {flash && (
                <motion.span
                  key={flash.key}
                  initial={{ y: 0, opacity: 1, scale: 0.6 }}
                  animate={{ y: -46, opacity: 0, scale: 1.4 }}
                  transition={{ duration: 0.7 }}
                  className={`absolute -top-6 font-game text-3xl ${flash.good ? 'text-[#22B14C]' : 'text-[#E52521]'}`}
                >
                  {flash.text}
                </motion.span>
              )}
            </AnimatePresence>
            <motion.div animate={mood === 'surprised' ? { rotate: [0, -12, 12, 0] } : { y: [0, -3, 0] }} transition={{ duration: mood === 'surprised' ? 0.4 : 0.5, repeat: mood === 'surprised' ? 0 : Infinity }}>
              <JihoFace mood={mood} className="w-12 h-12 md:w-14 md:h-14" />
            </motion.div>
            <span className="-mt-2 text-5xl md:text-6xl leading-none">🧺</span>
          </div>
        </div>

        <div className="shrink-0 flex items-center justify-between gap-2 px-3 pb-2 pt-1">
          {[
            [-1, '◀'],
            [1, '▶'],
          ].map(([dir, label]) => (
            <button
              key={label}
              type="button"
              aria-label={dir < 0 ? '왼쪽으로' : '오른쪽으로'}
              onPointerDown={() => {
                playClick();
                sim.current.hold = dir;
              }}
              onPointerUp={() => (sim.current.hold = 0)}
              onPointerLeave={() => (sim.current.hold = 0)}
              onClick={() => {
                sim.current.target = Math.max(0.06, Math.min(0.94, sim.current.x + dir * 0.18));
              }}
              className="mario-btn min-h-[52px] w-24 rounded-2xl bg-white font-game text-2xl text-slate-900 cursor-pointer touch-none"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return { goal, Game: CatchGame };
}
