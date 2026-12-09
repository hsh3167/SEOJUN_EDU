import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, TimerBar, josa, rand, readKo, useCountdown, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/* 1-1 백 블록 공장 — load the truck with 100 / 10 / 1 blocks for each order. */

const TIME = 35;
const PIECES = [
  { v: 100, label: '백', color: '#3B82F6', w: 'w-12 h-12 md:w-14 md:h-14', grid: true },
  { v: 10, label: '십', color: '#22C55E', w: 'w-3.5 h-12 md:h-14', grid: false },
  { v: 1, label: '일', color: '#FACC15', w: 'w-3.5 h-3.5', grid: false },
];

function makeOrder(i) {
  const h = rand(1, 9);
  const t = i < 2 ? rand(1, 9) : rand(0, 9);
  const o = i < 2 ? rand(1, 9) : rand(0, 9);
  const n = h * 100 + t * 10 + o;
  const mode = i % 3 === 1 ? 'read' : i % 3 === 2 ? 'place' : 'digits';
  return { n, h, t, o, mode };
}

function orderText(o) {
  if (o.mode === 'read') return `"${readKo(o.n)}"`;
  if (o.mode === 'place') return `100이 ${o.h}개, 10이 ${o.t}개, 1이 ${o.o}개`;
  return `${o.n}`;
}

function Piece({ v, small }) {
  const p = PIECES.find((x) => x.v === v);
  if (v === 100) {
    return (
      <div
        className={`${small ? 'w-9 h-9' : p.w} rounded-sm border-2 border-slate-900`}
        style={{
          backgroundColor: p.color,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)',
          backgroundSize: '10% 10%',
        }}
      />
    );
  }
  if (v === 10) {
    return <div className={`${small ? 'w-2.5 h-9' : p.w} rounded-sm border-2 border-slate-900`} style={{ backgroundColor: p.color }} />;
  }
  return <div className={`${small ? 'w-2.5 h-2.5' : p.w} rounded-[2px] border-2 border-slate-900`} style={{ backgroundColor: p.color }} />;
}

