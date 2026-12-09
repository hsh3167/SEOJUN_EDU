import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, pickOne, rand, shuffle, useLater } from '../kit';

/* 1-4 도형 설계사 — shapes drift around the sky; catch the ones that fit the order. */

const KINDS = {
  circle: { name: '원', corners: 0 },
  triangle: { name: '삼각형', corners: 3 },
  square: { name: '사각형', corners: 4 },
  rect: { name: '사각형', corners: 4 },
  pentagon: { name: '오각형', corners: 5 },
  hexagon: { name: '육각형', corners: 6 },
};
const COLORS = ['#F87171', '#60A5FA', '#FBBF24', '#34D399', '#C084FC', '#FB923C'];

function poly(n, r = 40, c = 50) {
  return Array.from({ length: n }, (_, i) => {
    const a = (-90 + (360 / n) * i) * (Math.PI / 180);
    return `${c + r * Math.cos(a)},${c + r * Math.sin(a)}`;
  }).join(' ');
}

function ShapeSvg({ kind, color, rot }) {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" style={{ transform: `rotate(${rot}deg)` }}>
      {kind === 'circle' && <circle cx="50" cy="50" r="40" fill={color} stroke="#0f172a" strokeWidth="5" />}
      {kind === 'triangle' && <polygon points={poly(3, 44, 56)} fill={color} stroke="#0f172a" strokeWidth="5" strokeLinejoin="round" />}
      {kind === 'square' && <rect x="12" y="12" width="76" height="76" fill={color} stroke="#0f172a" strokeWidth="5" strokeLinejoin="round" />}
      {kind === 'rect' && <rect x="6" y="26" width="88" height="48" fill={color} stroke="#0f172a" strokeWidth="5" strokeLinejoin="round" />}
      {kind === 'pentagon' && <polygon points={poly(5, 42, 52)} fill={color} stroke="#0f172a" strokeWidth="5" strokeLinejoin="round" />}
      {kind === 'hexagon' && <polygon points={poly(6, 42)} fill={color} stroke="#0f172a" strokeWidth="5" strokeLinejoin="round" />}
    </svg>
  );
}

const ORDERS = [
  { text: '삼각형을 모두 잡아요!', test: (k) => k === 'triangle', why: '변과 꼭짓점이 3개' },
  { text: '사각형을 모두 잡아요!', test: (k) => k === 'square' || k === 'rect', why: '변과 꼭짓점이 4개' },
  { text: '원을 모두 잡아요!', test: (k) => k === 'circle', why: '곧은 선도 꼭짓점도 없는 동그란 모양' },
  { text: '오각형을 모두 잡아요!', test: (k) => k === 'pentagon', why: '변과 꼭짓점이 5개' },
  { text: '육각형을 모두 잡아요!', test: (k) => k === 'hexagon', why: '변과 꼭짓점이 6개' },
  { text: '꼭짓점이 4개인 도형을 잡아요!', test: (k) => KINDS[k].corners === 4, why: '꼭짓점 4개 = 사각형' },
  { text: '꼭짓점이 없는 도형을 잡아요!', test: (k) => k === 'circle', why: '원은 꼭짓점이 없어요' },
  { text: '변이 5개보다 많은 도형을 잡아요!', test: (k) => KINDS[k].corners > 5, why: '변이 6개인 육각형' },
  { text: '곧은 선으로 둘러싸인 도형을 잡아요!', test: (k) => k !== 'circle', why: '원만 빼고 모두 곧은 선이에요' },
];

function makeWave(w) {
  const order = w < 5 ? ORDERS[w] : pickOne(ORDERS);
  const kinds = Object.keys(KINDS);
  const shapes = [];
  const want = order.test === ORDERS[8].test ? 4 : rand(2, 3);
  const good = kinds.filter(order.test);
  const bad = kinds.filter((k) => !order.test(k));
  for (let i = 0; i < want; i += 1) shapes.push(pickOne(good));
  const others = order.test === ORDERS[8].test ? 2 : rand(4, 5);
  for (let i = 0; i < others; i += 1) shapes.push(pickOne(bad));
  // spread over a loose grid so nothing overlaps
  const cells = shuffle(Array.from({ length: 12 }, (_, i) => i)).slice(0, shapes.length);
  return {
    order,
    shapes: shuffle(shapes).map((kind, i) => ({
      id: `${w}-${i}`,
      kind,
      good: order.test(kind),
      color: pickOne(COLORS),
      rot: kind === 'circle' ? 0 : rand(-40, 40),
      size: rand(78, 112),
      col: cells[i] % 4,
      row: Math.floor(cells[i] / 4),
      drift: rand(10, 26) * (Math.random() < 0.5 ? -1 : 1),
      dur: rand(28, 42) / 10,
    })),
  };
}

