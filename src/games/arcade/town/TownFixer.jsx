import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, shuffle, useLater } from '../kit';
import { playClack, playClick, playUpgrade } from '../../../utils/sound';

/* 4-3 마을 고민 해결단 — sort recycling into the right bins, then find the
   town's problems on the map and choose how to fix them. */

const BINS = [
  ['paper', '📰', '종이', '#BFDBFE'],
  ['plastic', '🧴', '플라스틱', '#FDE68A'],
  ['can', '🥫', '캔', '#FECACA'],
  ['glass', '🍾', '유리', '#BBF7D0'],
];

const TRASH = [
  ['📦', '종이 상자', 'paper'],
  ['📒', '다 쓴 공책', 'paper'],
  ['📰', '신문지', 'paper'],
  ['🧴', '샴푸 통', 'plastic'],
  ['🥤', '플라스틱 컵', 'plastic'],
  ['🥫', '통조림 캔', 'can'],
  ['🍾', '유리병', 'glass'],
  ['🍯', '꿀 유리병', 'glass'],
];

const PROBLEMS = [
  {
    icon: '🎠',
    fixed: '🔧',
    name: '부서진 그네',
    title: '놀이터의 그네가 부서져 있어요. 어떻게 할까요?',
    right: '📞 어른께 알려서 고쳐 달라고 해요',
    wrong: ['🙈 모른 척 계속 타요', '🔨 혼자 고쳐요'],
    why: '위험한 곳을 발견하면 어른이나 주민센터에 알려요.',
  },
  {
    icon: '🚯',
    fixed: '🗑️',
    name: '쓰레기 길',
    title: '길에 쓰레기가 많아요. 우리가 할 수 있는 일은?',
    right: '🗑️ 쓰레기는 쓰레기통에 버려요',
    wrong: ['🚮 더 버려도 괜찮아요', '🙈 못 본 척해요'],
    why: '나부터 쓰레기를 바르게 버리면 마을이 깨끗해져요.',
  },
  {
    icon: '👵💦',
    fixed: '🪑',
    name: '쉴 곳 없는 길',
    title: '어르신들이 걷다가 쉴 곳이 없어요. 무엇이 필요할까요?',
    right: '🪑 의자가 있는 쉼터',
    wrong: ['🎰 오락실', '🚧 높은 담장'],
    why: '마을 사람들의 불편을 살피고 필요한 것을 생각해요.',
  },
  {
    icon: '🚰💦',
    fixed: '🚰',
    name: '콸콸 수도',
    title: '양치하는 동안 물을 계속 틀어 놓았어요. 어떻게 바꿀까요?',
    right: '🥛 컵에 물을 받아서 써요',
    wrong: ['💦 계속 틀어 놓아요', '🛁 물을 넘치게 받아요'],
    why: '물을 아끼면 지구도 마을도 건강해져요.',
  },
  {
    icon: '🖍️🧱',
    fixed: '🌸',
    name: '낙서 담벼락',
    title: '마을 담벼락에 낙서가 가득해요. 마을을 위해 할 일은?',
    right: '👋 이웃과 함께 깨끗이 하고 꽃을 심어요',
    wrong: ['🖍️ 나도 낙서해요', '🌸 꽃밭의 꽃을 꺾어요'],
    why: '아끼고 가꾸면 모두가 좋아하는 마을이 돼요.',
  },
  {
    icon: '🥤🌊',
    fixed: '🌱',
    name: '버려진 페트병',
    title: '다 쓴 페트병으로 할 수 있는 좋은 일은?',
    right: '🌱 씻어서 화분이나 만들기 재료로 다시 써요',
    wrong: ['🌊 강에 버려요', '🔥 아무 데서나 태워요'],
    why: '다시 쓰고 분리배출하면 쓰레기가 줄어요.',
  },
  {
    icon: '📚📢',
    fixed: '🤫',
    name: '시끄러운 도서관',
    title: '도서관에서 친구들이 떠들어요. 공공장소 예절은?',
    right: '🤫 조용히 하고 차례를 지켜요',
    wrong: ['📢 더 크게 말해요', '🏃 뛰어다녀요'],
    why: '공공장소는 모두가 함께 쓰는 곳이라 예절을 지켜요.',
  },
  {
    icon: '🏞️❓',
    fixed: '🗳️',
    name: '심심한 놀이터',
    title: '친구들과 놀이터를 더 좋게 바꾸고 싶어요. 먼저 할 일은?',
    right: '🔍 무엇이 불편한지 살펴보고 의견을 모아요',
    wrong: ['😤 내 마음대로 정해요', '🙈 아무것도 안 해요'],
    why: '불편한 점을 찾고 함께 이야기해서 방법을 정해요.',
  },
];

const RECYCLE = 6;
const FIX = 6;

