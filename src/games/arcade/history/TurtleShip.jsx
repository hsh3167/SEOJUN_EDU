import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, shuffle, useFrame, useLater } from '../kit';
import { playClick, playImpact, playUpgrade, playWrong } from '../../../utils/sound';

/* 6-5 이순신과 거북선 출동 — enemy ships sail toward our coast; tap each one to
   fire the turtle ship's cannon before it lands. Between battles, fit out the
   turtle ship, pick the crane-wing formation and answer the admiral's quiz. */

const WAVE = 3; // ships per battle
const SAIL = 9; // seconds for a ship to reach the coast

const PARTS = {
  right: ['🔩 등에 뾰족한 쇠못 덮개', '🐉 연기를 뿜는 용머리', '🚣 힘차게 젓는 노'],
  wrong: ['🔍 유리로 된 지붕', '🎈 하늘을 나는 풍선', '🛋️ 푹신한 소파'],
};

// crane-wing (학익진): our ships wrap around the enemy like a crane's wings
const FORMS = [
  { id: 'crane', label: '학의 날개처럼 감싸기', cells: [[0, 1], [1, 0], [2, 0], [3, 0], [4, 1]] },
  { id: 'line', label: '한 줄로 길게 서기', cells: [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4]].map(([r, c]) => [c, r]) },
  { id: 'pile', label: '한곳에 모여 있기', cells: [[1, 3], [2, 3], [3, 3], [2, 4], [1, 4]] },
];

const QUIZ = [
  { scene: '⚔️', title: '이순신 장군이 나라를 지킨 전쟁은?', right: '⚔️ 임진왜란', wrong: ['🏹 삼국 통일 전쟁', '🏅 올림픽'], why: '일본이 쳐들어온 임진왜란 때 바다를 지켰어요.' },
  { scene: '🚢', title: '"신에게는 아직 ___척의 배가 있습니다." 빈칸의 수는?', right: '12', wrong: ['100', '3'], why: '배가 적어도 포기하지 않고 명량 대첩에서 크게 이겼어요.' },
  { scene: '📕', title: '이순신 장군이 전쟁 중에 쓴 일기는?', right: '📕 난중일기', wrong: ['📗 직지', '📘 그림일기'], why: '난중일기에는 전쟁 중의 일과 마음이 적혀 있어요.' },
  { scene: '💰', title: '이순신 장군이 그려진 돈은?', right: '💰 백 원 동전', wrong: ['💵 만 원 지폐', '💴 오천 원 지폐'], why: '백 원 동전에 이순신 장군이 있어요.' },
  { scene: '🗽', title: '서울 광화문 광장에 동상이 있는 두 인물은?', right: '⚓ 이순신 장군과 📜 세종대왕', wrong: ['🏹 주몽과 온조', '👑 왕건과 김유신'], why: '광화문 광장에서 이순신 장군 동상과 세종대왕 동상을 볼 수 있어요.' },
  { scene: '💪', title: '이순신 장군에게서 배울 점은?', right: '💪 어려워도 포기하지 않는 용기', wrong: ['😴 귀찮으면 미루기', '😤 혼자만 이기려 하기'], why: '배가 적고 힘들어도 백성을 지키려고 끝까지 싸웠어요.' },
];

const PLAN = ['battle', 'quiz', 'parts', 'battle', 'crane', 'quiz', 'battle', 'quiz', 'quiz', 'battle', 'quiz', 'quiz'];

function makeWave() {
  const lanes = shuffle([0, 1, 2]);
  return lanes.slice(0, WAVE).map((lane, i) => ({ id: i, lane, delay: i * 1.6, sunk: false, born: 0 }));
}

