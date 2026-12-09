import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, sample, shuffle, useLater } from '../kit';
import { playClick, playCoin, playFanfare } from '../../../utils/sound';

/* 6-1 고조선과 단군 마을 — help the bear endure 100 days in the cave: feed only
   mugwort and garlic while sweets and meat tempt her. Retell the Dangun story
   in order and answer the village elder's questions. */

const GOOD = [
  ['🌿', '쑥'],
  ['🧄', '마늘'],
];
const TEMPT = [
  ['🍯', '꿀'],
  ['🍖', '고기'],
  ['🐟', '생선'],
  ['🍓', '딸기'],
  ['🍪', '과자'],
  ['🌰', '밤'],
];

const STORY = ['☁️ 환웅이 하늘에서 내려와요', '🧄 곰이 쑥과 마늘을 먹고 참아요', '👩 곰이 웅녀가 돼요', '👶 단군왕검이 태어나요', '🏔️ 고조선을 세워요'];

const ELDER = [
  { scene: '🏔️', title: '우리 역사에서 처음 세워진 나라는?', right: '🏔️ 고조선', wrong: ['🏯 신라', '🐢 조선'], why: '고조선은 우리 역사에서 처음 세워진 나라예요.' },
  { scene: '👑', title: '고조선을 세운 사람은 누구일까요?', right: '👑 단군왕검', wrong: ['👑 세종대왕', '⚓ 이순신'], why: '단군왕검이 고조선을 세웠다고 전해져요.' },
  { scene: '🐻🐯', title: '끝까지 참고 견뎌서 사람(웅녀)이 된 동물은?', right: '🐻 곰', wrong: ['🐯 호랑이', '🐰 토끼'], why: '호랑이는 참지 못하고 뛰쳐나갔고, 곰은 끝까지 참아 웅녀가 되었어요.' },
  { scene: '🤝', title: '"홍익인간"은 무슨 뜻일까요?', right: '🤝 널리 사람을 이롭게 하라', wrong: ['⚔️ 싸워서 이겨라', '💰 부자가 되어라'], why: '모든 사람을 이롭게 하라는 뜻으로, 지금도 우리 교육의 큰 뜻이에요.' },
  { scene: '🗿', title: '커다란 돌을 받쳐 만든 아주 옛날의 무덤은?', right: '고인돌', wrong: ['🗼 탑', '🏰 성'], why: '고인돌은 큰 돌을 받쳐 만든 옛날 무덤이에요. 우리나라에 아주 많아요.' },
  { scene: '📅', title: '고조선을 세운 것을 기념하는 날은?', right: '📅 개천절 (10월 3일)', wrong: ['📅 한글날 (10월 9일)', '📅 어린이날 (5월 5일)'], why: '개천절은 "하늘이 열린 날"이라는 뜻으로 10월 3일이에요.' },
  { scene: '☁️', title: '환웅이 하늘에서 데려온 신하가 아닌 것은?', right: '🦖 공룡', wrong: ['🌬️ 바람의 신(풍백)', '🌧️ 비의 신(우사)'], why: '환웅은 바람·비·구름을 다스리는 신하들과 함께 내려왔다고 해요.' },
];

const PLAN = ['cave', 'elder', 'cave', 'story', 'elder', 'cave', 'elder', 'elder', 'cave', 'elder', 'elder', 'elder'];
const NEED = 3;

function makeTray() {
  const good = [GOOD[0], GOOD[1], GOOD[Math.floor(Math.random() * 2)]].map((g, i) => ({ id: `g${i}`, icon: g[0], name: g[1], good: true }));
  const bad = sample(TEMPT, 3).map((t, i) => ({ id: `t${i}`, icon: t[0], name: t[1], good: false }));
  return shuffle([...good, ...bad]);
}