function FixerGame({ api }) {
  const later = useLater();
  const trash = useMemo(() => shuffle(TRASH).slice(0, RECYCLE), []);
  const problems = useMemo(() => shuffle(PROBLEMS).slice(0, FIX), []);
  const [ti, setTi] = useState(0);
  const [open, setOpen] = useState(null);
  const [fixed, setFixed] = useState([]);
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [fly, setFly] = useState(null);
  const recycling = ti < RECYCLE;
  const item = trash[ti];
  const prob = open !== null ? problems[open] : null;
  const opts = useMemo(() => (prob ? shuffle([prob.right, ...prob.wrong]) : []), [prob]);
  const shine = fixed.length / FIX;

  const toBin = (bin, e) => {
    if (busy || !recycling) return;
    playClick();
    if (bin[0] !== item[2]) {
      api.miss(`${josa(item[1], '은/는')} '${BINS.find((b) => b[0] === item[2])[2]}' 통에 넣어요.`);
      return;
    }
    setBusy(true);
    setFly(bin[0]);
    playClack();
    api.hit(e.currentTarget, `${item[0]} ${item[1]} → ${bin[2]}! 종류별로 나누면 다시 쓸 수 있어요.`);
    later(() => {
      setFly(null);
      setTi((x) => x + 1);
      setBusy(false);
      if (ti + 1 === RECYCLE) api.say('분리배출 끝! 이제 마을 지도에서 ❗ 고민을 눌러 해결해요.', 'info');
    }, 900);
  };

  const openProblem = (i) => {
    if (busy || fixed.includes(i)) return;
    playClick();
    setOpen(i);
    setBad([]);
  };

  const answer = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== prob.right) {
      setBad((b) => [...b, o]);
      api.miss('그러면 마을이 더 불편해져요. 다시 골라요!');
      return;
    }
    setBusy(true);
    playUpgrade();
    api.hit(e.currentTarget, prob.why);
    later(() => {
      setFixed((f) => [...f, open]);
      setOpen(null);
      setBusy(false);
    }, 1700);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 overflow-hidden" style={{ background: `linear-gradient(to bottom, hsl(200 ${40 + shine * 50}% ${78 + shine * 10}%), hsl(100 ${30 + shine * 40}% ${80 + shine * 8}%))` }}>
      <Prompt sub={recycling ? `♻️ 분리배출 ${ti + 1} / ${RECYCLE}` : `✨ 해결한 고민 ${fixed.length} / ${FIX}`}>
        {recycling ? `${item[0]} ${item[1]}, 어느 통에 넣을까요?` : prob ? prob.title : '❗ 마을의 고민을 눌러 해결해요!'}
      </Prompt>

      <div className="relative flex-1 min-h-0">
        {recycling ? (
          <div className="h-full flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={ti}
                initial={{ y: -60, opacity: 0 }}
                animate={fly ? { y: 220, scale: 0.4, opacity: 0 } : { y: 0, opacity: 1, rotate: [0, -6, 6, 0] }}
                transition={fly ? { duration: 0.5 } : { rotate: { duration: 1.6, repeat: Infinity } }}
                className="rounded-3xl border-[4px] border-slate-900 bg-white px-6 py-4 flex flex-col items-center shadow-[0_6px_0_#0f172a]"
              >
                <span className="text-7xl md:text-8xl">{item[0]}</span>
                <span className="font-game text-2xl">{item[1]}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : prob ? (
          <div className="h-full flex items-center justify-center text-8xl">{prob.icon}</div>
        ) : (
          <div className="h-full grid grid-cols-3 grid-rows-2 gap-2">
            {problems.map((p, i) => {
              const ok = fixed.includes(i);
              return (
                <motion.button
                  key={p.name}
                  type="button"
                  onClick={() => openProblem(i)}
                  animate={ok ? { scale: 1 } : { scale: [1, 1.04, 1] }}
                  transition={ok ? {} : { duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
                  className={`mario-btn relative rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer ${ok ? 'bg-lime-200' : 'bg-white'}`}
                >
                  <span className="text-4xl md:text-5xl">{ok ? p.fixed : p.icon}</span>
                  <span className="text-sm font-black">{p.name}</span>
                  <span className="absolute top-1 right-2 text-2xl">{ok ? '✨' : '❗'}</span>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {recycling && (
        <div className="grid grid-cols-4 gap-2">
          {BINS.map((b) => (
            <button
              key={b[0]}
              type="button"
              onClick={(e) => toBin(b, e)}
              className="mario-btn min-h-[84px] rounded-2xl flex flex-col items-center justify-center cursor-pointer"
              style={{ backgroundColor: b[3] }}
            >
              <span className="text-3xl">{b[1]}</span>
              <span className="font-game text-lg md:text-xl">{b[2]}</span>
            </button>
          ))}
        </div>
      )}
      {prob && <OptionGrid opts={opts} bad={bad} onPick={answer} />}
    </div>
  );
}

export const game = {
  hero: '🛠️',
  story: '마을 고민 해결단 출동! 쓰레기를 분리배출하고, 마을 곳곳의 고민을 찾아 더 좋은 마을로 바꿔요.',
  howTo: [
    ['♻️', '알맞은 통에 분리배출'],
    ['❗', '마을의 고민 찾기'],
    ['✨', '좋은 방법으로 해결'],
  ],
  goal: RECYCLE + FIX,
  Game: FixerGame,
};

export default function TownFixer(props) {
  return <ArcadeShell {...props} game={game} />;
}
