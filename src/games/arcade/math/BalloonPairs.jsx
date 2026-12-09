import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, josa, rand, shuffle, useLater } from '../kit';
import { playClick, playBreak } from '../../../utils/sound';

/* 1-6 받아올림 덧셈 공장 — pop the two balloons that add up to the sign. */

const COLORS = ['#F87171', '#60A5FA', '#FBBF24', '#34D399', '#C084FC', '#FB923C'];

function makeRound(k) {
  let a;
  let b;
  if (k < 2) {
    a = rand(2, 8) * 10 + rand(3, 9);
    b = rand(10 - (a % 10), 9);
  } else {
    do {
      a = rand(1, 7) * 10 + rand(2, 9);
      b = rand(1, 8 - Math.floor(a / 10)) * 10 + rand(10 - (a % 10), 9);
    } while (a + b > 99 || a === b);
  }
  const target = a + b;
  const nums = [a, b];
  let guard = 0;
  while (nums.length < 6 && guard < 400) {
    guard += 1;
    const d = k < 2 ? rand(2, 9) : rand(11, 79);
    if (nums.includes(d) || d >= target) continue;
    // no other pair may hit the target
    if (nums.some((x) => x + d === target) || d * 2 === target) continue;
    nums.push(d);
  }
  return {
    a,
    b,
    target,
    balloons: shuffle(nums).map((v, i) => ({
      id: `${k}-${i}`,
      v,
      color: COLORS[i % COLORS.length],
      lane: i,
      dur: rand(90, 130) / 10,
      delay: -rand(0, 90) / 10,
    })),
  };
}

function Working({ a, b }) {
  const s = a + b;
  const carry = (a % 10) + (b % 10) >= 10;
  const pad = (n) => String(n).padStart(3, ' ').split('');
  const cell = 'w-8 md:w-9 text-center font-game text-3xl';
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ opacity: 0 }}
      className="inline-flex flex-col items-end rounded-2xl bg-white border-[3px] border-slate-900 px-3 py-1 shadow-[0_5px_0_#0f172a]"
    >
      <div className="flex text-sm font-black text-[#E52521]">
        <span className="w-8 md:w-9" />
        <span className="w-8 md:w-9 text-center">{carry ? '1' : ''}</span>
        <span className="w-8 md:w-9" />
      </div>
      <div className="flex">{pad(a).map((d, i) => <span key={i} className={cell}>{d.trim()}</span>)}</div>
      <div className="flex border-b-4 border-slate-900">
        {pad(b).map((d, i) => <span key={i} className={cell}>{i === 0 ? '+' : d.trim()}</span>)}
      </div>
      <div className="flex text-[#22B14C]">{pad(s).map((d, i) => <span key={i} className={cell}>{d.trim()}</span>)}</div>
    </motion.div>
  );
}

function BalloonGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const round = useMemo(() => makeRound(k), [k]);
  const [picked, setPicked] = useState([]);
  const [popped, setPopped] = useState([]);
  const [show, setShow] = useState(null);
  const [tries, setTries] = useState(0);

  const tap = (bl, e) => {
    if (popped.length || picked.includes(bl.id)) {
      if (picked.includes(bl.id)) setPicked((p) => p.filter((x) => x !== bl.id));
      return;
    }
    playClick();
    if (picked.length === 0) {
      setPicked([bl.id]);
      return;
    }
    const first = round.balloons.find((x) => x.id === picked[0]);
    const sum = first.v + bl.v;
    if (sum === round.target) {
      playBreak();
      setPopped([first.id, bl.id]);
      setPicked([]);
      setShow({ a: Math.max(first.v, bl.v), b: Math.min(first.v, bl.v) });
      api.hit(e.currentTarget, `${first.v} + ${bl.v} = ${round.target}! 일의 자리끼리 더해 10이 넘으면 십의 자리로 1을 올려요.`);
      later(() => {
        setShow(null);
        setPopped([]);
        setTries(0);
        setK((x) => x + 1);
      }, 2400);
    } else {
      setPicked([]);
      setTries((t) => t + 1);
      api.miss(
        tries >= 1
          ? `${first.v} + ${bl.v} = ${josa(String(sum), '이에요/예요')}. 반짝이는 ${josa(String(round.a), '을/를')} 먼저 눌러 봐요. ${round.target} − ${josa(String(round.a), "은/는")} 얼마일까요?`
          : `${first.v} + ${bl.v} = ${josa(String(sum), '이라서/라서')} ${round.target}${sum > round.target ? '보다 커요' : '보다 작아요'}. 일의 자리부터 더해 봐요!`,
      );
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-sky-300 via-sky-100 to-lime-100 overflow-hidden">
      <div className="relative z-20 flex items-center gap-3">
        <div className="flex-1">
          <Prompt
            sub={
              picked.length
                ? `${round.balloons.find((x) => x.id === picked[0])?.v} + □ = ${round.target} → 짝꿍 풍선은?`
                : '두 풍선을 차례로 눌러요'
            }
          >🎈 더해서 {josa(String(round.target), '이/가')} 되는 풍선 두 개!</Prompt>
        </div>
        <div className="rounded-2xl border-[3px] border-slate-900 bg-[#FBD000] px-4 py-1 font-game text-4xl text-slate-950 shadow-[0_4px_0_#0f172a]">
          {round.target}
        </div>
      </div>

      <style>{'@keyframes balloon-rise { from { top: 100%; } to { top: -32%; } }'}</style>
      <div className="relative flex-1 min-h-0 overflow-hidden">
        {round.balloons.map((bl) => {
          if (popped.includes(bl.id)) return null;
          const on = picked.includes(bl.id);
          return (
            <button
              type="button"
              key={bl.id}
              onClick={(e) => tap(bl, e)}
              style={{ left: `${3 + bl.lane * 16}%`, top: '100%', animation: `balloon-rise ${bl.dur}s linear ${bl.delay}s infinite` }}
              className="absolute w-[13%] min-w-[74px] cursor-pointer"
            >
              <div
                className={`relative aspect-[4/5] rounded-[50%] border-[3px] border-slate-900 flex items-center justify-center font-game text-3xl md:text-4xl text-white [text-shadow:0_2px_0_#0f172a] ${on ? 'ring-8 ring-white' : tries >= 2 && bl.v === round.a ? 'ring-8 ring-yellow-300 animate-pulse' : ''}`}
                style={{ backgroundColor: bl.color }}
              >
                {bl.v}
                <span className="absolute top-2 left-3 w-3 h-5 rounded-full bg-white/60" />
              </div>
              <div className="mx-auto w-0.5 h-10 bg-slate-700" />
            </button>
          );
        })}
        <AnimatePresence>
          {show && (
            <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
              <Working a={show.a} b={show.b} />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export const game = {
  hero: '🎈',
  story: '덧셈 공장의 풍선이 하늘로 날아가요! 더해서 목표 수가 되는 풍선 두 개를 터뜨려요.',
  howTo: [
    ['🎯', '목표 수를 봐요'],
    ['🎈', '풍선 두 개를 차례로 눌러요'],
    ['➕', '받아올림을 조심해요'],
  ],
  goal: 7,
  Game: BalloonGame,
};

export default function BalloonPairs(props) {
  return <ArcadeShell {...props} game={game} />;
}
