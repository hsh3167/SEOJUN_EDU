import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, shuffle, useFrame, useLater } from '../kit';
import { playClick, playImpact, playWhoosh } from '../../../utils/sound';

/* 6-2 삼국 시대 영웅들 — hero and treasure cards fall from the sky; send each
   to Goguryeo, Baekje or Silla. Shoot arrows like Jumong at a moving target,
   and answer who finally united the three kingdoms. */

const KINGDOMS = [
  ['goguryeo', '🏹', '고구려', 'from-sky-200 to-sky-400'],
  ['baekje', '🌸', '백제', 'from-pink-200 to-rose-300'],
  ['silla', '👑', '신라', 'from-amber-200 to-yellow-400'],
];

const CARDS = [
  ['🏹', '주몽', 'goguryeo', '활을 잘 쏘는 주몽이 고구려를 세웠어요.'],
  ['🐎', '광개토대왕', 'goguryeo', '광개토대왕은 고구려의 땅을 가장 넓게 넓혔어요.'],
  ['🧑', '온조', 'baekje', '온조가 백제를 세웠어요.'],
  ['🔥', '금동대향로', 'baekje', '산, 동물, 신선이 새겨진 백제의 보물이에요.'],
  ['🥚', '박혁거세', 'silla', '알에서 태어났다는 박혁거세가 신라를 세웠어요.'],
  ['🗡️', '화랑', 'silla', '화랑은 무예와 학문을 함께 익힌 신라의 젊은이들이에요.'],
  ['🔭', '첨성대', 'silla', '경주의 첨성대는 신라 사람들이 별을 관측하던 곳이에요.'],
  ['⚔️', '김유신', 'silla', '김유신 장군은 화랑 출신으로 삼국 통일에 큰 공을 세웠어요.'],
];

const QUIZ = [
  { scene: '👑', title: '세 나라 가운데 마지막에 삼국을 통일한 나라는?', right: '👑 신라', wrong: ['🏹 고구려', '🌸 백제'], why: '신라가 삼국을 통일했어요.' },
  { scene: '🤔', title: '삼국 시대의 세 나라가 아닌 것은?', right: '🐢 조선', wrong: ['🏹 고구려', '🌸 백제'], why: '삼국은 고구려, 백제, 신라예요. 조선은 훨씬 뒤의 나라예요.' },
  { scene: '🐎', title: '이름처럼 넓은 땅을 개척한 고구려의 왕은?', right: '🐎 광개토대왕', wrong: ['📜 세종대왕', '⚓ 이순신'], why: '광개토대왕은 고구려의 땅을 가장 넓게 넓혔어요.' },
];

const PLAN = ['card', 'card', 'arrow', 'card', 'quiz', 'card', 'card', 'arrow', 'card', 'quiz', 'card', 'quiz'];
const ZONE = 0.14;

function Archery({ onShot, busy }) {
  const [x, setX] = useState(0);
  const t = useRef(Math.random() * 6);
  const [arrow, setArrow] = useState(null);
  useFrame((dt) => {
    t.current += dt * 1.7;
    setX(Math.sin(t.current) * 0.85);
  }, !busy && !arrow);
  const shoot = (e) => {
    if (busy || arrow) return;
    playWhoosh();
    const ok = Math.abs(x) < ZONE;
    setArrow({ x, ok });
    onShot(ok, e.currentTarget, () => setArrow(null));
  };
  return (
    <div className="w-full max-w-xl flex flex-col items-center gap-3">
      <div className="relative w-full h-28 rounded-2xl border-[3px] border-slate-900 bg-gradient-to-b from-sky-100 to-lime-200 overflow-hidden">
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 border-x-2 border-dashed border-red-400" style={{ width: `${ZONE * 100}%` }} />
        <div className="absolute top-1/2 -translate-y-1/2 text-6xl" style={{ left: `calc(${50 + x * 50}% - 30px)` }}>
          🎯
        </div>
        {arrow && (
          <motion.div initial={{ y: 80 }} animate={{ y: 0 }} transition={{ duration: 0.25 }} className="absolute top-6 text-4xl" style={{ left: `calc(50% - 18px)` }}>
            {arrow.ok ? '💥' : '➶'}
          </motion.div>
        )}
      </div>
      <button type="button" onClick={shoot} className="mario-btn rounded-2xl bg-red-500 text-white font-game text-2xl px-10 py-3 cursor-pointer">
        🏹 쏘기!
      </button>
    </div>
  );
}

