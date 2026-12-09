import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, shuffle, useFrame, useLater } from '../kit';
import { playClick, playWrong } from '../../../utils/sound';

/* 4-4 신호등 안전 학교 — a live crossing: wait on red, look both ways and
   raise a hand, cross on green (never on a blinking light). Between crossings,
   sort safe and dangerous road habits. */

const CYCLE = [
  ['red', 4.5],
  ['green', 6],
  ['blink', 2.5],
];
const TOTAL = CYCLE.reduce((s, [, d]) => s + d, 0);

const CARDS = [
  ['🦓', '횡단보도로 건너기', true],
  ['⛑️', '헬멧 쓰고 자전거 타기', true],
  ['🚗', '차에서 뒷자리에 앉아 안전띠 매기', true],
  ['🟨', '옐로 카펫 안에서 신호 기다리기', true],
  ['🚌', '버스가 완전히 멈춘 뒤 내리기', true],
  ['☂️', '앞이 잘 보이게 우산 들기', true],
  ['🏃', '주차된 차 사이로 뛰어나가기', false],
  ['⚽', '찻길에서 공놀이하기', false],
  ['📱', '걸으면서 게임하기', false],
  ['💨', '깜빡이는 초록불에 뛰어서 건너기', false],
  ['🙈', '우산으로 얼굴을 가리고 걷기', false],
  ['🧍', '달리는 버스 안에서 일어나 걷기', false],
];

const CROSSINGS = 6;

function phaseAt(t) {
  let x = t % TOTAL;
  for (const [name, d] of CYCLE) {
    if (x < d) return { name, left: d - x };
    x -= d;
  }
  return { name: 'red', left: 0 };
}

function Light({ phase }) {
  const red = phase === 'red';
  const green = phase === 'green' || phase === 'blink';
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl border-[3px] border-slate-900 bg-slate-800 p-2">
      <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center text-2xl ${red ? 'bg-red-500 shadow-[0_0_16px_#ef4444]' : 'bg-red-950'}`}>
        {red ? '🧍' : ''}
      </div>
      <motion.div
        animate={phase === 'blink' ? { opacity: [1, 0.15, 1] } : { opacity: 1 }}
        transition={phase === 'blink' ? { duration: 0.5, repeat: Infinity } : {}}
        className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center text-2xl ${green ? 'bg-green-500 shadow-[0_0_16px_#22c55e]' : 'bg-green-950'}`}
      >
        {green ? '🚶' : ''}
      </motion.div>
    </div>
  );
}

