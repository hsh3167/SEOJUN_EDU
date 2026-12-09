import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { josa, pickOne, rand, shuffle, useLater } from '../kit';
import { playImpact, playWhoosh } from '../../../utils/sound';

/* 1-13 구구단 히어로 리그 — monsters carry products; blast the one that matches
   the cannon's times fact before it lands. */

const MONSTERS = ['👾', '👻', '🐙', '🦖', '🤖', '🐲'];

function makeWave(k) {
  const pool = k < 3 ? [2, 5, 3, 4] : k < 6 ? [2, 3, 4, 5, 6, 7] : [3, 4, 6, 7, 8, 9];
  const a = pickOne(pool);
  const b = k % 4 === 3 ? pickOne([0, 1]) : rand(2, 9);
  const ans = a * b;
  const wrong = new Set();
  const near = [a * (b + 1), a * (b - 1), (a + 1) * b, ans + 1, ans + 2, ans - 1, a + b];
  for (const v of shuffle(near)) if (v >= 0 && v !== ans && wrong.size < 3) wrong.add(v);
  while (wrong.size < 3) wrong.add(ans + rand(3, 9));
  const lanes = shuffle([0, 1, 2, 3]);
  const mons = shuffle([ans, ...wrong]).map((v, i) => ({
    v,
    lane: lanes[i],
    icon: MONSTERS[(k + i) % MONSTERS.length],
    dur: Math.max(7, 12 - k * 0.3) + rand(0, 20) / 10,
  }));
  return { a, b, ans, mons };
}

function ShooterGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const wave = useMemo(() => makeWave(k), [k]);
  const [hitV, setHitV] = useState(null);
  const [gone, setGone] = useState([]);
  const [shot, setShot] = useState(null);
  const [over, setOver] = useState(false);

  const next = () => {
    setK((x) => x + 1);
    setHitV(null);
    setGone([]);
    setShot(null);
    setOver(false);
  };

  const fire = (m, e) => {
    if (over || gone.includes(m.v)) return;
    playWhoosh();
    setShot({ lane: m.lane, key: Date.now() });
    if (m.v === wave.ans) {
      setOver(true);
      playImpact();
      setHitV(m.v);
      api.hit(e.currentTarget, `${wave.a} × ${wave.b} = ${wave.ans}! ${wave.b <= 1 ? (wave.b === 0 ? '어떤 수에 0을 곱하면 0!' : '1을 곱하면 그 수 그대로!') : `${wave.a}단을 외워요.`}`);
      later(next, 1300);
    } else {
      setGone((g) => [...g, m.v]);
      const tip =
        wave.b === 0
          ? '어떤 수든 0을 곱하면 0이에요!'
          : wave.b === 1
            ? `1을 곱하면 그 수 그대로, ${wave.a}예요!`
            : `${wave.a}단을 뛰어 세요: ${Array.from({ length: wave.b - 1 }, (_, i) => wave.a * (i + 1)).join(', ')}, 그다음은?`;
      api.miss(`${josa(String(m.v), '은/는')} 아니에요! ${tip}`);
    }
  };

  const landed = (m) => {
    if (over || m.v !== wave.ans) return;
    setOver(true);
    api.miss(`괴물이 내려왔어요! ${wave.a} × ${wave.b} = ${josa(String(wave.ans), '이에요/예요')}.`);
    later(next, 2200);
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-gradient-to-b from-indigo-900 via-violet-800 to-fuchsia-700 overflow-hidden">
      {/* stars */}
      <div className="absolute inset-0 opacity-50 bg-[radial-gradient(circle,#fff_1px,transparent_1.5px)] bg-[length:38px_38px]" />
      <div className="relative flex-1 min-h-0 grid grid-cols-4">
        {[0, 1, 2, 3].map((l) => (
          <div key={l} className="relative border-r border-white/10 last:border-r-0">
            {shot?.lane === l && (
              <motion.div
                key={shot.key}
                initial={{ bottom: 0, opacity: 1 }}
                animate={{ bottom: '100%', opacity: 0.2 }}
                transition={{ duration: 0.35 }}
                className="absolute left-1/2 -translate-x-1/2 w-3 h-10 rounded-full bg-yellow-300 shadow-[0_0_16px_#fde047]"
              />
            )}
          </div>
        ))}
        {wave.mons.map((m) => {
          const dead = hitV === m.v;
          const miss = gone.includes(m.v);
          return (
            <motion.button
              type="button"
              key={`${k}-${m.v}`}
              onClick={(e) => fire(m, e)}
              initial={{ top: '-22%' }}
              animate={dead ? { scale: [1, 1.5, 0], rotate: 180 } : miss ? { opacity: 0.25 } : over ? {} : { top: '78%' }}
              transition={dead || miss ? { duration: 0.4 } : { duration: m.dur, ease: 'linear' }}
              onAnimationComplete={() => !dead && !miss && landed(m)}
              style={{ left: `${m.lane * 25 + 3}%` }}
              className="absolute w-[19%] flex flex-col items-center cursor-pointer"
            >
              <span className="text-5xl md:text-6xl">{dead ? '💥' : m.icon}</span>
              <span
                className={`-mt-1 rounded-xl border-[3px] border-slate-900 px-3 font-game text-3xl md:text-4xl text-slate-950 ${
                  gone.length >= 2 && m.v === wave.ans && !over ? 'bg-yellow-200 ring-8 ring-yellow-300 animate-pulse' : 'bg-white'
                }`}
              >
                {m.v}
              </span>
            </motion.button>
          );
        })}
      </div>
      {/* cannon */}
      <div className="relative z-10 h-24 shrink-0 bg-slate-900/70 border-t-4 border-yellow-300 flex items-center justify-center gap-4">
        <span className="text-5xl">🦸</span>
        <div className="rounded-2xl border-[3px] border-slate-900 bg-yellow-300 px-6 py-1 font-game text-4xl md:text-5xl text-slate-950 shadow-[0_5px_0_#0f172a]">
          {wave.a} × {wave.b} = ?
        </div>
        <span className="text-white font-black text-sm md:text-base max-w-[9rem] leading-tight">정답 괴물을 눌러서 쏴요!</span>
      </div>
    </div>
  );
}

export const game = {
  hero: '🦸',
  story: '구구단 괴물들이 하늘에서 내려와요! 대포에 적힌 곱셈의 답을 가진 괴물을 맞혀서 마을을 지켜요.',
  howTo: [
    ['✖️', '대포의 곱셈을 봐요'],
    ['👾', '답을 가진 괴물을 눌러요'],
    ['🛡️', '내려오기 전에 빨리!'],
  ],
  goal: 14,
  Game: ShooterGame,
};

export default function TimesShooter(props) {
  return <ArcadeShell {...props} game={game} />;
}