function KingdomGame({ api }) {
  const later = useLater();
  const cards = useMemo(() => shuffle(CARDS), []);
  const quizzes = useMemo(() => shuffle(QUIZ), []);
  const [step, setStep] = useState(0);
  const [idx, setIdx] = useState({ card: 0, quiz: 0, arrow: 0 });
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const [halls, setHalls] = useState({});
  const kind = PLAN[step % PLAN.length];
  const card = cards[idx.card % cards.length];
  const quiz = quizzes[idx.quiz % quizzes.length];
  const opts = useMemo(() => shuffle([quiz.right, ...quiz.wrong]), [quiz]);

  const next = () => {
    setIdx((x) => ({ ...x, [kind]: x[kind] + 1 }));
    setStep((s) => s + 1);
    setBad([]);
    setBusy(false);
    setSent(null);
  };

  const send = (k, e) => {
    if (busy || bad.includes(k[0])) return;
    playClick();
    if (k[0] !== card[2]) {
      setBad((b) => [...b, k[0]]);
      api.miss(`${josa(card[1], '은/는')} ${k[2]} 이야기가 아니에요!`);
      return;
    }
    setBusy(true);
    setSent(k[0]);
    setHalls((h) => ({ ...h, [k[0]]: [...(h[k[0]] || []), card[0]] }));
    api.hit(e.currentTarget, card[3]);
    later(next, 1900);
  };

  const shot = (ok, el, reset) => {
    if (!ok) {
      api.miss('빗나갔어요! 과녁이 가운데 빨간 선 안에 올 때 쏴요.');
      later(reset, 700);
      return;
    }
    setBusy(true);
    playImpact();
    api.hit(el, '명중! "주몽"은 활을 잘 쏘는 사람이라는 뜻이에요.');
    later(next, 1700);
  };

  const pick = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== quiz.right) {
      setBad((b) => [...b, o]);
      api.miss('삼국의 이야기를 다시 떠올려 봐요!');
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, quiz.why);
    later(next, 2000);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-indigo-200 via-violet-100 to-amber-50">
      <Prompt sub={kind === 'card' ? '알맞은 나라로 보내요' : kind === 'arrow' ? '🎯 과녁이 가운데 올 때 쏘기!' : '📜 삼국 퀴즈'}>
        {kind === 'card' && `${card[0]} ${josa(card[1], '은/는')} 어느 나라일까요?`}
        {kind === 'arrow' && '주몽처럼 활을 쏘아 과녁을 맞혀요!'}
        {kind === 'quiz' && quiz.title}
      </Prompt>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {kind === 'card' && (
            <motion.div
              key={step}
              initial={{ y: -120, rotate: -12, opacity: 0 }}
              animate={sent ? { y: 220, scale: 0.3, opacity: 0, x: (KINGDOMS.findIndex((k) => k[0] === sent) - 1) * 220 } : { y: 0, rotate: 0, opacity: 1 }}
              transition={{ duration: sent ? 0.7 : 0.5 }}
              className="w-40 md:w-48 rounded-2xl border-[4px] border-slate-900 bg-gradient-to-b from-white to-amber-50 p-3 flex flex-col items-center shadow-[0_6px_0_#0f172a]"
            >
              <span className="text-7xl">{card[0]}</span>
              <span className="font-game text-2xl">{card[1]}</span>
            </motion.div>
          )}
          {kind === 'arrow' && <Archery key={step} onShot={shot} busy={busy} />}
          {kind === 'quiz' && (
            <motion.div key={step} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="text-8xl">
              {quiz.scene}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {kind === 'quiz' ? (
        <OptionGrid opts={opts} bad={bad} onPick={pick} />
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {KINGDOMS.map((k) => (
            <button
              key={k[0]}
              type="button"
              onClick={(e) => kind === 'card' && send(k, e)}
              className={`mario-btn relative min-h-[96px] rounded-t-[40px] rounded-b-2xl bg-gradient-to-b ${k[3]} flex flex-col items-center justify-center ${kind === 'card' ? 'cursor-pointer' : 'cursor-default'} ${bad.includes(k[0]) ? 'opacity-30' : ''}`}
            >
              <span className="text-4xl">{k[1]}</span>
              <span className="font-game text-xl text-slate-900">{k[2]}</span>
              <span className="absolute bottom-1 text-lg">{(halls[k[0]] || []).join('')}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🏹',
  story: '고구려, 백제, 신라! 하늘에서 떨어지는 영웅과 보물 카드를 알맞은 나라로 보내고, 주몽처럼 활도 쏘아 봐요.',
  howTo: [
    ['🃏', '영웅 카드를 보고'],
    ['🏯', '알맞은 나라로 보내요'],
    ['🎯', '주몽처럼 활쏘기!'],
  ],
  goal: PLAN.length,
  Game: KingdomGame,
};

export default function ThreeKingdoms(props) {
  return <ArcadeShell {...props} game={game} />;
}
