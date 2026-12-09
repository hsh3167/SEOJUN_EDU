import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, josa, pickOne, rand, shuffle, useFrame, useLater } from '../kit';
import { playClick, playTick } from '../../../utils/sound';

/* 1-9 자로 재는 히어로 공방 — hold to stretch the caterpillar to the right length,
   and read lengths that do not start at 0. */

const MAX_CM = 15;
const SPEED = 1.8; // cm per second while held

const THINGS = [
  ['✏️', '연필'],
  ['🖍️', '크레파스'],
  ['🔑', '열쇠'],
  ['🥕', '당근'],
  ['🐛', '애벌레'],
  ['🧦', '양말'],
];

// lengths are dealt from a shuffled deck so the same one does not keep coming back
let targets = [];
function nextTarget() {
  if (!targets.length) targets = shuffle(Array.from({ length: 10 }, (_, i) => i + 3));
  return targets.pop();
}

function makeRound(k) {
  if (k % 3 === 2) {
    const start = rand(1, 5);
    const len = rand(3, 8);
    const [icon, name] = pickOne(THINGS);
    const opts = shuffle([len, start + len, len + 1].filter((v, i, a) => a.indexOf(v) === i));
    while (opts.length < 3) opts.push(len + opts.length + 1);
    return { kind: 'read', start, len, icon, name, opts: shuffle(opts) };
  }
  return { kind: 'stretch', target: nextTarget() };
}

