import { useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, TimerBar, josa, pickOne, rand, shuffle, useCountdown, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/* 1-2 뛰어 세기 레이스 — the frog hops across the river by skip counting. */

const TIME = 10;

function makeTrip(k) {
  const step = pickOne(k < 1 ? [1, 10] : [1, 10, 100, 10, 100]);
  const back = k >= 2 && Math.random() < 0.35;
  const max = step === 100 ? 900 : 990;
  let start = step === 100 ? rand(1, 4) * 100 + rand(0, 99) : rand(110, 880);
  if (back) start = Math.min(max, start + step * 4);
  return { step: back ? -step : step, start };
}

function makeJump(trip, cur, compare) {
  if (compare) {
    const a = cur + rand(1, 60) * (Math.random() < 0.5 ? 1 : -1);
    let b = a;
    while (b === a) b = a + pickOne([-100, -10, -1, 1, 10, 100]) * rand(1, 3);
    const nums = shuffle([a, b].map((n) => Math.max(100, Math.min(999, n))));
    if (nums[0] === nums[1]) nums[1] += 1;
    const want = Math.random() < 0.5 ? 'big' : 'small';
    const answer = want === 'big' ? Math.max(...nums) : Math.min(...nums);
    return { compare: true, want, answer, pads: nums };
  }
  const answer = cur + trip.step;
  const s = Math.abs(trip.step);
  const wrong = new Set();
  const cands = [cur - trip.step, answer + (s === 1 ? 10 : 1), answer + (s === 100 ? 10 : 100), answer - (s === 1 ? 10 : 1)];
  for (const c of shuffle(cands)) if (c !== answer && c >= 100 && c <= 999 && wrong.size < 2) wrong.add(c);
  while (wrong.size < 2) wrong.add(answer + rand(2, 9));
  return { compare: false, answer, pads: shuffle([answer, ...wrong]) };
}

function FrogGame({ api }) {
  const later = useLater();
  const [trip, setTrip] = useState(() => makeTrip(0));
  const [trips, setTrips] = useState(0);
  const [cur, setCur] = useState(trip.start);
  const [path, setPath] = useState([trip.start]);
  const [n, setN] = useState(0);
  const [jump, setJump] = useState(() => makeJump(trip, trip.start, false));
  const [state, setState] = useState('pick'); // pick | jump | splash
  const [chosen, setChosen] = useState(null);
  const [tries, setTries] = useState(0);

  const nextJump = (newCur, newPath, newTrip = trip, tripCount = trips) => {
    const k = n + 1;
    setN(k);
    const compare = newPath.length >= 4 && k % 5 === 4;
    setJump(makeJump(newTrip, newCur, compare));
    setChosen(null);
    setTries(0);
    setState('pick');
    if (tripCount !== trips) setTrips(tripCount);
  };

  const finishJump = (landed) => {
    if (!jump.compare && path.length >= 5) {
      const t = makeTrip(trips + 1);
      setTrip(t);
      setCur(t.start);
      setPath([t.start]);
      later(() => nextJump(t.start, [t.start], t, trips + 1), 50);
      api.say(`새 강이에요! 이번엔 ${Math.abs(t.step)}씩 ${t.step < 0 ? '거꾸로 ' : ''}뛰어 세요.`, 'info');
      return;
    }
    const np = jump.compare ? path : [...path, landed];
    setPath(np);
    const nc = jump.compare ? cur : landed;
    setCur(nc);
    nextJump(nc, np);
  };

  const left = useCountdown(TIME, {
    roundKey: n,
    running: state === 'pick',
    onExpire: () => {
      setState('splash');
      api.miss(`연잎이 가라앉았어요! 정답은 ${jump.answer}였어요.`);
      later(() => finishJump(jump.answer), 1800);
    },
  });

  const pick = (v, e) => {
    if (state !== 'pick') return;
    playClick();
    setChosen(v);
    if (v === jump.answer) {
      setState('jump');
      playWhoosh();
      api.hit(
        e.currentTarget,
        jump.compare
          ? `${josa(String(jump.answer), '이/가')} 더 ${jump.want === 'big' ? '커요' : '작아요'}! 백의 자리부터 비교했어요.`
          : `${cur}에서 ${Math.abs(trip.step)}${trip.step < 0 ? ' 거꾸로' : ''} 뛰면 ${jump.answer}!`,
      );
      later(() => finishJump(v), 900);
    } else {
      setState('splash');
      setTries((t) => t + 1);
      api.miss(
        tries >= 1
          ? `앗, 풍덩! 반짝이는 연잎을 봐요. ${jump.compare ? '백의 자리부터 비교하면' : `${cur}에서 ${Math.abs(trip.step)}${trip.step < 0 ? ' 거꾸로' : ''} 뛰면`} ${jump.answer}!`
          : jump.compare
          ? `앗, 풍덩! 백의 자리 → 십의 자리 → 일의 자리 순서로 비교해요.`
          : `앗, 풍덩! ${Math.abs(trip.step) === 100 ? '백' : Math.abs(trip.step) === 10 ? '십' : '일'}의 자리 숫자가 ${trip.step < 0 ? '1 작아져요' : '1 커져요'}.`,
      );
      later(() => {
        setChosen(null);
        setState('pick');
      }, 1300);
    }
  };

  const rule = `${Math.abs(trip.step)}씩 ${trip.step < 0 ? '거꾸로 ' : ''}뛰어 세기`;

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-emerald-100 via-sky-200 to-sky-400">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Prompt sub={jump.compare ? '두 연잎 중 하나로!' : `${cur} 다음 연잎은?`}>
            {jump.compare ? `🐸 ${jump.want === 'big' ? '더 큰' : '더 작은'} 수 연잎으로 뛰어요!` : `🐸 ${rule}`}
          </Prompt>
        </div>
        <div className="w-28 md:w-40 shrink-0">
          <div className="text-xs font-black text-slate-700 text-center">🌿 연잎이 가라앉기 전에</div>
          <TimerBar left={left} total={TIME} />
        </div>
      </div>

      {/* trail of numbers already hopped */}
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        {path.map((p, i) => (
          <span key={`${p}-${i}`} className="rounded-full border-2 border-slate-900 bg-lime-200 px-2.5 py-0.5 font-game text-lg text-slate-900">
            {p}
          </span>
        ))}
        <span className="rounded-full border-2 border-dashed border-slate-900 bg-white/60 px-3 py-0.5 font-game text-lg text-slate-500">?</span>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center">
        {/* frog on its stone */}
        <div className="w-[26%] flex flex-col items-center justify-center">
          <motion.div
            key={`frog-${n}`}
            initial={{ y: 0 }}
            animate={state === 'jump' ? { x: 220, y: [-0, -90, 0], opacity: [1, 1, 0] } : state === 'splash' ? { y: [0, 10, 0] } : { y: [0, -6, 0] }}
            transition={state === 'jump' ? { duration: 0.8 } : { duration: 1.2, repeat: state === 'pick' ? Infinity : 0 }}
            className="text-6xl md:text-7xl z-10"
          >
            🐸
          </motion.div>
          <div className="-mt-3 rounded-[50%] border-[3px] border-slate-900 bg-stone-400 px-6 py-2 font-game text-2xl text-white">{cur}</div>
        </div>

        {/* pads */}
        <div className={`flex-1 h-full grid ${jump.pads.length === 2 ? 'grid-rows-2' : 'grid-rows-3'} gap-2 py-1`}>
          {jump.pads.map((v, i) => {
            const isChosen = chosen === v;
            const wrong = isChosen && v !== jump.answer;
            const sinking = state === 'pick' ? Math.max(0, 1 - left / TIME) : 0;
            return (
              <motion.button
                type="button"
                key={`${n}-${v}`}
                onClick={(e) => pick(v, e)}
                initial={{ x: 60, opacity: 0 }}
                animate={wrong ? { x: [0, -8, 8, 0], opacity: 1, y: 20 } : { x: 0, opacity: 1 }}
                transition={{ delay: i * 0.06 }}
                style={{ marginLeft: `${(i % 2) * 14 + 4}%`, filter: `saturate(${1 - sinking * 0.6})`, scale: 1 - sinking * 0.12 }}
                className={`relative w-[62%] rounded-[50%] border-[3px] border-slate-900 flex items-center justify-center font-game text-3xl md:text-4xl cursor-pointer shadow-[0_6px_0_#0f172a]
                  ${isChosen && v === jump.answer ? 'bg-lime-300' : wrong ? 'bg-sky-300 text-slate-500' : 'bg-green-400 text-slate-950'} ${tries >= 2 && v === jump.answer && state === 'pick' ? 'ring-8 ring-yellow-300 animate-pulse' : ''}`}
              >
                {v}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const game = {
  hero: '🐸',
  story: '개구리가 강을 건너야 해요! 규칙대로 뛰어 세서 알맞은 연잎을 골라 주세요.',
  howTo: [
    ['🔢', '규칙을 봐요 (1씩·10씩·100씩)'],
    ['🍃', '다음 수 연잎을 눌러요'],
    ['⏱️', '가라앉기 전에 빨리!'],
  ],
  goal: 12,
  Game: FrogGame,
};

export default function FrogHop(props) {
  return <ArcadeShell {...props} game={game} />;
}
