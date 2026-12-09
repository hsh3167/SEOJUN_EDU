import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, sample, shuffle, useLater } from '../kit';
import { playClick, playUpgrade } from '../../../utils/sound';

/* 3-4 쑥쑥 성장 앨범 — fill the album: life stages in order, baby-then vs.
   me-now cards, special days, and what helps me grow taller. */

const LIFE = [
  ['👶', '아기'],
  ['🧒', '어린이'],
  ['🧑', '어른'],
  ['👴', '할아버지'],
];

const THEN_NOW = [
  ['🍼', '우유병으로 먹기', 'then'],
  ['🐛', '엉금엉금 기어 다니기', 'then'],
  ['🗣️', '"옹알옹알" 옹알이', 'then'],
  ['🧷', '기저귀 차기', 'then'],
  ['🛏️', '하루 종일 거의 자기', 'then'],
  ['📖', '혼자 책 읽기', 'now'],
  ['🚲', '자전거 타기', 'now'],
  ['👕', '혼자 옷 입기', 'now'],
  ['✏️', '받아쓰기 하기', 'now'],
  ['🎒', '혼자 학교 가기', 'now'],
];

const DAYS = [
  {
    scene: '👶🎂 💯',
    title: '태어난 지 100일이 된 날을 축하하는 잔치는?',
    right: '🎂 백일',
    wrong: ['🎎 돌잔치', '🎓 졸업식'],
    why: '태어난 지 100일을 축하하는 것을 백일이라고 해요.',
  },
  {
    scene: '👶🎂 1️⃣',
    title: '아기의 첫 번째 생일에 여는 잔치는?',
    right: '🎎 돌잔치',
    wrong: ['🎂 백일', '🎒 입학식'],
    why: '첫 생일에는 돌잔치를 열어 아기가 건강하게 자란 것을 축하해요.',
  },
  {
    scene: '👶✏️🧵💰',
    title: '돌잔치에서 아기가 상 위의 물건을 하나 집는 놀이는?',
    right: '🧵 돌잡이',
    wrong: ['🎯 다트 놀이', '🧩 퍼즐 맞추기'],
    why: '연필, 실, 돈 중 무엇을 잡는지 보며 아기의 앞날을 축복해요.',
  },
  {
    scene: '📸👶➡️🧒',
    title: '내가 어떻게 자랐는지 알아보는 좋은 방법은?',
    right: '📸 아기 때 사진과 지금 사진 비교하기',
    wrong: ['🔮 점쟁이에게 물어보기', '📺 만화 보기'],
    why: '사진, 일기, 가족의 이야기로 내가 자라 온 모습을 알 수 있어요.',
  },
  {
    scene: '💌👨‍👩‍👧',
    title: '나를 키워 주신 가족께 고마운 마음을 전하는 방법은?',
    right: '💌 "사랑해요, 고마워요" 편지 쓰기',
    wrong: ['🙄 불러도 대답하지 않기', '🚪 방문을 쾅 닫기'],
    why: '말과 편지로 고마운 마음을 표현해 봐요.',
  },
];

const GROW = [
  ['🥛', '골고루 먹기', true],
  ['😴', '밤에 푹 자기', true],
  ['⚽', '즐겁게 운동하기', true],
  ['🍟', '패스트푸드만 먹기', false],
  ['🌙', '밤새 깨어 있기', false],
  ['🛋️', '하루 종일 누워 있기', false],
];

const PLAN = ['life', 'thenNow', 'thenNow', 'day', 'grow', 'thenNow', 'thenNow', 'day', 'life', 'thenNow', 'day', 'thenNow'];

