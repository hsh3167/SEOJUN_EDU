import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { josa, pickOne, rand, shuffle, useLater } from '../kit';
import { playClick, playWhistle } from '../../../utils/sound';

/* 1-7 □ 탐정 사무소 — the number thief runs past; catch the one who is □. */

const THIEVES = ['🦝', '🦊', '🐺', '🐱', '🐭', '🦨'];

function borrowPair() {
  const a = rand(3, 9) * 10 + rand(0, 8);
  const b = rand(1, Math.floor(a / 10) - 1) * 10 + rand((a % 10) + 1, 9);
  return [a, b];
}

function makeCase(k) {
  const [a, b] = borrowPair();
  const c = a - b;
  const kind = k < 2 ? 'sub' : pickOne(['sub', 'boxAdd', 'boxSub', 'boxFirst', 'addBox']);
  switch (kind) {
    case 'boxAdd':
      return { text: `□ + ${b} = ${a}`, hint: `□ = ${a} − ${b}`, answer: c, why: `${a} − ${b} = ${josa(String(c), '이니까/니까')} □는 ${c}!` };
    case 'addBox':
      return { text: `${c} + □ = ${a}`, hint: `□ = ${a} − ${c}`, answer: b, why: `${a} − ${c} = ${josa(String(b), '이니까/니까')} □는 ${b}!` };
    case 'boxSub':
      return { text: `${a} − □ = ${c}`, hint: `□ = ${a} − ${c}`, answer: b, why: `${a} − ${c} = ${josa(String(b), '이니까/니까')} □는 ${b}!` };
    case 'boxFirst':
      return { text: `□ − ${b} = ${c}`, hint: `□ = ${c} + ${b}`, answer: a, why: `${c} + ${b} = ${josa(String(a), '이니까/니까')} □는 ${a}!` };
    default:
      return { text: `${a} − ${b} = □`, hint: `일의 자리 ${a % 10}에서 ${josa(String(b % 10), "을/를")} 못 빼요 → 받아내림! ${10 + (a % 10)} − ${b % 10}`, answer: c, why: `일의 자리에서 뺄 수 없으면 십의 자리에서 10을 받아내려요. 답은 ${c}!` };
  }
}

function makeRound(k) {
  const cs = makeCase(k);
  const wrong = new Set();
  const near = [cs.answer + 10, cs.answer - 10, cs.answer + 2, cs.answer - 2, cs.answer + 1, cs.answer + 20];
  for (const v of shuffle(near)) if (v > 0 && v !== cs.answer && wrong.size < 2) wrong.add(v);
  const lanes = shuffle([0, 1, 2]);
  const runners = shuffle([cs.answer, ...wrong]).map((v, i) => ({
    v,
    lane: lanes[i],
    who: THIEVES[(k * 3 + i) % THIEVES.length],
    dur: rand(70, 95) / 10 + (v === cs.answer ? 1.5 : 0),
    delay: i * 0.6,
  }));
  return { ...cs, runners };
}

function ChaseGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const round = useMemo(() => makeRound(k), [k]);
  const [state, setState] = useState('run');
  const [caught, setCaught] = useState(null);
  const [wrongs, setWrongs] = useState([]);

  const next = () => {
    setK((x) => x + 1);
    setState('run');
    setCaught(null);
    setWrongs([]);
  };

  const escaped = (r) => {
    if (state !== 'run' || r.v !== round.answer) return;
    setState('miss');
    api.miss(`범인이 도망갔어요! □는 ${josa(String(round.answer), '이었어요/였어요')}. ${round.why}`);
    later(next, 2600);
  };

  const tap = (r, e) => {
    if (state !== 'run' || wrongs.includes(r.v)) return;
    playClick();
    if (r.v === round.answer) {
      playWhistle();
      setCaught(r.v);
      setState('caught');
      api.hit(e.currentTarget, `잡았다! ${round.why}`);
      later(next, 2200);
    } else {
      setWrongs((w) => [...w, r.v]);
      api.miss(`${josa(String(r.v), '은/는')} 범인이 아니에요! 수배 전단의 단서를 봐요: ${round.hint}.`);
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-slate-200 to-stone-300 overflow-hidden">
      <div className="flex items-center justify-center gap-3">
        <div className="rotate-[-2deg] rounded-xl border-[3px] border-slate-900 bg-amber-100 px-5 py-2 text-center shadow-[0_5px_0_#0f172a]">
          <div className="text-xs font-black text-red-700 tracking-widest">WANTED · 수배</div>
          <div className="font-game text-3xl md:text-4xl text-slate-950">{round.text}</div>
          {wrongs.length ? (
            <motion.div initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="text-sm md:text-base font-black text-[#E52521]">
              🔍 단서: {round.hint}
            </motion.div>
          ) : (
            <div className="text-sm font-black text-slate-600">□ 번호표를 단 범인을 잡아요!</div>
          )}
        </div>
        <div className="text-5xl">🕵️</div>
      </div>

      <div className="relative flex-1 min-h-0 grid grid-rows-3">
        {[0, 1, 2].map((lane) => (
          <div key={lane} className="relative border-b-4 border-dashed border-stone-400/70" />
        ))}
        {round.runners.map((r) => {
          const done = caught === r.v;
          const bad = wrongs.includes(r.v);
          return (
            <motion.button
              type="button"
              key={`${k}-${r.v}`}
              onClick={(e) => tap(r, e)}
              initial={{ left: '-18%' }}
              animate={state === 'run' && !bad ? { left: '105%' } : bad ? { left: '-25%', opacity: 0.4 } : {}}
              transition={state === 'run' && !bad ? { duration: r.dur, delay: r.delay, ease: 'linear' } : { duration: 0.6 }}
              onAnimationComplete={() => escaped(r)}
              style={{ top: `${r.lane * 33.3 + 2}%` }}
              className="absolute h-[30%] flex items-center gap-1 cursor-pointer"
            >
              <motion.span
                animate={state === 'run' && !bad ? { y: [0, -8, 0] } : {}}
                transition={{ duration: 0.35, repeat: Infinity }}
                className="text-5xl md:text-6xl"
              >
                {done ? '😵' : r.who}
              </motion.span>
              <span
                className={`rounded-xl border-[3px] border-slate-900 px-3 py-1 font-game text-3xl md:text-4xl shadow-[0_4px_0_#0f172a] ${
                  done ? 'bg-[#22B14C] text-white' : bad ? 'bg-slate-300 text-slate-500 line-through' : 'bg-white text-slate-950'
                }`}
              >
                {r.v}
              </span>
              {done && <span className="text-4xl">🚓</span>}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export const game = {
  hero: '🕵️',
  story: '숫자 도둑들이 달아나요! 수배 전단의 □에 들어갈 수를 단 진짜 범인을 잡아요.',
  howTo: [
    ['📜', '수배 전단의 식을 봐요'],
    ['🧮', '□에 들어갈 수를 구해요'],
    ['👆', '그 수를 단 범인을 눌러요'],
  ],
  goal: 8,
  Game: ChaseGame,
};

export default function UnknownChase(props) {
  return <ArcadeShell {...props} game={game} />;
}