function TruckGame({ api }) {
  const later = useLater();
  const [i, setI] = useState(0);
  const [order, setOrder] = useState(() => makeOrder(0));
  const [load, setLoad] = useState({ 100: 0, 10: 0, 1: 0 });
  const [state, setState] = useState('load'); // load | drive | wait
  const [shakeKey, setShakeKey] = useState(0);
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(null); // the place value to look at after a miss

  const total = load[100] * 100 + load[10] * 10 + load[1];

  const nextOrder = () => {
    const k = i + 1;
    setI(k);
    setOrder(makeOrder(k));
    setLoad({ 100: 0, 10: 0, 1: 0 });
    setState('load');
    setTries(0);
    setHint(null);
  };

  const left = useCountdown(TIME, {
    roundKey: i,
    running: state === 'load',
    onExpire: () => {
      setState('wait');
      api.miss(`시간 끝! ${josa(order.n, '은/는')} 100이 ${order.h}개, 10이 ${order.t}개, 1이 ${order.o}개예요.`);
      later(nextOrder, 2600);
    },
  });

  const add = (v) => {
    if (state !== 'load') return;
    if (load[v] >= 9) {
      api.say(`${v === 100 ? '백' : v === 10 ? '십' : '일'} 블록은 9개까지만 실을 수 있어요. 10개면 한 단계 큰 블록이 돼요!`, 'info');
      return;
    }
    playClick();
    if (hint === v) setHint(null);
    setLoad((l) => ({ ...l, [v]: Math.min(9, l[v] + 1) }));
  };

  const remove = (v) => {
    if (state !== 'load' || !load[v]) return;
    playClick();
    if (hint === v) setHint(null);
    setLoad((l) => ({ ...l, [v]: Math.max(0, l[v] - 1) }));
  };

  const go = (e) => {
    if (state !== 'load') return;
    if (total === order.n) {
      setState('drive');
      playWhoosh();
      api.hit(e.currentTarget, `${order.n} 배달 출발! 100이 ${order.h}개, 10이 ${order.t}개, 1이 ${order.o}개!`);
      later(nextOrder, 1700);
    } else {
      setShakeKey((k) => k + 1);
      const place = load[100] !== order.h ? 100 : load[10] !== order.t ? 10 : 1;
      const name = place === 100 ? '백' : place === 10 ? '십' : '일';
      const need = place === 100 ? order.h : place === 10 ? order.t : order.o;
      const have = load[place];
      setHint(place);
      setTries((t) => t + 1);
      const tip =
        tries >= 1
          ? `${name}의 자리 숫자는 ${need}! ${name} 블록을 ${need}개 실어요. (지금 ${have}개)`
          : `${name} 블록 수를 다시 봐요. 반짝이는 상자를 확인해요!`;
      api.miss(`지금 트럭에는 ${total}! ${tip}`);
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-sky-100 to-amber-50">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Prompt sub={tries >= 2 ? `힌트: ${order.n} = 백 ${order.h} · 십 ${order.t} · 일 ${order.o}` : order.mode === 'read' ? '읽은 수를 블록으로!' : '주문서대로 블록을 실어요'}>📋 주문: {orderText(order)}</Prompt>
        </div>
        <div className="w-28 md:w-40 shrink-0">
          <div className="text-xs font-black text-slate-600 text-center">⏰ 남은 시간</div>
          <TimerBar left={left} total={TIME} />
        </div>
      </div>

      {/* road + truck */}
      <div className="relative flex-1 min-h-0 flex items-end overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-8 bg-slate-600 border-t-4 border-slate-900">
          <div className="absolute top-3 inset-x-0 h-1 bg-[repeating-linear-gradient(90deg,#fff_0_24px,transparent_24px_48px)]" />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ x: '-110%' }}
            animate={state === 'drive' ? { x: '160%' } : { x: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={state === 'drive' ? { duration: 1.2, ease: 'easeIn' } : { type: 'spring', stiffness: 90, damping: 16 }}
            className="relative z-10 mb-5 ml-2 md:ml-8 flex items-end"
          >
            <motion.div key={shakeKey} animate={shakeKey ? { x: [0, -10, 10, -6, 6, 0] } : {}} className="flex items-end">
              {/* bed */}
              <div className="relative min-w-[230px] md:min-w-[340px] h-[120px] md:h-[150px] rounded-lg border-[3px] border-slate-900 bg-orange-200 p-2 flex items-end gap-2 flex-wrap content-end">
                {[100, 10, 1].map((v) =>
                  Array.from({ length: load[v] }, (_, k) => (
                    <motion.button
                      type="button"
                      key={`${v}-${k}`}
                      initial={{ y: -80, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      onClick={() => remove(v)}
                      aria-label={`${v} 블록 빼기`}
                      className="cursor-pointer"
                    >
                      <Piece v={v} small />
                    </motion.button>
                  )),
                )}
                <motion.div
                  key={total}
                  initial={{ scale: 1.3 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-8 left-1/2 -translate-x-1/2 rounded-full border-[3px] border-slate-900 bg-white px-3 font-game text-xl text-slate-900 whitespace-nowrap"
                >
                  {total}
                </motion.div>
              </div>
              {/* cab */}
              <div className="w-20 md:w-24 h-[90px] md:h-[110px] rounded-t-2xl rounded-br-lg border-[3px] border-slate-900 bg-red-500 relative">
                <div className="absolute top-2 right-2 w-10 h-8 rounded-md border-[3px] border-slate-900 bg-sky-200" />
              </div>
            </motion.div>
            <div className="absolute -bottom-5 left-8 w-10 h-10 rounded-full border-4 border-slate-900 bg-slate-700" />
            <div className="absolute -bottom-5 left-[45%] w-10 h-10 rounded-full border-4 border-slate-900 bg-slate-700" />
            <div className="absolute -bottom-5 right-4 w-10 h-10 rounded-full border-4 border-slate-900 bg-slate-700" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute right-3 bottom-10 text-5xl md:text-6xl">🏭</div>
      </div>

      {/* block crates */}
      <div className="flex items-stretch gap-2 md:gap-3">
        {PIECES.map((p) => (
          <button
            key={p.v}
            type="button"
            onClick={() => add(p.v)}
            disabled={state !== 'load'}
            className={`mario-btn flex-1 min-h-[76px] rounded-2xl flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60 ${hint === p.v ? 'bg-amber-100 ring-4 ring-[#F97316] animate-pulse' : 'bg-white'}`}
          >
            <Piece v={p.v} />
            <span className="font-game text-xl md:text-2xl text-slate-900">
              {p.v} <span className="text-base text-slate-500">× {load[p.v]}</span>
            </span>
          </button>
        ))}
        <button
          type="button"
          onClick={go}
          disabled={state !== 'load'}
          className="mario-btn min-h-[76px] px-5 md:px-7 rounded-2xl bg-[#E52521] text-white font-game text-xl md:text-2xl cursor-pointer disabled:opacity-60"
        >
          출발! 🚚
        </button>
      </div>
      <p className="text-center text-xs font-black text-slate-500">트럭에 실린 블록을 누르면 다시 내려요</p>
    </div>
  );
}

export const game = {
  hero: '🚚',
  story: '백 블록 공장에 주문이 쏟아져요! 주문서의 수만큼 블록을 트럭에 싣고 배달해요.',
  howTo: [
    ['📋', '주문서의 수를 읽어요'],
    ['🧱', '100·10·1 블록을 실어요'],
    ['🚚', '출발! 버튼으로 배달'],
  ],
  goal: 6,
  Game: TruckGame,
};

export default function HundredTruck(props) {
  return <ArcadeShell {...props} game={game} />;
}