function CrossGame({ api }) {
  const later = useLater();
  const cards = useMemo(() => shuffle(CARDS), []);
  const startRef = useRef(performance.now());
  const [phase, setPhase] = useState('red');
  const [mode, setMode] = useState('cross'); // cross | card
  const [crossed, setCrossed] = useState(0);
  const [ci, setCi] = useState(0);
  const [looked, setLooked] = useState({ left: false, right: false });
  const [hand, setHand] = useState(false);
  const [walking, setWalking] = useState(false);
  const [busy, setBusy] = useState(false);
  const card = cards[ci % cards.length];

  useFrame(() => {
    const p = phaseAt((performance.now() - startRef.current) / 1000).name;
    if (p !== phase) setPhase(p);
  }, mode === 'cross');

  const resetWait = () => {
    setLooked({ left: false, right: false });
    setHand(false);
  };

  const look = (side) => {
    if (walking) return;
    playClick();
    setLooked((l) => ({ ...l, [side]: true }));
  };

  const cross = (e) => {
    if (walking || busy) return;
    const p = phaseAt((performance.now() - startRef.current) / 1000).name;
    if (p === 'red') {
      playWrong();
      api.miss('빨간불이에요! 멈춰서 초록불을 기다려요.');
      return;
    }
    if (p === 'blink') {
      api.miss('초록불이 깜빡이면 곧 빨간불이 돼요. 다음 신호를 기다려요!');
      return;
    }
    if (!looked.left || !looked.right) {
      api.miss('초록불이어도 왼쪽, 오른쪽을 먼저 살펴요! 👀');
      return;
    }
    const el = e.currentTarget;
    setWalking(true);
    setBusy(true);
    later(() => {
      api.hit(el, hand ? '멈추고, 살피고, 손 들고 건넜어요! 완벽해요.' : '안전하게 건넜어요! 손을 들면 차가 더 잘 봐요.');
      setCrossed((c) => c + 1);
      later(() => {
        setWalking(false);
        resetWait();
        setMode('card');
        setBusy(false);
      }, 900);
    }, 1500);
  };

  const judge = (safe, e) => {
    if (busy) return;
    if (safe !== card[2]) {
      api.miss(card[2] ? `${card[1]}… 이건 안전한 행동이에요!` : `${card[1]}… 위험해요! 다시 봐요.`);
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, card[2] ? `${card[1]}, 안전해요!` : `${card[1]}, 위험해요! 하지 않아요.`);
    later(() => {
      setCi((x) => x + 1);
      startRef.current = performance.now(); // every crossing starts on red
      setPhase('red');
      setMode(crossed >= CROSSINGS ? 'card' : 'cross');
      setBusy(false);
    }, 1300);
  };

  if (mode === 'card') {
    return (
      <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-yellow-100 to-amber-50">
        <Prompt sub="길에서 지킬 약속">안전한 행동일까요, 위험한 행동일까요?</Prompt>
        <div className="flex-1 min-h-0 flex items-center justify-center">
          <motion.div
            key={ci}
            initial={{ scale: 0.6, rotate: -6 }}
            animate={{ scale: 1, rotate: 0 }}
            className="rounded-3xl border-[4px] border-slate-900 bg-white px-8 py-6 flex flex-col items-center gap-2 shadow-[0_6px_0_#0f172a] max-w-md text-center"
          >
            <span className="text-7xl">{card[0]}</span>
            <span className="font-game text-2xl md:text-3xl">{card[1]}</span>
          </motion.div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={(e) => judge(true, e)} className="mario-btn min-h-[76px] rounded-2xl bg-lime-300 font-game text-2xl cursor-pointer">
            ✅ 안전해요
          </button>
          <button type="button" onClick={(e) => judge(false, e)} className="mario-btn min-h-[76px] rounded-2xl bg-red-300 font-game text-2xl cursor-pointer">
            ⚠️ 위험해요
          </button>
        </div>
      </div>
    );
  }

  const carsMoving = phase === 'red';
  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-sky-200 to-slate-200">
      <style>{'@keyframes car-run { from { left: -18%; } to { left: 110%; } } @keyframes car-back { from { left: 110%; } to { left: -18%; } }'}</style>
      <Prompt sub={`🚸 건넌 횟수 ${crossed} / ${CROSSINGS}`}>
        {phase === 'red' ? '🔴 빨간불! 멈춰서 기다려요' : phase === 'green' ? '🟢 초록불! 살피고 건너요' : '🟢💫 깜빡깜빡! 건너지 말고 기다려요'}
      </Prompt>

      <div className="relative flex-1 min-h-0 rounded-2xl border-[3px] border-slate-900 overflow-hidden bg-slate-600">
        {/* sidewalks */}
        <div className="absolute inset-x-0 top-0 h-[18%] bg-stone-300 border-b-4 border-stone-400" />
        <div className="absolute inset-x-0 bottom-0 h-[22%] bg-stone-300 border-t-4 border-stone-400" />
        <div className="absolute left-2 bottom-1 rounded-lg bg-yellow-300 border-2 border-slate-900 px-2 text-xs font-black">🟨 옐로 카펫</div>
        {/* zebra */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[18%] bottom-[22%] w-28 md:w-36 bg-[repeating-linear-gradient(180deg,#f8fafc_0_16px,transparent_16px_30px)]" />
        {/* cars */}
        {carsMoving ? (
          <>
            <span className="absolute top-[24%] text-5xl" style={{ animation: 'car-back 2.4s linear infinite' }}>
              🚗
            </span>
            <span className="absolute top-[50%] text-5xl" style={{ animation: 'car-run 2.9s linear 0.6s infinite' }}>
              <span className="inline-block -scale-x-100">🚙</span>
            </span>
          </>
        ) : (
          <>
            <span className="absolute top-[24%] right-[8%] text-5xl">🚗</span>
            <span className="absolute top-[50%] left-[8%] text-5xl">
              <span className="inline-block -scale-x-100">🚙</span>
            </span>
          </>
        )}
        {/* kid */}
        <motion.div
          animate={walking ? { bottom: '78%' } : { bottom: '4%' }}
          transition={walking ? { duration: 1.4, ease: 'linear' } : { duration: 0 }}
          className="absolute left-1/2 -translate-x-1/2 text-5xl"
          style={{ bottom: '4%' }}
        >
          {hand ? '🙋' : '🧒'}
        </motion.div>
        <div className="absolute right-2 top-2">
          <Light phase={phase} />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <button type="button" onClick={() => look('left')} className={`mario-btn min-h-[72px] rounded-2xl font-black cursor-pointer ${looked.left ? 'bg-lime-200' : 'bg-white'}`}>
          👈👀
          <br />
          왼쪽 살피기
        </button>
        <button type="button" onClick={() => look('right')} className={`mario-btn min-h-[72px] rounded-2xl font-black cursor-pointer ${looked.right ? 'bg-lime-200' : 'bg-white'}`}>
          👀👉
          <br />
          오른쪽 살피기
        </button>
        <button
          type="button"
          onClick={() => {
            playClick();
            setHand(true);
          }}
          className={`mario-btn min-h-[72px] rounded-2xl font-black cursor-pointer ${hand ? 'bg-lime-200' : 'bg-white'}`}
        >
          ✋
          <br />
          손 들기
        </button>
        <button type="button" onClick={cross} className="mario-btn min-h-[72px] rounded-2xl bg-[#22B14C] text-white font-game text-xl cursor-pointer">
          🚶 건너기!
        </button>
      </div>
    </div>
  );
}

export const game = {
  hero: '🚦',
  story: '신호등 안전 학교에 입학했어요! 빨간불엔 멈추고, 초록불엔 왼쪽·오른쪽을 살피고 손을 들어 건너요. 깜빡이면 기다려요!',
  howTo: [
    ['🔴', '빨간불엔 멈춰요'],
    ['👀', '좌우 살피고 손 들기'],
    ['🚶', '초록불에 건너기!'],
  ],
  goal: CROSSINGS * 2,
  Game: CrossGame,
};

export default function CrossWalk(props) {
  return <ArcadeShell {...props} game={game} />;
}