function Ruler({ children, highlight }) {
  return (
    <div className="relative w-full">
      {children}
      <div className="relative h-16 rounded-lg border-[3px] border-slate-900 bg-yellow-200">
        {Array.from({ length: MAX_CM * 10 + 1 }, (_, i) => {
          const big = i % 10 === 0;
          const mid = i % 5 === 0;
          return (
            <span
              key={i}
              className="absolute top-0 w-px bg-slate-900"
              style={{ left: `${(i / (MAX_CM * 10)) * 100}%`, height: big ? 22 : mid ? 14 : 8 }}
            />
          );
        })}
        {Array.from({ length: MAX_CM + 1 }, (_, i) => (
          <span
            key={i}
            className={`absolute bottom-1 -translate-x-1/2 font-game text-sm md:text-lg ${highlight === i ? 'text-[#E52521]' : 'text-slate-900'}`}
            style={{ left: `${(i / MAX_CM) * 100}%` }}
          >
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}

function WormGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const [round, setRound] = useState(() => makeRound(0));
  const [len, setLen] = useState(0);
  const [holding, setHolding] = useState(false);
  const [state, setState] = useState('play');
  const lenRef = useRef(0);
  const cmRef = useRef(0);
  const [counting, setCounting] = useState(false);
  const startRef = useRef(0);
  // length comes from how long the button is held, not from frame count
  const heldLen = () => Math.min(MAX_CM, ((performance.now() - startRef.current) / 1000) * SPEED);

  useFrame(() => {
    lenRef.current = heldLen();
    setLen(lenRef.current);
    const cm = Math.floor(lenRef.current);
    if (cm !== cmRef.current) {
      cmRef.current = cm;
      playTick();
    }
    if (lenRef.current >= MAX_CM) release();
  }, holding);

  const next = () => {
    const n = k + 1;
    setK(n);
    setRound(makeRound(n));
    lenRef.current = 0;
    setLen(0);
    setCounting(false);
    setState('play');
  };

  const press = () => {
    if (state !== 'play' || round.kind !== 'stretch') return;
    lenRef.current = 0;
    cmRef.current = 0;
    startRef.current = performance.now();
    setLen(0);
    setHolding(true);
  };

  function release() {
    if (!holding) return;
    setHolding(false);
    const got = Math.round(heldLen());
    lenRef.current = got;
    setLen(got);
    if (got === round.target) {
      setState('done');
      api.hit(null, `딱 ${got}cm! 1cm가 ${got}번이에요.`);
      later(next, 1700);
    } else {
      api.miss(`${got}cm예요. ${got < round.target ? `${round.target - got}cm 모자라요` : `${got - round.target}cm 넘었어요`}. 다시 눌러서 늘려 봐요!`);
    }
  }

  const pickRead = (v, e) => {
    if (state !== 'play') return;
    playClick();
    if (v === round.len) {
      setState('done');
      api.hit(e.currentTarget, `${round.start}에서 ${round.start + round.len}까지 1cm가 ${round.len}번 → ${round.len}cm!`);
      later(next, 1900);
    } else {
      setCounting(true);
      api.miss(v === round.start + round.len ? '끝 눈금만 읽으면 안 돼요! 0이 아닌 곳에서 시작했어요. 1cm가 몇 번인지 세어요.' : '눈금 한 칸이 1cm예요. 시작부터 끝까지 세어 봐요.');
    }
  };

  const pct = (cm) => `${(cm / MAX_CM) * 100}%`;

  return (
    <div
      className="absolute inset-0 flex flex-col p-3 md:p-5 gap-3 bg-gradient-to-b from-lime-100 to-emerald-100 select-none"
      onPointerUp={release}
      onPointerLeave={release}
    >
      <Prompt sub={round.kind === 'stretch' ? '버튼을 꾹 누르고 있다가 알맞을 때 손을 떼요' : `${round.name}의 길이는 몇 cm?`}>
        {round.kind === 'stretch' ? `🐛 애벌레를 ${round.target}cm 만큼 늘려요!` : `📏 ${round.icon} ${josa(String(round.name), '은/는')} 몇 cm일까요?`}
      </Prompt>

      <div className="flex-1 min-h-0 flex flex-col justify-center px-2 md:px-6">
        <Ruler highlight={round.kind === 'stretch' ? round.target : null}>
          {round.kind === 'stretch' ? (
            <div className="relative h-20 mb-1">
              <div className="absolute bottom-0 top-3 border-l-4 border-dashed border-[#E52521]" style={{ left: pct(round.target) }} />
              <motion.div
                className="absolute bottom-1 left-0 h-12 rounded-full border-[3px] border-slate-900 bg-gradient-to-r from-lime-400 to-green-500 flex items-center justify-end"
                style={{ width: `max(48px, ${pct(len)})` }}
              >
                <span className="text-4xl -mr-3">🐛</span>
              </motion.div>
              <div className="absolute -top-2 rounded-full border-2 border-slate-900 bg-white px-2 font-game text-lg" style={{ left: `calc(${pct(len)} - 20px)` }}>
                {holding ? len.toFixed(1) : Math.round(len)}cm
              </div>
            </div>
          ) : (
            <div className="relative h-20 mb-1">
              <div
                className="absolute bottom-1 h-12 rounded-lg border-[3px] border-slate-900 bg-orange-300 flex items-center justify-center text-3xl"
                style={{ left: pct(round.start), width: pct(round.len) }}
              >
                {round.icon}
              </div>
              {counting &&
                Array.from({ length: round.len }, (_, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0, y: 6 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ delay: i * 0.18 }}
                    className="absolute -top-1 -translate-x-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-slate-900 bg-[#FBD000] font-game text-sm text-slate-900"
                    style={{ left: pct(round.start + i + 0.5) }}
                  >
                    {i + 1}
                  </motion.span>
                ))}
            </div>
          )}
        </Ruler>
      </div>

      {round.kind === 'stretch' ? (
        <button
          type="button"
          onPointerDown={press}
          disabled={state !== 'play'}
          className={`mario-btn min-h-[84px] rounded-2xl font-game text-3xl cursor-pointer touch-none ${holding ? 'bg-lime-300 translate-y-1' : 'bg-[#22B14C] text-white'} disabled:opacity-60`}
        >
          {holding ? '쭈욱~ 늘어나는 중!' : '꾹 누르기 👇'}
        </button>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {round.opts.map((v) => (
            <button
              key={v}
              type="button"
              onClick={(e) => pickRead(v, e)}
              className="mario-btn min-h-[76px] rounded-2xl bg-white font-game text-3xl text-slate-950 cursor-pointer"
            >
              {v}cm
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🐛',
  story: '히어로 공방의 애벌레는 누르면 쭈욱 늘어나요! 자의 눈금을 보고 딱 맞는 길이로 만들어요.',
  howTo: [
    ['📏', '목표 길이를 봐요'],
    ['👇', '버튼을 꾹 눌러 늘려요'],
    ['✋', '딱 맞을 때 손을 떼요'],
  ],
  goal: 8,
  Game: WormGame,
};

export default function StretchWorm(props) {
  return <ArcadeShell {...props} game={game} />;
}
