import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, TimerBar, josa, rand, sample, shuffle, useCountdown, useLater } from '../kit';
import { playClick, playClack } from '../../../utils/sound';

/* 3-3 건강 습관 히어로 — a healthy day in mini games: scrub germs off teeth,
   wash hands in order, build a balanced lunch tray, and sort habits. */

const WASH = [
  ['💧', '손에 물 묻히기'],
  ['🧼', '비누 거품 내기'],
  ['👐', '손바닥·손등·손가락 사이 문지르기'],
  ['🚿', '물로 헹구기'],
  ['🧻', '깨끗이 닦기'],
];

const SLOTS = [
  ['rice', '밥'],
  ['side', '반찬'],
  ['protein', '고기·생선'],
  ['fruit', '과일'],
];

const FOODS = [
  ['🍚', '밥', 'rice'],
  ['🍙', '주먹밥', 'rice'],
  ['🥬', '나물', 'side'],
  ['🥦', '브로콜리', 'side'],
  ['🥕', '당근 볶음', 'side'],
  ['🐟', '생선구이', 'protein'],
  ['🍗', '닭고기', 'protein'],
  ['🥚', '달걀', 'protein'],
  ['🍎', '사과', 'fruit'],
  ['🍌', '바나나', 'fruit'],
  ['🍇', '포도', 'fruit'],
];

const JUNK = [
  ['🍭', '사탕 한 봉지'],
  ['🥤', '탄산음료'],
  ['🍩', '도넛 세 개'],
  ['🍟', '감자튀김만'],
];

const HABITS = [
  ['🥦', '채소도 골고루 먹기', true],
  ['🦷', '밥 먹고 이 닦기', true],
  ['😴', '밤에 일찍 자기', true],
  ['🚰', '물 자주 마시기', true],
  ['💪', '기침할 때 옷소매로 가리기', true],
  ['🧼', '밖에서 오면 손부터 씻기', true],
  ['⏱️', '정해진 시간만 화면 보기', true],
  ['🍬', '밥 대신 과자 먹기', false],
  ['📱', '누워서 오래 화면 보기', false],
  ['🤧', '손으로 막지 않고 기침하기', false],
  ['🌙', '밤늦게까지 안 자기', false],
  ['🥤', '물 대신 탄산음료 마시기', false],
  ['📺', '화면에 눈 바짝 대고 보기', false],
];

const PLAN = ['brush', 'wash', 'tray', 'sort', 'sort', 'sort'];
const TIME = { brush: ['🌅', '아침'], wash: ['🏫', '학교'], tray: ['🍽️', '점심'], sort: ['🌙', '저녁'] };
const BRUSH_SECS = 15;

