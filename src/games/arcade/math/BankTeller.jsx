import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, TimerBar, rand, readKo, useCountdown, useLater } from '../kit';
import { playClick, playCoin } from '../../../utils/sound';

/* 1-12 천 블록 은행 — pay each customer the exact four-digit amount. */

const TIME = 40;
const MONEY = [
  { v: 1000, label: '1000원', cls: 'w-16 h-9 rounded-md bg-emerald-300', icon: '💵' },
  { v: 100, label: '100원', cls: 'w-9 h-9 rounded-full bg-slate-300', icon: '' },
  { v: 10, label: '10원', cls: 'w-7 h-7 rounded-full bg-amber-500', icon: '' },
  { v: 1, label: '1원', cls: 'w-6 h-6 rounded-full bg-zinc-200', icon: '' },
];
const CUSTOMERS = ['👵', '👨‍🍳', '👩‍🚀', '👩‍🎨', '👮', '🧙', '🤴', '👸'];

function makeCustomer(k) {
  const th = rand(1, 9);
  const h = rand(0, 9);
  const t = rand(0, 9);
  const o = k < 3 ? 0 : rand(0, 9);
  const n = th * 1000 + h * 100 + t * 10 + o;
  const mode = k % 3 === 1 ? 'read' : k % 3 === 2 ? 'place' : 'digits';
  return { n, th, h, t, o, mode, who: CUSTOMERS[k % CUSTOMERS.length] };
}

function want(c) {
  if (c.mode === 'read') return `${readKo(c.n)} 원 주세요!`;
  if (c.mode === 'place') return `천 ${c.th}장, 백 ${c.h}개, 십 ${c.t}개, 일 ${c.o}개를 합친 만큼!`;
  return `${c.n}원 주세요!`;
}

function Coin({ m, small }) {
  return (
    <span
      className={`${m.cls} ${small ? 'scale-75' : ''} inline-flex items-center justify-center border-[3px] border-slate-900 font-black text-[10px] text-slate-900 shrink-0`}
    >
      {m.v === 1000 ? '1000' : m.v}
    </span>
  );
}

function BankGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const [cust, setCust] = useState(() => makeCustomer(0));
  const [tray, setTray] = useState({ 1000: 0, 100: 0, 10: 0, 1: 0 });
  const [state, setState] = useState('pay');
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(null);
  const total = tray[1000] * 1000 + tray[100] * 100 + tray[10] * 10 + tray[1];

  const next = () => {
    const n = k + 1;
    setK(n);
    setCust(makeCustomer(n));
    setTray({ 1000: 0, 100: 0, 10: 0, 1: 0 });
    setState('pay');
    setTries(0);
    setHint(null);
  };

  const left = useCountdown(TIME, {
    roundKey: k,
    running: state === 'pay',
    onExpire: () => {
      setState('gone');
      api.miss(`손님이 기다리다 갔어요. ${cust.n}원은 천 ${cust.th}장, 백 ${cust.h}개, 십 ${cust.t}개, 일 ${cust.o}개예요.`);
      later(next, 2800);
    },
  });

  const add = (v) => {
    if (state !== 'pay') return;
    if (tray[v] >= 9) {
      api.say('같은 돈은 9개까지! 10개가 되면 한 단계 큰 돈으로 바꿔요.', 'info');
      return;
    }
    playCoin();
    if (hint === v) setHint(null);
    setTray((t) => ({ ...t, [v]: Math.min(9, t[v] + 1) }));
  };

  const take = (v) => {
    if (state !== 'pay' || !tray[v]) return;
    playClick();
    if (hint === v) setHint(null);
    setTray((t) => ({ ...t, [v]: Math.max(0, t[v] - 1) }));
  };

  const give = (e) => {
    if (state !== 'pay') return;
    if (total === cust.n) {
      setState('paid');
      api.hit(e.currentTarget, `${cust.n}원! 천의 자리 ${cust.th}, 백의 자리 ${cust.h}, 십의 자리 ${cust.t}, 일의 자리 ${cust.o}.`);
      later(next, 1800);
    } else {
      const diff = cust.n - total;
      const need = { 1000: cust.th, 100: cust.h, 10: cust.t, 1: cust.o };
      const place = [1000, 100, 10, 1].find((v) => tray[v] !== need[v]);
      setHint(place);
      setTries((t) => t + 1);
      api.miss(
        tries >= 1
          ? `${place}원짜리가 ${need[place]}개 필요해요. 지금은 ${tray[place]}개! 반짝이는 돈을 봐요.`
          : `지금 ${total}원이에요. ${diff > 0 ? `${diff}원 모자라요` : `${-diff}원 많아요`}! 천 원부터 차례로 맞춰요.`,
      );
    }
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-emerald-50 to-teal-100">
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0 flex items-center gap-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={k}
              initial={{ x: 120, opacity: 0 }}
              animate={state === 'paid' ? { y: [0, -16, 0], opacity: 1, x: 0 } : { x: 0, opacity: 1 }}
              exit={{ x: -120, opacity: 0 }}
              className="text-6xl md:text-7xl shrink-0"
            >
              {state === 'paid' ? '😄' : state === 'gone' ? '😤' : cust.who}
            </motion.div>
          </AnimatePresence>
          <div className="flex-1 min-w-0">
            <Prompt sub="돈을 쟁반에 올리고 드리기!">💬 {want(cust)}</Prompt>
          </div>
        </div>
        <div className="w-24 md:w-36 shrink-0">
          <div className="text-xs font-black text-slate-600 text-center">😊 손님 기다림</div>
          <TimerBar left={left} total={TIME} />
        </div>
      </div>

      {/* tray */}
      <div className="relative flex-1 min-h-0 rounded-[2rem] border-[3px] border-slate-900 bg-amber-200 p-3 grid grid-cols-4 gap-2">
        {MONEY.map((m) => (
          <div key={m.v} className="rounded-2xl bg-amber-100/80 border-2 border-amber-400 p-1 flex flex-col items-center">
            <span className="text-xs md:text-sm font-black text-amber-800">
              {m.v === 1000 ? '천' : m.v === 100 ? '백' : m.v === 10 ? '십' : '일'}의 자리 · {tray[m.v]}
            </span>
            <div className="flex-1 min-h-0 flex flex-wrap content-start justify-center gap-1 pt-1">
              {Array.from({ length: tray[m.v] }, (_, i) => (
                <motion.button
                  type="button"
                  key={i}
                  initial={{ y: -40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  onClick={() => take(m.v)}
                  className="cursor-pointer"
                  aria-label={`${m.label} 빼기`}
                >
                  <Coin m={m} small />
                </motion.button>
              ))}
            </div>
          </div>
        ))}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full border-[3px] border-slate-900 bg-white px-4 font-game text-2xl">
          {total}원
        </div>
      </div>

      <div className="flex gap-2 md:gap-3">
        {MONEY.map((m) => (
          <button
            key={m.v}
            type="button"
            onClick={() => add(m.v)}
            className={`mario-btn flex-1 min-h-[72px] rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer ${hint === m.v ? 'bg-amber-100 ring-4 ring-[#F97316] animate-pulse' : 'bg-white'}`}
          >
            <Coin m={m} />
            <span className="font-game text-base text-slate-900">{m.label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={give}
          className="mario-btn min-h-[72px] px-5 rounded-2xl bg-[#E52521] text-white font-game text-xl md:text-2xl cursor-pointer"
        >
          드리기 🤲
        </button>
      </div>
    </div>
  );
}

export const game = {
  hero: '🏦',
  story: '천 블록 은행이 문을 열었어요! 손님이 말하는 돈을 정확하게 세어 드려요.',
  howTo: [
    ['💬', '손님 말을 들어요'],
    ['💵', '천·백·십·일 원을 올려요'],
    ['🤲', '드리기 버튼!'],
  ],
  goal: 6,
  Game: BankGame,
};

export default function BankTeller(props) {
  return <ArcadeShell {...props} game={game} />;
}
