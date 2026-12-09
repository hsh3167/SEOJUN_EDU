import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, josa, pickOne, rand, shuffle, useFrame, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/* 1-15 줄자 점프 대회 — stop the runner on the target mark, and read jumps as
   "몇 m 몇 cm". */

const TRACK_CM = 500;
const SPEED = 60; // cm per second
const TOL = 10;

const mcm = (cm) => (cm % 100 === 0 ? `${cm / 100}m` : cm < 100 ? `${cm}cm` : `${Math.floor(cm / 100)}m ${cm % 100}cm`);

function makeRound(k) {
  if (k % 4 === 3) {
    // two jumps added: m with m, cm with cm (no carrying in grade 2)
    const ac = rand(1, 5) * 10;
    const bc = rand(1, 8 - ac / 10) * 10;
    const a = rand(1, 2) * 100 + ac;
    const b = rand(1, 2) * 100 + bc;
    const cm = a + b;
    const opts = shuffle([mcm(cm), mcm(cm + 100), mcm(cm - 100 + 10)].filter((v, i, arr) => arr.indexOf(v) === i));
    return { kind: 'add', a, b, cm, opts, who: pickOne(['🐸', '🦘', '🐰']) };
  }
  if (k % 4 === 1) {
    const cm = rand(12, 46) * 10;
    const opts = shuffle([mcm(cm), `${cm}m`, mcm(cm + 100)].filter((v, i, a) => a.indexOf(v) === i));
    return { kind: 'read', cm, opts, who: pickOne(['🐰', '🐸', '🦘', '🐱']) };
  }
  return { kind: 'stop', target: rand(12, 46) * 10, who: pickOne(['🏃', '🏃‍♀️', '🦘', '🐆']) };
}

function Tape({ children }) {
  return (
    <div className="relative w-full">
      {children}
      <div className="relative h-14 rounded-md border-[3px] border-slate-900 bg-yellow-300">
        {Array.from({ length: TRACK_CM / 10 + 1 }, (_, i) => {
          const m = i % 10 === 0;
          const half = i % 5 === 0;
          return (
            <span
              key={i}
              className="absolute top-0 w-px bg-slate-900"
              style={{ left: `${(i / (TRACK_CM / 10)) * 100}%`, height: m ? 26 : half ? 16 : 9 }}
            />
          );
        })}
        {Array.from({ length: TRACK_CM / 100 + 1 }, (_, i) => (
          <span key={i} className="absolute bottom-0.5 -translate-x-1/2 font-game text-lg text-slate-950" style={{ left: `${(i * 100 * 100) / TRACK_CM}%` }}>
            {i}m
          </span>
        ))}
      </div>
    </div>
  );
}

function JumpGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const [round, setRound] = useState(() => makeRound(0));
  const [pos, setPos] = useState(0);
  const [running, setRunning] = useState(false);
  const [state, setState] = useState('ready'); // ready | run | landed
  const posRef = useRef(0);
  const startRef = useRef(0);
  // position comes from the time since the start, not from frame count
  const runPos = () => ((performance.now() - startRef.current) / 1000) * SPEED;

  useFrame(() => {
    posRef.current = runPos();
    if (posRef.current >= TRACK_CM) {
      posRef.current = TRACK_CM;
      setRunning(false);
      setState('landed');
      api.miss(`너무 멀리 갔어요! 목표는 ${mcm(round.target)}예요. 다시 달려 봐요.`);
      later(() => {
        posRef.current = 0;
        setPos(0);
        setState('ready');
      }, 1600);
    }
    setPos(posRef.current);
  }, running);

  const next = () => {
    const n = k + 1;
    setK(n);
    setRound(makeRound(n));
    posRef.current = 0;
    setPos(0);
    setState('ready');
  };

  const go = () => {
    playClick();
    if (state === 'ready') {
      posRef.current = 0;
      startRef.current = performance.now();
      setPos(0);
      setState('run');
      setRunning(true);
      return;
    }
    if (state !== 'run') return;
    setRunning(false);
    setState('landed');
    playWhoosh();
    const at = Math.min(TRACK_CM, Math.round(runPos() / 10) * 10);
    posRef.current = at;
    setPos(at);
    const diff = Math.abs(at - round.target);
    if (diff <= TOL) {
      api.hit(null, `${mcm(at)}! ${round.target}cm = ${mcm(round.target)}. 1m는 100cm예요.`);
      later(next, 1900);
    } else {
      api.miss(`${mcm(at)}에서 멈췄어요. 목표 ${mcm(round.target)}까지 ${diff}cm ${at < round.target ? '모자라요' : '넘었어요'}!`);
      later(() => {
        posRef.current = 0;
        setPos(0);
        setState('ready');
      }, 1900);
    }
  };

  const pickRead = (o, e) => {
    if (state === 'landed') return;
    playClick();
    if (o === mcm(round.cm)) {
      setState('landed');
      api.hit(
        e.currentTarget,
        round.kind === 'add'
          ? `${mcm(round.a)} + ${mcm(round.b)} = ${mcm(round.cm)}! m는 m끼리, cm는 cm끼리 더해요.`
          : `${round.cm}cm = ${mcm(round.cm)}! 100cm가 1m예요.`,
      );
      later(next, 1900);
    } else {
      if (round.kind === 'add') {
        api.miss(`m는 m끼리 ${Math.floor(round.a / 100)} + ${Math.floor(round.b / 100)}, cm는 cm끼리 ${round.a % 100} + ${josa(String(round.b % 100), "을/를")} 더해요!`);
        return;
      }
      api.miss(o.endsWith('m') && !o.includes(' ') ? 'cm와 m를 헷갈렸어요! 줄자의 m 눈금을 먼저 읽어요.' : '줄자의 m 눈금을 먼저, 남은 작은 칸(10cm씩)을 세어요.');
    }
  };

  const pct = (cm) => `${(cm / TRACK_CM) * 100}%`;
  const runnerAt = round.kind === 'stop' ? pos : round.cm;

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-5 gap-3 bg-gradient-to-b from-sky-200 via-sky-100 to-orange-200">
      <Prompt sub={round.kind === 'stop' ? '달리기를 누르고, 목표에서 멈춰요!' : round.kind === 'add' ? '두 번 뛴 길이를 더해요' : '어디에 착지했는지 읽어요'}>
        {round.kind === 'stop'
          ? `🎯 ${mcm(round.target)}에서 멈춰요!`
          : round.kind === 'add'
            ? `${round.who} ${mcm(round.a)} + ${mcm(round.b)} = 몇 m 몇 cm?`
            : `📏 ${round.who} 몇 m 몇 cm를 뛰었을까요?`}
      </Prompt>

      <div className="flex-1 min-h-0 flex flex-col justify-center px-2 md:px-4">
        <Tape>
          <div className="relative h-24">
            {round.kind === 'stop' && (
              <div className="absolute top-2 bottom-0 border-l-4 border-dashed border-[#E52521]" style={{ left: pct(round.target) }}>
                <span className="absolute -top-2 -left-3 text-2xl">🚩</span>
              </div>
            )}
            {round.kind === 'add' &&
              [
                [0, round.a, 'bg-sky-400'],
                [round.a, round.b, 'bg-orange-400'],
              ].map(([from, len, cls]) => (
                <div
                  key={from}
                  className={`absolute bottom-1 h-5 rounded-full border-2 border-slate-900 ${cls} flex items-center justify-center`}
                  style={{ left: pct(from), width: pct(len) }}
                >
                  <span className="rounded-full bg-white px-1.5 text-xs font-black text-slate-900 -translate-y-5">{mcm(len)}</span>
                </div>
              ))}
            <motion.div
              className="absolute bottom-0 -translate-x-1/2 text-5xl md:text-6xl"
              style={{ left: pct(runnerAt) }}
              animate={state === 'run' ? { y: [0, -10, 0] } : { y: 0 }}
              transition={{ duration: 0.3, repeat: state === 'run' ? Infinity : 0 }}
            >
              <span className="inline-block -scale-x-100">{round.who}</span>
            </motion.div>
            {state === 'landed' && round.kind === 'stop' && (
              <div className="absolute -top-1 -translate-x-1/2 rounded-full border-2 border-slate-900 bg-white px-2 font-game text-lg" style={{ left: pct(pos) }}>
                {mcm(Math.round(pos / 10) * 10)}
              </div>
            )}
          </div>
        </Tape>
      </div>

      {round.kind === 'stop' ? (
        <button
          type="button"
          onClick={go}
          disabled={state === 'landed'}
          className={`mario-btn min-h-[84px] rounded-2xl font-game text-3xl cursor-pointer disabled:opacity-60 ${state === 'run' ? 'bg-[#E52521] text-white' : 'bg-[#22B14C] text-white'}`}
        >
          {state === 'run' ? '멈춰! ✋' : '달리기 시작! 🏃'}
        </button>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {round.opts.map((o) => (
            <button
              key={o}
              type="button"
              onClick={(e) => pickRead(o, e)}
              className="mario-btn min-h-[76px] rounded-2xl bg-white font-game text-2xl md:text-3xl text-slate-950 cursor-pointer"
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🏅',
  story: '줄자 점프 대회가 열렸어요! 달리는 선수를 목표 깃발에서 딱 멈추고, 기록을 몇 m 몇 cm로 읽어요.',
  howTo: [
    ['🚩', '목표 길이를 봐요'],
    ['🏃', '달리기 → 멈춰! 버튼'],
    ['📏', 'm와 cm로 읽고 더해요'],
  ],
  goal: 8,
  Game: JumpGame,
};

export default function LongJump(props) {
  return <ArcadeShell {...props} game={game} />;
}
