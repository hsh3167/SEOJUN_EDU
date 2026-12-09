import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, josa, shuffle, useLater } from '../kit';
import { playClick, playClack } from '../../../utils/sound';

/* 1-10 장난감 정리 대작전 — toys ride the belt; throw each into the right bin. */

const RULES = [
  {
    name: '색깔',
    bins: [
      ['빨강', '#F87171'],
      ['파랑', '#60A5FA'],
      ['노랑', '#FBBF24'],
    ],
    items: [
      ['🍎', '빨강'], ['🍓', '빨강'], ['🚒', '빨강'], ['🎈', '빨강'], ['🌹', '빨강'],
      ['👖', '파랑'], ['🐳', '파랑'], ['🧢', '파랑'], ['💧', '파랑'], ['🦋', '파랑'],
      ['🍋', '노랑'], ['🌻', '노랑'], ['🐥', '노랑'], ['⭐', '노랑'], ['🍌', '노랑'],
    ],
  },
  {
    name: '종류',
    bins: [
      ['동물', '#86EFAC'],
      ['탈것', '#93C5FD'],
      ['음식', '#FDBA74'],
    ],
    items: [
      ['🐶', '동물'], ['🐰', '동물'], ['🐘', '동물'], ['🐧', '동물'], ['🦒', '동물'],
      ['🚗', '탈것'], ['🚲', '탈것'], ['✈️', '탈것'], ['🚂', '탈것'], ['🚀', '탈것'],
      ['🍕', '음식'], ['🍩', '음식'], ['🍙', '음식'], ['🥕', '음식'], ['🍪', '음식'],
    ],
  },
  {
    name: '다리 수',
    bins: [
      ['다리 0개', '#C4B5FD'],
      ['다리 2개', '#FDE68A'],
      ['다리 4개', '#A7F3D0'],
    ],
    items: [
      ['🐟', '다리 0개'], ['🐍', '다리 0개'], ['🐌', '다리 0개'],
      ['🐔', '다리 2개'], ['🦆', '다리 2개'], ['🐧', '다리 2개'], ['🦩', '다리 2개'],
      ['🐶', '다리 4개'], ['🐷', '다리 4개'], ['🐮', '다리 4개'], ['🦁', '다리 4개'],
    ],
  },
  {
    name: '모양',
    bins: [
      ['동그라미', '#FCA5A5'],
      ['세모', '#FDE047'],
      ['네모', '#93C5FD'],
    ],
    items: [
      ['⚽', '동그라미'], ['🍪', '동그라미'], ['🕒', '동그라미'], ['🍩', '동그라미'],
      ['🔺', '세모'], ['🍙', '세모'], ['⚠️', '세모'], ['🍕', '세모'],
      ['📺', '네모'], ['🎁', '네모'], ['📦', '네모'], ['🖼️', '네모'],
    ],
  },
];

const PER_RULE = 6;

function makeQueue(r) {
  const rule = RULES[r % RULES.length];
  const items = shuffle(rule.items).slice(0, PER_RULE).map(([icon, bin], i) => ({ id: `${r}-${i}`, icon, bin }));
  return { rule, items };
}