function HuntGame({ api }) {
  const later = useLater();
  const [w, setW] = useState(0);
  const wave = useMemo(() => makeWave(w), [w]);
  const [caught, setCaught] = useState(() => new Set());
  const [wrong, setWrong] = useState(null);
  const [cleared, setCleared] = useState(false);

  const left = wave.shapes.filter((s) => s.good && !caught.has(s.id)).length;

  const tap = (s, e) => {
    if (caught.has(s.id)) return;
    if (s.good) {
      const next = new Set(caught).add(s.id);
      setCaught(next);
      api.hit(e.currentTarget, `${KINDS[s.kind].name}! ${wave.order.why}.`);
      if (wave.shapes.filter((x) => x.good && !next.has(x.id)).length === 0) {
        setCleared(true);
        later(() => {
          setCleared(false);
          setCaught(new Set());
          setW((x) => x + 1);
        }, 1100);
      }
    } else {
      setWrong(s.id);
      const c = KINDS[s.kind].corners;
      api.miss(`그건 ${KINDS[s.kind].name}이에요. ${c ? `꼭짓점이 ${c}개!` : '꼭짓점이 없어요!'} ${wave.order.text}`);
      later(() => setWrong(null), 1400);
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-indigo-200 via-sky-100 to-pink-100">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Prompt sub={`남은 도형 ${left}개`}>🎯 {wave.order.text}</Prompt>
        </div>
        <div className="text-5xl">🥅</div>
      </div>
      <div className="relative flex-1 min-h-0 grid grid-cols-4 grid-rows-3">
        <AnimatePresence>
          {wave.shapes.map((s) =>
            caught.has(s.id) ? null : (
              <motion.button
                type="button"
                key={s.id}
                onClick={(e) => tap(s, e)}
                aria-label="도형"
                initial={{ scale: 0, opacity: 0 }}
                animate={
                  wrong === s.id
                    ? { x: [0, -12, 12, -6, 0], scale: 1, opacity: 1 }
                    : { scale: 1, opacity: 1, x: [0, s.drift, 0, -s.drift, 0], y: [0, -s.drift / 2, 0, s.drift / 2, 0] }
                }
                exit={{ scale: 1.6, opacity: 0, rotate: 90, transition: { duration: 0.35 } }}
                transition={
                  wrong === s.id
                    ? { duration: 0.4 }
                    : {
                        x: { duration: s.dur, repeat: Infinity, ease: 'easeInOut' },
                        y: { duration: s.dur, repeat: Infinity, ease: 'easeInOut' },
                        scale: { duration: 0.3 },
                        opacity: { duration: 0.3 },
                      }
                }
                style={{ gridColumn: s.col + 1, gridRow: s.row + 1, width: s.size, height: s.size }}
                className="relative place-self-center cursor-pointer"
              >
                <ShapeSvg kind={s.kind} color={s.color} rot={s.rot} />
                {wrong === s.id && (
                  <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-slate-900 bg-white px-2 text-sm font-black text-slate-900">
                    {KINDS[s.kind].name} · {KINDS[s.kind].corners ? `꼭짓점 ${KINDS[s.kind].corners}개` : "꼭짓점 없음"}
                  </span>
                )}
              </motion.button>
            ),
          )}
        </AnimatePresence>
        <AnimatePresence>
          {cleared && (
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
            >
              <span className="rounded-3xl border-4 border-slate-900 bg-white px-6 py-3 font-game text-3xl text-[#22B14C] shadow-[0_6px_0_#0f172a]">
                주문 완료! 📦
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export const game = {
  hero: '🥅',
  story: '하늘에 도형들이 둥둥 떠다녀요! 주문서에 맞는 도형만 골라서 잡아 주세요.',
  howTo: [
    ['📜', '주문서를 읽어요'],
    ['🔺', '맞는 도형을 눌러 잡아요'],
    ['❌', '다른 도형은 잡지 말아요'],
  ],
  goal: 16,
  Game: HuntGame,
};

export default function ShapeHunt(props) {
  return <ArcadeShell {...props} game={game} />;
}