function Life({ onDone, miss }) {
  const cards = useMemo(() => shuffle(LIFE), []);
  const [placed, setPlaced] = useState(0);
  const tap = (name, e) => {
    const want = LIFE[placed][1];
    if (name !== want) {
      miss(`앨범의 ${placed + 1}번째 칸은 '${want}' 차례예요. 사람은 아기 → 어린이 → 어른 → 노인으로 자라요.`);
      return;
    }
    playClick();
    const n = placed + 1;
    setPlaced(n);
    if (n === LIFE.length) onDone(e.currentTarget);
  };
  return (
    <div className="h-full flex flex-col items-center justify-center gap-4">
      <div className="flex items-end gap-2 md:gap-4">
        {LIFE.map(([icon, name], i) => (
          <div key={name} className="flex flex-col items-center gap-1">
            <div className="w-16 h-20 md:w-24 md:h-28 rounded-xl border-[3px] border-slate-900 bg-white shadow-[0_4px_0_#0f172a] flex items-center justify-center text-4xl md:text-6xl">
              {i < placed ? icon : <span className="text-slate-300 font-game">{i + 1}</span>}
            </div>
            <span className="text-xs font-black text-slate-600">{i < placed ? name : '?'}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        {cards.map(([icon, name]) => {
          const used = LIFE.findIndex((l) => l[1] === name) < placed;
          return (
            <button
              key={name}
              type="button"
              disabled={used}
              onClick={(e) => tap(name, e)}
              className={`mario-btn w-20 h-24 md:w-24 md:h-28 rounded-xl flex flex-col items-center justify-center cursor-pointer ${used ? 'opacity-20 bg-white' : 'bg-amber-50'}`}
            >
              <span className="text-4xl md:text-5xl">{icon}</span>
              <span className="text-xs md:text-sm font-black">{name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Grow({ onDone, miss }) {
  const opts = useMemo(() => shuffle(GROW), []);
  const [got, setGot] = useState([]);
  const tap = (g, e) => {
    if (got.includes(g[1])) return;
    if (!g[2]) {
      miss(`${g[1]}… 그러면 키가 잘 자라지 않아요!`);
      return;
    }
    playUpgrade();
    const n = [...got, g[1]];
    setGot(n);
    if (n.length === 3) onDone(e.currentTarget);
  };
  return (
    <div className="h-full flex items-center justify-center gap-6">
      <div className="relative h-full max-h-72 w-24 rounded-xl border-[3px] border-slate-900 bg-white flex items-end justify-center overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="absolute left-0 w-3 h-0.5 bg-slate-400" style={{ bottom: `${(i + 1) * 15}%` }} />
        ))}
        <motion.div animate={{ fontSize: `${56 + got.length * 26}px` }} className="leading-none">
          🧒
        </motion.div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {opts.map((g) => (
          <button
            key={g[1]}
            type="button"
            onClick={(e) => tap(g, e)}
            className={`mario-btn min-h-[64px] rounded-2xl px-3 flex items-center gap-2 cursor-pointer ${got.includes(g[1]) ? 'bg-lime-200' : 'bg-white'}`}
          >
            <span className="text-3xl">{got.includes(g[1]) ? '✅' : g[0]}</span>
            <span className="text-sm md:text-base font-black">{g[1]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function AlbumGame({ api }) {
  const later = useLater();
  const cards = useMemo(() => shuffle([...sample(THEN_NOW.filter((c) => c[2] === 'then'), 3), ...sample(THEN_NOW.filter((c) => c[2] === 'now'), 3)]), []);
  const days = useMemo(() => shuffle(DAYS), []);
  const [step, setStep] = useState(0);
  const [ci, setCi] = useState(0);
  const [di, setDi] = useState(0);
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [pages, setPages] = useState({ then: [], now: [] });
  const kind = PLAN[step % PLAN.length];
  const card = cards[ci % cards.length];
  const day = days[di % days.length];
  const dayOpts = useMemo(() => shuffle([day.right, ...day.wrong]), [day]);

  const next = () => {
    if (kind === 'thenNow') setCi((x) => x + 1);
    if (kind === 'day') setDi((x) => x + 1);
    setStep((s) => s + 1);
    setBad([]);
    setBusy(false);
  };
  const win = (el, text, ms = 1400) => {
    setBusy(true);
    api.hit(el, text);
    later(next, ms);
  };
  const sortCard = (side, e) => {
    if (busy) return;
    if (side !== card[2]) {
      api.miss(card[2] === 'then' ? `${card[1]}… 지금도 그럴까요? 아기 때 일이에요!` : `${card[1]}… 아기는 할 수 없어요. 지금 할 수 있는 일이에요!`);
      return;
    }
    playClick();
    setPages((p) => ({ ...p, [side]: [...p[side], card[0]] }));
    win(e.currentTarget, side === 'then' ? `${card[1]}, 아기 때 모습이에요.` : `${card[1]}, 지금은 할 수 있어요!`, 900);
  };
  const pickDay = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== day.right) {
      setBad((b) => [...b, o]);
      api.miss('다시 생각해 봐요!');
      return;
    }
    win(e.currentTarget, day.why, 1800);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-amber-100 to-rose-100">
      <Prompt sub="📸 쑥쑥 성장 앨범">
        {kind === 'life' && '사람이 자라는 순서대로 사진을 붙여요!'}
        {kind === 'thenNow' && '이 사진은 아기 때일까요, 지금일까요?'}
        {kind === 'day' && day.title}
        {kind === 'grow' && '키가 쑥쑥 크는 방법 3가지를 골라요!'}
      </Prompt>
      <div className="relative flex-1 min-h-0">
        {kind === 'life' && <Life key={step} onDone={(el) => win(el, '아기 → 어린이 → 어른 → 노인으로 자라요!')} miss={api.miss} />}
        {kind === 'grow' && <Grow key={step} onDone={(el) => win(el, '잘 먹고, 잘 자고, 많이 움직이면 쑥쑥 자라요!')} miss={api.miss} />}
        {kind === 'thenNow' && (
          <div className="h-full grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="h-full max-h-64 rounded-2xl border-[3px] border-slate-900 bg-sky-50 p-2 flex flex-wrap content-start gap-1 text-3xl">
              <span className="w-full text-sm font-black text-sky-800">👶 아기 때</span>
              {pages.then.map((x, i) => (
                <span key={i}>{x}</span>
              ))}
            </div>
            <motion.div
              key={ci}
              initial={{ scale: 0.4, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-36 md:w-44 rounded-xl border-[4px] border-slate-900 bg-white p-2 pb-4 shadow-[0_6px_0_#0f172a] flex flex-col items-center gap-1"
            >
              <span className="text-6xl md:text-7xl">{card[0]}</span>
              <span className="text-sm md:text-base font-black text-center">{card[1]}</span>
            </motion.div>
            <div className="h-full max-h-64 rounded-2xl border-[3px] border-slate-900 bg-lime-50 p-2 flex flex-wrap content-start gap-1 text-3xl">
              <span className="w-full text-sm font-black text-lime-800">🧒 지금</span>
              {pages.now.map((x, i) => (
                <span key={i}>{x}</span>
              ))}
            </div>
          </div>
        )}
        {kind === 'day' && (
          <div className="h-full flex items-center justify-center text-7xl md:text-8xl">{day.scene}</div>
        )}
      </div>
      {kind === 'thenNow' && (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={(e) => sortCard('then', e)} className="mario-btn min-h-[72px] rounded-2xl bg-sky-200 font-game text-2xl cursor-pointer">
            ⬅️ 👶 아기 때
          </button>
          <button type="button" onClick={(e) => sortCard('now', e)} className="mario-btn min-h-[72px] rounded-2xl bg-lime-200 font-game text-2xl cursor-pointer">
            🧒 지금 ➡️
          </button>
        </div>
      )}
      {kind === 'day' && <OptionGrid opts={dayOpts} bad={bad} onPick={pickDay} />}
    </div>
  );
}

export const game = {
  hero: '📸',
  story: '쑥쑥 성장 앨범을 펼쳐요! 아기 때부터 지금까지 자란 모습을 사진으로 붙이고, 특별한 날도 알아봐요.',
  howTo: [
    ['🖼️', '자라는 순서대로 붙이기'],
    ['👶', '아기 때? 지금?'],
    ['🎂', '백일 · 돌잔치 알기'],
  ],
  goal: 12,
  Game: AlbumGame,
};

export default function GrowthAlbum(props) {
  return <ArcadeShell {...props} game={game} />;
}