function Battle({ onSink, onLand, onClear, busy }) {
  const ships = useRef(null);
  if (!ships.current) ships.current = makeWave();
  const clock = useRef(0);
  const [, force] = useState(0);
  const [boom, setBoom] = useState(null);
  useFrame((dt) => {
    clock.current += dt;
    ships.current.forEach((s) => {
      if (!s.sunk && clock.current - s.delay - s.born >= SAIL) {
        s.born = clock.current - s.delay; // sail again from the horizon
        onLand();
      }
    });
    force((n) => (n + 1) % 1000);
  }, !busy);

  const fire = (s, e) => {
    if (busy || s.sunk) return;
    const age = clock.current - s.delay - s.born;
    if (age < 0) return;
    playImpact();
    setBoom({ lane: s.lane, y: age / SAIL });
    s.sunk = true;
    force((n) => (n + 1) % 1000);
    if (ships.current.every((x) => x.sunk)) onClear(e.currentTarget);
    else onSink();
  };

  return (
    <div className="relative w-full h-full max-w-2xl rounded-2xl border-[3px] border-slate-900 overflow-hidden bg-gradient-to-b from-blue-700 via-blue-500 to-cyan-300">
      {/* coast at the bottom */}
      <div className="absolute inset-x-0 bottom-0 h-[16%] bg-gradient-to-b from-amber-200 to-amber-400 border-t-[3px] border-slate-900 flex items-center justify-center gap-4 text-2xl">
        🏘️ 🌾 🏘️
      </div>
      <div className="absolute bottom-[16%] left-1/2 -translate-x-1/2 text-4xl">🐢</div>
      {ships.current.map((s) => {
        const age = clock.current - s.delay - s.born;
        if (s.sunk || age < 0) return null;
        const y = Math.min(age / SAIL, 1);
        return (
          <button
            key={s.id}
            type="button"
            aria-label="적의 배"
            onClick={(e) => fire(s, e)}
            className="absolute -translate-x-1/2 text-5xl cursor-pointer select-none"
            style={{ left: `${20 + s.lane * 30}%`, top: `${2 + y * 70}%` }}
          >
            <span className="block" style={{ transform: 'rotate(180deg)' }}>
              ⛵
            </span>
            {y > 0.65 && <span className="absolute -right-3 -top-2 text-xl animate-pulse">❗</span>}
          </button>
        );
      })}
      <AnimatePresence>
        {boom && (
          <motion.div
            key={`${boom.lane}-${boom.y}`}
            initial={{ scale: 0.3, opacity: 1 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute -translate-x-1/2 text-5xl pointer-events-none"
            style={{ left: `${20 + boom.lane * 30}%`, top: `${2 + boom.y * 70}%` }}
          >
            💥
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MiniGrid({ cells }) {
  const on = new Set(cells.map(([r, c]) => `${r}-${c}`));
  return (
    <div className="grid grid-cols-5 gap-0.5 rounded-lg bg-blue-400 p-1">
      {Array.from({ length: 25 }, (_, i) => {
        const r = Math.floor(i / 5);
        const c = i % 5;
        const enemy = r === 2 && c === 3;
        return (
          <span key={i} className="w-6 h-6 flex items-center justify-center text-sm">
            {enemy ? '🎯' : on.has(`${r}-${c}`) ? '🚢' : ''}
          </span>
        );
      })}
    </div>
  );
}

function ShipGame({ api }) {
  const later = useLater();
  const quizzes = useMemo(() => shuffle(QUIZ), []);
  const partTiles = useMemo(() => shuffle([...PARTS.right, ...PARTS.wrong]), []);
  const forms = useMemo(() => shuffle(FORMS), []);
  const [step, setStep] = useState(0);
  const [qi, setQi] = useState(0);
  const [bad, setBad] = useState([]);
  const [got, setGot] = useState([]);
  const [busy, setBusy] = useState(false);
  const [sunk, setSunk] = useState(0);
  const kind = PLAN[step % PLAN.length];
  const quiz = quizzes[qi % quizzes.length];
  const opts = useMemo(() => shuffle([quiz.right, ...quiz.wrong]), [quiz]);

  const next = () => {
    if (kind === 'quiz') setQi((x) => x + 1);
    setStep((s) => s + 1);
    setBad([]);
    setGot([]);
    setBusy(false);
  };
  const win = (el, text, ms = 1900) => {
    setBusy(true);
    playUpgrade();
    api.hit(el, text);
    later(next, ms);
  };

  const tapPart = (t, e) => {
    if (busy || got.includes(t) || bad.includes(t)) return;
    if (!PARTS.right.includes(t)) {
      setBad((b) => [...b, t]);
      api.miss(`${josa(t.slice(t.indexOf(' ') + 1), '은/는')} 거북선에 없어요!`);
      return;
    }
    playClick();
    const g = [...got, t];
    setGot(g);
    if (g.length === PARTS.right.length) win(e.currentTarget, '거북선 완성! 쇠못 덮개 때문에 적이 뛰어오르지 못했어요.');
  };

  const pickForm = (f, e) => {
    if (busy || bad.includes(f.id)) return;
    if (f.id !== 'crane') {
      setBad((b) => [...b, f.id]);
      api.miss('학이 날개를 펼쳐 감싸듯 적을 둘러싸야 해요!');
      return;
    }
    win(e.currentTarget, '학익진! 배들을 학의 날개처럼 펼쳐 한산도 대첩에서 크게 이겼어요.');
  };

  const pick = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== quiz.right) {
      setBad((b) => [...b, o]);
      api.miss('이순신 장군의 이야기를 다시 떠올려 봐요!');
      return;
    }
    win(e.currentTarget, quiz.why, 2000);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-sky-300 to-sky-100">
      <Prompt
        sub={
          kind === 'battle' ? `⛵ 적의 배를 눌러 대포 발사! (${WAVE}척 막기)` : kind === 'parts' ? `거북선 부품 ${got.length} / ${PARTS.right.length}` : kind === 'crane' ? '🎯 = 적의 배' : '⚓ 장군의 퀴즈'
        }
      >
        {kind === 'battle' && '적의 배가 몰려와요! 바닷가에 닿기 전에 막아요!'}
        {kind === 'parts' && '거북선을 만들어요! 알맞은 부품을 모두 골라요.'}
        {kind === 'crane' && '한산도 대첩의 학익진은 어떤 모양일까요?'}
        {kind === 'quiz' && quiz.title}
      </Prompt>
      {kind === 'battle' && <div className="text-center text-xs font-black text-slate-700">지금까지 무찌른 배 {sunk}척</div>}

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        {kind === 'battle' && (
          <Battle
            key={step}
            busy={busy}
            onSink={() => setSunk((n) => n + 1)}
            onLand={() => {
              playWrong();
              api.miss('적의 배가 바닷가에 닿았어요! 다시 밀어내고 대포를 쏴요.');
            }}
            onClear={(el) => {
              setSunk((n) => n + 1);
              win(el, '적의 배를 모두 막았어요! 바다를 지켰어요.', 1600);
            }}
          />
        )}
        {kind === 'parts' && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 w-full max-w-2xl">
            {partTiles.map((t) => (
              <button
                key={t}
                type="button"
                onClick={(e) => tapPart(t, e)}
                className={`mario-btn min-h-[72px] rounded-2xl px-2 font-black cursor-pointer ${got.includes(t) ? 'bg-lime-200' : bad.includes(t) ? 'bg-slate-300 opacity-50' : 'bg-white'}`}
              >
                {t}
              </button>
            ))}
          </div>
        )}
        {kind === 'crane' && (
          <div className="grid grid-cols-3 gap-2 w-full max-w-2xl">
            {forms.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={(e) => pickForm(f, e)}
                className={`mario-btn rounded-2xl bg-white p-2 flex flex-col items-center gap-1 cursor-pointer ${bad.includes(f.id) ? 'opacity-30' : ''}`}
              >
                <MiniGrid cells={f.cells} />
                <span className="font-black text-sm">{f.label}</span>
              </button>
            ))}
          </div>
        )}
        {kind === 'quiz' && (
          <motion.div key={step} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="text-8xl">
            {quiz.scene}
          </motion.div>
        )}
      </div>
      {kind === 'quiz' && <OptionGrid opts={opts} bad={bad} onPick={pick} />}
    </div>
  );
}

export const game = {
  hero: '🐢',
  story: '거북선 출동! 이순신 장군과 함께 몰려오는 적의 배를 막고, 학익진을 펼쳐 바다를 지켜요.',
  howTo: [
    ['⛵', '몰려오는 적의 배를 눌러요'],
    ['💥', '바닷가에 닿기 전에 대포 발사!'],
    ['🦢', '학익진과 거북선 만들기'],
  ],
  goal: PLAN.length,
  Game: ShipGame,
};

export default function TurtleShip(props) {
  return <ArcadeShell {...props} game={game} />;
}