function CaveGame({ api }) {
  const later = useLater();
  const elders = useMemo(() => shuffle(ELDER), []);
  const storyTiles = useMemo(() => shuffle(STORY), []);
  const [step, setStep] = useState(0);
  const [ei, setEi] = useState(0);
  const [tray, setTray] = useState(makeTray);
  const [eaten, setEaten] = useState([]);
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [days, setDays] = useState(0);
  const [told, setTold] = useState(0);
  const kind = PLAN[step % PLAN.length];
  const elder = elders[ei % elders.length];
  const opts = useMemo(() => shuffle([elder.right, ...elder.wrong]), [elder]);
  const human = days >= 100;

  const next = () => {
    if (kind === 'elder') setEi((x) => x + 1);
    setStep((s) => s + 1);
    setTray(makeTray());
    setEaten([]);
    setBad([]);
    setBusy(false);
  };

  const feed = (it, e) => {
    if (busy || eaten.includes(it.id) || bad.includes(it.id)) return;
    if (!it.good) {
      setBad((b) => [...b, it.id]);
      api.miss(`${josa(it.name, '은/는')} 안 돼요! 곰은 쑥과 마늘만 먹고 참아야 해요.`);
      return;
    }
    playClick();
    const n = [...eaten, it.id];
    setEaten(n);
    if (n.length === NEED) {
      setBusy(true);
      const d = days + 25;
      setDays(d);
      if (d >= 100) playFanfare();
      else playCoin();
      api.hit(e.currentTarget, d >= 100 ? '100일을 참았어요! 곰이 사람(웅녀)이 되었어요!' : `동굴 속 ${d}일째! 곰이 꾹 참고 있어요.`);
      later(next, d >= 100 ? 2200 : 1500);
    }
  };

  const tell = (t, e) => {
    if (busy) return;
    if (t !== STORY[told]) {
      api.miss(`이야기 순서가 달라요. 다음은 '${STORY[told].slice(STORY[told].indexOf(' ') + 1)}'.`);
      return;
    }
    playClick();
    const n = told + 1;
    setTold(n);
    if (n === STORY.length) {
      setBusy(true);
      api.hit(e.currentTarget, '하늘의 환웅과 웅녀 사이에서 태어난 단군왕검이 고조선을 세웠어요.');
      later(next, 2000);
    }
  };

  const ask = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== elder.right) {
      setBad((b) => [...b, o]);
      api.miss('마을 어른의 이야기를 다시 떠올려 봐요!');
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, elder.why);
    later(next, 2000);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-amber-200 via-orange-100 to-lime-100">
      <Prompt sub={kind === 'cave' ? `쑥과 마늘 ${NEED}개를 먹여요 · 유혹은 꾹 참기!` : kind === 'story' ? '단군 이야기 순서대로' : '👴 마을 어른의 질문'}>
        {kind === 'cave' && (human ? '웅녀가 고조선 마을을 도와요!' : '곰이 사람이 되려면 100일을 참아야 해요!')}
        {kind === 'story' && '단군 이야기를 처음부터 들려줘요!'}
        {kind === 'elder' && elder.title}
      </Prompt>

      {/* 100-day tally */}
      <div className="flex items-center gap-2 rounded-xl border-[3px] border-slate-900 bg-stone-700 px-3 py-1">
        <span className="text-2xl">{human ? '👩' : '🐻'}</span>
        <div className="flex-1 h-3 rounded-full bg-stone-900 overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-lime-400 to-yellow-300" animate={{ width: `${Math.min(days, 100)}%` }} />
        </div>
        <span className="text-xs font-black text-amber-100">동굴 {Math.min(days, 100)} / 100일</span>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {kind === 'cave' && (
            <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full max-w-2xl flex flex-col items-center gap-2">
              <div className="relative w-56 h-28 rounded-t-full border-[4px] border-slate-900 bg-stone-800 flex items-end justify-center pb-1">
                <motion.span animate={busy ? { scale: [1, 1.3, 1] } : { y: [0, -3, 0] }} transition={{ duration: busy ? 0.6 : 1.6, repeat: busy ? 0 : Infinity }} className="text-6xl">
                  {human ? '👩' : '🐻'}
                </motion.span>
                <span className="absolute -right-10 bottom-0 text-4xl">{days < 50 ? '🐯' : ''}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 w-full">
                {tray.map((it) => (
                  <motion.button
                    key={it.id}
                    type="button"
                    onClick={(e) => feed(it, e)}
                    animate={eaten.includes(it.id) ? { scale: 0, opacity: 0 } : { y: [0, -5, 0] }}
                    transition={eaten.includes(it.id) ? { duration: 0.3 } : { duration: 1.2 + (it.id.charCodeAt(1) % 3) * 0.3, repeat: Infinity }}
                    className={`mario-btn min-h-[80px] rounded-2xl flex flex-col items-center justify-center cursor-pointer ${bad.includes(it.id) ? 'bg-slate-300 opacity-40' : 'bg-white'}`}
                  >
                    <span className="text-4xl">{it.icon}</span>
                    <span className="font-black">{it.name}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
          {kind === 'story' && (
            <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-2">
              {storyTiles.map((t) => {
                const n = STORY.indexOf(t);
                const done = n < told;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={(e) => tell(t, e)}
                    className={`mario-btn min-h-[56px] rounded-2xl px-3 text-left font-black cursor-pointer ${done ? 'bg-lime-200' : 'bg-white'}`}
                  >
                    {done ? `${n + 1}. ` : ''}
                    {t}
                  </button>
                );
              })}
            </motion.div>
          )}
          {kind === 'elder' && (
            <motion.div key={step} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="text-8xl">
              {elder.scene}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {kind === 'elder' && <OptionGrid opts={opts} bad={bad} onPick={ask} />}
    </div>
  );
}

export const game = {
  hero: '🐻',
  story: '우리 역사의 첫 나라, 고조선으로 시간 여행! 곰이 100일을 참고 사람이 되도록 돕고, 단군 이야기를 들려줘요.',
  howTo: [
    ['🧄', '쑥과 마늘만 먹여요'],
    ['🍯', '유혹은 꾹 참기!'],
    ['🏔️', '단군 이야기 순서대로'],
  ],
  goal: PLAN.length,
  Game: CaveGame,
};

export default function DangunCave(props) {
  return <ArcadeShell {...props} game={game} />;
}