function BeltGame({ api }) {
  const later = useLater();
  const [r, setR] = useState(0);
  const { rule, items } = useMemo(() => makeQueue(r), [r]);
  const [i, setI] = useState(0);
  const [counts, setCounts] = useState({});
  const [fly, setFly] = useState(null);
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState(null); // after a rule: which bin has the most?
  const countsRef = useRef({});
  const item = items[i];
  const speed = Math.max(4.5, 8 - r * 0.8);

  const advance = () => {
    setFly(null);
    setBusy(false);
    if (i + 1 >= items.length) {
      const sorted = rule.bins.map(([b]) => [b, countsRef.current[b] || 0]).sort((a, b) => b[1] - a[1]);
      if (sorted[0][1] > sorted[1][1]) {
        setBusy(true);
        setAsk(sorted[0][0]);
        api.say(`${rule.name} 정리 끝! 상자 속 개수를 세어 봐요. 가장 많은 상자는 어느 것일까요?`, 'info');
      } else {
        // a tie: no question, just move on (the belt stays empty meanwhile)
        setBusy(true);
        setAsk('done');
        api.say(`${rule.name} 정리 끝! 다음은 새 규칙!`, 'info');
        later(nextRule, 1600);
      }
    } else {
      setI((x) => x + 1);
    }
  };

  function nextRule() {
    setAsk(null);
    setBusy(false);
    setR((x) => x + 1);
    setI(0);
    setCounts({});
    countsRef.current = {};
  }

  const fell = () => {
    if (busy) return;
    setBusy(true);
    api.miss(`앗, 떨어졌어요! ${item.icon} 장난감은 '${item.bin}' 상자에 넣어야 해요.`);
    later(advance, 1200);
  };

  const throwTo = (bin, idx, e) => {
    if (ask) {
      if (bin === ask) {
        playClack();
        api.hit(e.currentTarget, `${josa(bin, '이/가')} ${countsRef.current[bin]}개로 가장 많아요! 분류하면 세기 쉬워요.`);
        setAsk('done');
        later(nextRule, 1500);
      } else if (ask !== 'done') {
        api.miss(`${josa(bin, '은/는')} ${countsRef.current[bin] || 0}개예요. 상자마다 적힌 개수를 비교해 봐요!`);
      }
      return;
    }
    if (busy || !item) return;
    playClick();
    if (bin === item.bin) {
      setBusy(true);
      playClack();
      setFly(idx);
      countsRef.current = { ...countsRef.current, [bin]: (countsRef.current[bin] || 0) + 1 };
      setCounts(countsRef.current);
      api.hit(e.currentTarget, `${item.icon} → ${bin}!`);
      later(advance, 650);
    } else {
      api.miss(`${item.icon} 장난감은 '${bin}' 상자가 아니에요. ${josa(rule.name, '을/를')} 잘 봐요!`);
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-violet-100 to-pink-100 overflow-hidden">
      <Prompt sub={ask && ask !== 'done' ? '상자 아래 개수를 비교해요' : `${PER_RULE}개 중 ${i + 1}번째 장난감`}>
        {ask && ask !== 'done' ? '📊 가장 많이 들어간 상자를 눌러요!' : `🧸 ${rule.name}에 따라 상자에 넣어요!`}
      </Prompt>

      {/* belt */}
      <div className="relative flex-1 min-h-0 flex items-center">
        <div className="absolute inset-x-0 top-1/2 h-16 -translate-y-1/2 rounded-full border-[3px] border-slate-900 bg-slate-500 bg-[repeating-linear-gradient(90deg,#64748b_0_18px,#475569_18px_36px)]" />
        <div className="absolute right-0 top-1/2 translate-y-6 text-4xl">🕳️</div>
        {item && !ask && (
          <motion.div
            key={item.id}
            initial={{ left: '-12%', y: 0, opacity: 1 }}
            animate={fly !== null ? { y: 260, opacity: 0, scale: 0.6 } : { left: '92%' }}
            transition={fly !== null ? { duration: 0.5 } : { duration: speed, ease: 'linear' }}
            onAnimationComplete={() => {
              if (fly === null) fell();
            }}
            className="absolute top-1/2 -translate-y-[85%] text-6xl md:text-7xl"
          >
            {item.icon}
          </motion.div>
        )}
      </div>

      {/* bins */}
      <div className="grid grid-cols-3 gap-3">
        {rule.bins.map(([bin, color], idx) => (
          <button
            key={bin}
            type="button"
            onClick={(e) => throwTo(bin, idx, e)}
            className="mario-btn min-h-[96px] rounded-2xl flex flex-col items-center justify-center cursor-pointer"
            style={{ backgroundColor: color }}
          >
            <span className="font-game text-2xl text-slate-950">📦 {bin}</span>
            <span className={`font-black text-slate-800 ${ask ? 'text-2xl font-game' : 'text-sm'}`}>{counts[bin] || 0}개</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export const game = {
  hero: '🧸',
  story: '장난감 공장의 벨트 위로 장난감이 줄줄이 와요! 떨어지기 전에 규칙에 맞는 상자에 넣어요.',
  howTo: [
    ['📏', '정리 규칙을 봐요'],
    ['📦', '알맞은 상자를 눌러요'],
    ['📊', '가장 많은 상자는?'],
  ],
  goal: 20,
  Game: BeltGame,
};

export default function SortBelt(props) {
  return <ArcadeShell {...props} game={game} />;
}
