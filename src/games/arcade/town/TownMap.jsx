import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, josa, shuffle, useLater } from '../kit';
import { playClack, playClick } from '../../../utils/sound';

/* 4-1 우리 마을 지도 만들기 — read what a place does and build it on the map,
   then follow directions on the finished map ("학교에서 아래로 두 칸"). */

const PLACES = [
  { id: 'school', icon: '🏫', name: '학교', clue: '친구들과 선생님이 함께 공부하는 곳', at: [0, 0] },
  { id: 'hospital', icon: '🏥', name: '병원', clue: '몸이 아플 때 의사 선생님이 치료해 주는 곳', at: [0, 2] },
  { id: 'library', icon: '📚', name: '도서관', clue: '책을 빌려 조용히 읽을 수 있는 곳', at: [0, 3] },
  { id: 'police', icon: '🚓', name: '경찰서', clue: '마을의 안전을 지키고 잃어버린 물건을 맡아 주는 곳', at: [1, 0] },
  { id: 'market', icon: '🏪', name: '시장', clue: '채소와 과일 같은 물건을 사는 곳', at: [2, 0] },
  { id: 'post', icon: '📮', name: '우체국', clue: '편지나 소포를 보내는 곳', at: [2, 1] },
  { id: 'fire', icon: '🚒', name: '소방서', clue: '불이 나면 소방관이 출동하는 곳', at: [2, 3] },
];
const ROWS = 3;
const COLS = 4;
const DIRS = [
  ['위쪽', -1, 0],
  ['아래쪽', 1, 0],
  ['왼쪽', 0, -1],
  ['오른쪽', 0, 1],
];
const STEP_KO = ['', '한', '두', '세'];

function placeAt(r, c) {
  return PLACES.find((p) => p.at[0] === r && p.at[1] === c) || null;
}

/* All "from X go N steps <dir>" questions that land on a building. */
function directionQuestions() {
  const qs = [];
  for (const from of PLACES) {
    for (const [dname, dr, dc] of DIRS) {
      for (let n = 1; n <= 3; n += 1) {
        const r = from.at[0] + dr * n;
        const c = from.at[1] + dc * n;
        if (r < 0 || r >= ROWS || c < 0 || c >= COLS) continue;
        const to = placeAt(r, c);
        if (to) qs.push({ from, to, text: `${from.icon} ${from.name}에서 ${dname}으로 ${n === 1 ? '바로 한' : STEP_KO[n]} 칸 가면 어디일까요?` });
      }
    }
  }
  return qs;
}

const BUILD = 7;
const ROUTE = 5;

function MapGame({ api }) {
  const later = useLater();
  const order = useMemo(() => shuffle(PLACES), []);
  const route = useMemo(() => shuffle(directionQuestions()).slice(0, ROUTE), []);
  const [step, setStep] = useState(0);
  const [built, setBuilt] = useState([]);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState([]);
  const [walker, setWalker] = useState(null);
  const palette = useMemo(() => shuffle(PLACES), []);
  const building = step < BUILD;
  const target = building ? order[step] : null;
  const q = building ? null : route[(step - BUILD) % route.length];

  const next = () => {
    setStep((s) => s + 1);
    setBusy(false);
    setBad([]);
    setWalker(null);
  };

  const pickPlace = (p, e) => {
    if (busy || !building || bad.includes(p.id) || built.includes(p.id)) return;
    playClick();
    if (p.id !== target.id) {
      setBad((b) => [...b, p.id]);
      api.miss(`${josa(p.name, '은/는')} ${p.clue}이에요.`);
      return;
    }
    setBusy(true);
    playClack();
    setBuilt((b) => [...b, p.id]);
    api.hit(e.currentTarget, `${p.icon} ${p.name}! ${p.clue}이에요.`);
    later(next, 1300);
  };

  const tapCell = (r, c, e) => {
    if (busy || building) return;
    const p = placeAt(r, c);
    if (!p || p.id !== q.to.id) {
      api.miss(`${q.from.name}에서 출발해서 손가락으로 한 칸씩 세어 봐요!`);
      return;
    }
    setBusy(true);
    setWalker([r, c]);
    api.hit(e.currentTarget, `${q.to.icon} ${q.to.name}에 도착!`);
    later(next, 1400);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-lime-100 to-emerald-100">
      <Prompt sub={building ? `🏗️ 마을 짓기 ${built.length} / ${BUILD}` : '🗺️ 지도에서 도착할 곳을 눌러요'}>
        {building ? `"${target.clue}"을 지어요!` : q.text}
      </Prompt>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        <div
          className="grid gap-1.5 rounded-3xl border-[4px] border-slate-900 bg-[#9CA3AF] p-1.5 h-full max-h-[420px] aspect-[4/3]"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0,1fr))`, gridTemplateRows: `repeat(${ROWS}, minmax(0,1fr))` }}
        >
          {Array.from({ length: ROWS * COLS }, (_, k) => {
            const r = Math.floor(k / COLS);
            const c = k % COLS;
            const p = placeAt(r, c);
            const shown = p && built.includes(p.id);
            const isFrom = q && p && q.from.id === p.id;
            const isWalk = walker && walker[0] === r && walker[1] === c;
            return (
              <button
                key={k}
                type="button"
                onClick={(e) => tapCell(r, c, e)}
                className={`relative rounded-xl border-[3px] flex flex-col items-center justify-center cursor-pointer
                  ${p ? 'border-slate-900 bg-lime-200' : 'border-transparent bg-[repeating-linear-gradient(90deg,#6B7280_0_14px,#F8FAFC_14px_18px)] bg-[length:100%_6px] bg-no-repeat bg-center bg-slate-500'}
                  ${isFrom ? 'ring-4 ring-red-500' : ''} ${isWalk ? 'ring-4 ring-amber-400' : ''}`}
              >
                {p && (shown ? (
                  <motion.span initial={{ y: -40, scale: 0.4 }} animate={{ y: 0, scale: 1 }} className="text-4xl md:text-5xl">
                    {p.icon}
                  </motion.span>
                ) : (
                  <span className="text-2xl text-slate-500">🚧</span>
                ))}
                {p && shown && <span className="text-xs md:text-sm font-black text-slate-800">{p.name}</span>}
                {isFrom && <span className="absolute -top-2 -left-2 text-2xl">📍</span>}
                {isWalk && <span className="absolute -top-2 -right-2 text-2xl">🚶</span>}
              </button>
            );
          })}
        </div>
      </div>

      {building && (
        <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
          {palette.map((p) => {
            const done = built.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                onClick={(e) => pickPlace(p, e)}
                className={`mario-btn min-h-[68px] rounded-2xl flex flex-col items-center justify-center cursor-pointer
                  ${done ? 'bg-lime-200 opacity-40' : bad.includes(p.id) ? 'bg-slate-300 opacity-60' : 'bg-white'}`}
              >
                <span className="text-3xl">{p.icon}</span>
                <span className="text-xs md:text-sm font-black">{p.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🗺️',
  story: '우리 마을 지도를 완성해요! 하는 일을 듣고 알맞은 건물을 지은 뒤, 지도에서 길을 찾아가요.',
  howTo: [
    ['🏗️', '하는 일 듣고 건물 짓기'],
    ['📍', '출발점을 찾아요'],
    ['👆', '몇 칸 가서 도착!'],
  ],
  goal: BUILD + ROUTE,
  Game: MapGame,
};

export default function TownMap(props) {
  return <ArcadeShell {...props} game={game} />;
}