function Brush({ onDone, onFail, k }) {
  const [germs, setGerms] = useState(() => sample([...Array(12).keys()], 6));
  const [pop, setPop] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const left = useCountdown(BRUSH_SECS, {
    roundKey: `${k}-${attempt}`,
    running: germs.length > 0,
    onExpire: () => {
      onFail();
      setAttempt((a) => a + 1);
      setGerms(sample([...Array(12).keys()], 6));
    },
  });
  const scrub = (t, e) => {
    if (!germs.includes(t)) return;
    playClick();
    setPop(t);
    const g = germs.filter((x) => x !== t);
    setGerms(g);
    if (g.length === 0) onDone(e.currentTarget);
  };
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3">
      <TimerBar left={left} total={BRUSH_SECS} className="w-full max-w-md" />
      <div className="rounded-[48px] border-[4px] border-slate-900 bg-[#7f1d1d] p-4 flex flex-col gap-3">
        {[0, 1].map((row) => (
          <div key={row} className="flex gap-1.5">
            {Array.from({ length: 6 }, (_, j) => {
              const t = row * 6 + j;
              const dirty = germs.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={(e) => scrub(t, e)}
                  className={`relative w-12 h-14 md:w-16 md:h-[72px] border-[3px] border-slate-900 bg-white flex items-center justify-center cursor-pointer
                    ${row === 0 ? 'rounded-b-2xl' : 'rounded-t-2xl'} ${dirty ? 'bg-yellow-100' : ''}`}
                >
                  <AnimatePresence>
                    {dirty && (
                      <motion.span
                        key="g"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1, rotate: [0, 10, -10, 0] }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ rotate: { duration: 0.8, repeat: Infinity }, scale: { duration: 0.2 } }}
                        className="text-3xl"
                      >
                        🦠
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {pop === t && !dirty && <span className="absolute text-xl">✨</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="text-base font-black text-slate-700">🦷 세균 {germs.length}마리 남았어요! 콕콕 눌러 닦아요.</div>
    </div>
  );
}

function Wash({ onDone, miss }) {
  const order = useMemo(() => shuffle(WASH), []);
  const [done, setDone] = useState(0);
  const tap = (text, e) => {
    const want = WASH[done][1];
    if (text !== want) {
      miss(`순서가 달라요! 지금은 '${want}' 차례예요.`);
      return;
    }
    playClick();
    const n = done + 1;
    setDone(n);
    if (n === WASH.length) onDone(e.currentTarget);
  };
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3">
      <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 1.2, repeat: Infinity }} className="text-7xl">
        {done >= 2 && done < 4 ? '💦🙌💦' : '🙌'}
      </motion.div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 w-full max-w-2xl">
        {order.map(([icon, text]) => {
          const isDone = WASH.findIndex((w) => w[1] === text) < done;
          return (
            <button
              key={text}
              type="button"
              disabled={isDone}
              onClick={(e) => tap(text, e)}
              className={`mario-btn min-h-[68px] rounded-2xl px-2 flex items-center gap-2 cursor-pointer ${isDone ? 'bg-lime-200 opacity-60' : 'bg-white'}`}
            >
              <span className="text-3xl">{isDone ? '✅' : icon}</span>
              <span className="text-sm md:text-base font-black text-slate-900 text-left leading-tight">{text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Tray({ onDone, miss, say }) {
  const items = useMemo(() => {
    const good = SLOTS.map(([id]) => {
      const opts = FOODS.filter((f) => f[2] === id);
      return opts[rand(0, opts.length - 1)];
    });
    const extra = sample(FOODS.filter((f) => !good.includes(f)), 2);
    return shuffle([...good, ...extra, ...sample(JUNK, 3).map(([i, n]) => [i, n, null])]);
  }, []);
  const [tray, setTray] = useState({});
  const tap = (f, e) => {
    const [icon, name, slot] = f;
    if (!slot) {
      miss(`${josa(name, '은/는')} 몸을 튼튼하게 하는 점심이 아니에요!`);
      return;
    }
    if (tray[slot]) {
      say(`${SLOTS.find((s) => s[0] === slot)[1]} 칸은 벌써 채웠어요. 비어 있는 칸을 채워요!`, 'info');
      return;
    }
    playClack();
    const t = { ...tray, [slot]: icon };
    setTray(t);
    if (Object.keys(t).length === SLOTS.length) onDone(e.currentTarget);
  };
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3">
      <div className="grid grid-cols-4 gap-2 rounded-3xl border-[4px] border-slate-900 bg-slate-200 p-3">
        {SLOTS.map(([id, name]) => (
          <div key={id} className="w-16 h-16 md:w-24 md:h-24 rounded-2xl border-[3px] border-slate-400 bg-white flex flex-col items-center justify-center">
            <span className="text-4xl">{tray[id] || ''}</span>
            <span className="text-xs font-black text-slate-500">{name}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 md:grid-cols-5 gap-2 w-full max-w-3xl">
        {items.map((f) => {
          const used = f[2] && tray[f[2]] === f[0];
          return (
            <button
              key={f[1]}
              type="button"
              disabled={used}
              onClick={(e) => tap(f, e)}
              className={`mario-btn min-h-[64px] rounded-2xl flex items-center justify-center gap-1 cursor-pointer ${used ? 'opacity-30 bg-white' : 'bg-white'}`}
            >
              <span className="text-3xl">{f[0]}</span>
              <span className="text-xs md:text-sm font-black text-slate-800">{f[1]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function HabitGame({ api }) {
  const later = useLater();
  const habits = useMemo(() => shuffle(HABITS), []);
  const [step, setStep] = useState(0);
  const [hi, setHi] = useState(0);
  const [busy, setBusy] = useState(false);
  const [energy, setEnergy] = useState(0);
  const kind = PLAN[step % PLAN.length];
  const habit = habits[hi % habits.length];

  const next = () => {
    if (kind === 'sort') setHi((x) => x + 1);
    setStep((s) => s + 1);
    setBusy(false);
  };
  const win = (el, text) => {
    setBusy(true);
    setEnergy((x) => x + 1);
    api.hit(el, text);
    later(next, 1300);
  };
  const judge = (good, e) => {
    if (busy) return;
    if (good !== habit[2]) {
      api.miss(habit[2] ? `${josa(habit[1], '은/는')} 몸을 튼튼하게 하는 습관이에요!` : `${josa(habit[1], '은/는')} 고쳐야 할 습관이에요.`);
      return;
    }
    win(e.currentTarget, habit[2] ? `${habit[1]}, 건강한 습관!` : `${habit[1]}, 고쳐 봐요!`);
  };

  const [tIcon, tName] = TIME[kind];
  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-emerald-100 to-sky-100">
      <div className="flex items-center gap-2">
        <span className="rounded-full border-[3px] border-slate-900 bg-white px-3 py-1 font-black text-slate-900">
          {tIcon} {tName}
        </span>
        <div className="flex-1 h-4 rounded-full border-2 border-slate-900 bg-white overflow-hidden">
          <div className="h-full bg-gradient-to-r from-yellow-300 to-orange-400 transition-[width]" style={{ width: `${Math.min(100, (energy / 12) * 100)}%` }} />
        </div>
        <span className="text-sm font-black text-slate-700">⚡ 히어로 에너지</span>
      </div>
      <Prompt>
        {kind === 'brush' && '🦷 밥 먹고 이 닦기! 세균을 모두 없애요'}
        {kind === 'wash' && '🧼 손 씻기 순서대로 눌러요'}
        {kind === 'tray' && '🍱 골고루 먹는 점심 식판을 채워요'}
        {kind === 'sort' && '건강한 습관일까요, 고쳐야 할 습관일까요?'}
      </Prompt>
      <div className="relative flex-1 min-h-0">
        {kind === 'brush' && <Brush key={step} k={step} onDone={(el) => win(el, '반짝반짝! 밥 먹고 3분 동안, 하루 3번 닦아요.')} onFail={() => api.miss('시간이 끝났어요! 세균이 남으면 충치가 생겨요. 다시!')} />}
        {kind === 'wash' && <Wash key={step} onDone={(el) => win(el, '비누로 구석구석 30초! 세균이 싹 사라졌어요.')} miss={api.miss} />}
        {kind === 'tray' && <Tray key={step} onDone={(el) => win(el, '밥, 반찬, 고기·생선, 과일! 골고루 먹으면 튼튼해져요.')} miss={api.miss} say={api.say} />}
        {kind === 'sort' && (
          <div className="h-full flex items-center justify-center">
            <motion.div
              key={hi}
              initial={{ y: 30, opacity: 0, rotate: -4 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              className="rounded-3xl border-[4px] border-slate-900 bg-white px-8 py-6 flex flex-col items-center gap-2 shadow-[0_6px_0_#0f172a]"
            >
              <span className="text-7xl">{habit[0]}</span>
              <span className="font-game text-2xl md:text-3xl text-slate-950">{habit[1]}</span>
            </motion.div>
          </div>
        )}
      </div>
      {kind === 'sort' && (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={(e) => judge(true, e)} className="mario-btn min-h-[76px] rounded-2xl bg-lime-300 font-game text-2xl cursor-pointer">
            💪 건강한 습관
          </button>
          <button type="button" onClick={(e) => judge(false, e)} className="mario-btn min-h-[76px] rounded-2xl bg-orange-300 font-game text-2xl cursor-pointer">
            ⚠️ 고쳐야 할 습관
          </button>
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🧼',
  story: '건강 습관 히어로의 하루! 이를 닦고, 손을 씻고, 골고루 먹는 식판을 만들어 히어로 에너지를 가득 채워요.',
  howTo: [
    ['🦷', '세균 콕콕 이 닦기'],
    ['🧼', '손 씻기 순서'],
    ['🍱', '골고루 식판 · 습관 고르기'],
  ],
  goal: 12,
  Game: HabitGame,
};

export default function HabitDay(props) {
  return <ArcadeShell {...props} game={game} />;
}
