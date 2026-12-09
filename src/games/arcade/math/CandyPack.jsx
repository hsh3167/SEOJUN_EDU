import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, josa, pickOne, rand, shuffle, useLater } from '../kit';
import { playClick, playCoin } from '../../../utils/sound';
import { speak } from '../../../utils/speech';

/* 1-11 묶어 세기 사탕 가게 — pack candies in groups, skip count, then say it
   as "몇의 몇 배" and a multiplication sentence. */

const CANDIES = ['🍬', '🍭', '🍫', '🧁', '🍡'];

function makeOrder(k) {
  const per = pickOne([2, 3, 4, 5]);
  const bags = rand(2, per >= 4 ? 4 : 5);
  const candy = CANDIES[k % CANDIES.length];
  const kind = k % 2 === 0 ? 'pile' : 'bags';
  return { per, bags, total: per * bags, candy, kind };
}

function options(order) {
  const { per, bags, total } = order;
  const right = { text: `${per} × ${bags} = ${total}`, ok: true };
  const pool = [
    { text: `${per} + ${bags} = ${per + bags}`, ok: false },
    { text: `${per} × ${bags + 1} = ${per * (bags + 1)}`, ok: false },
    { text: `${bags} × ${per + 1} = ${bags * (per + 1)}`, ok: false },
  ];
  return shuffle([right, ...shuffle(pool).slice(0, 2)]);
}

function CandyGame({ api }) {
  const later = useLater();
  const [k, setK] = useState(0);
  const order = useMemo(() => makeOrder(k), [k]);
  const opts = useMemo(() => options(order), [order]);
  const [packed, setPacked] = useState(0);
  const [stage, setStage] = useState('pack'); // pack | ask | done
  const [bad, setBad] = useState([]);

  const pileLeft = order.kind === 'pile' ? order.total - packed * order.per : null;

  const next = () => {
    setK((x) => x + 1);
    setPacked(0);
    setStage('pack');
    setBad([]);
  };

  const pack = () => {
    if (stage !== 'pack') return;
    if (order.kind === 'pile' && pileLeft <= 0) return;
    playCoin();
    const n = packed + 1;
    setPacked(n);
    speak(String(n * order.per), { force: true });
    if (order.kind === 'pile' && order.total - n * order.per <= 0) {
      later(() => setStage('ask'), 700);
    }
  };

  const unpack = () => {
    if (stage !== 'pack' || !packed) return;
    playClick();
    setPacked((p) => p - 1);
  };

  const deliver = () => {
    if (stage !== 'pack') return;
    if (packed === order.bags) {
      setStage('ask');
    } else {
      api.miss(`지금 ${packed}봉지예요. 주문은 ${order.bags}봉지예요!`);
    }
  };

  const answer = (o, e) => {
    if (stage !== 'ask' || bad.includes(o.text)) return;
    if (o.ok) {
      setStage('done');
      api.hit(e.currentTarget, `${order.per}씩 ${order.bags}묶음은 ${order.per}의 ${order.bags}배, ${order.per} × ${order.bags} = ${order.total}!`);
      later(next, 2200);
    } else {
      setBad((b) => [...b, o.text]);
      const add = Array.from({ length: order.bags }, () => order.per).join(' + ');
      api.miss(
        bad.length
          ? `${add} = ${order.total}! 반짝이는 식을 봐요. ${order.per}씩 ${order.bags}묶음은 ${josa(`${order.per} × ${order.bags}`, "이에요/예요")}.`
          : `${order.per}개씩 ${order.bags}봉지예요. ${josa(String(order.per), '을/를')} ${order.bags}번 더한 것과 같아요.`,
      );
    }
  };

  const title =
    order.kind === 'pile'
      ? `사탕 ${order.total}개를 ${order.per}개씩 포장해요!`
      : `${order.per}개씩 ${order.bags}봉지 주세요!`;

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-pink-100 to-amber-100">
      <Prompt sub={stage === 'ask' ? '알맞은 곱셈식을 골라요' : '포장 버튼을 누를 때마다 한 봉지씩!'}>
        🧾 {stage === 'ask' ? `모두 몇 개일까요? (${order.per}의 ${order.bags}배)` : title}
      </Prompt>

      <div className="flex-1 min-h-0 flex gap-3">
        {/* pile */}
        <div className="w-[38%] rounded-2xl border-[3px] border-slate-900 bg-white/80 p-2 flex flex-col">
          <div className="text-sm font-black text-slate-600 text-center">
            {order.kind === 'pile' ? `남은 사탕 ${pileLeft}개` : '사탕 창고 (넉넉해요)'}
          </div>
          <div className="flex-1 min-h-0 flex flex-wrap content-center justify-center gap-1 text-3xl md:text-4xl">
            {Array.from({ length: order.kind === 'pile' ? Math.max(0, pileLeft) : 20 }, (_, i) => (
              <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }}>
                {order.candy}
              </motion.span>
            ))}
          </div>
        </div>

        {/* bags */}
        <div className="flex-1 rounded-2xl border-[3px] border-slate-900 bg-amber-50 p-2 flex flex-col">
          <div className="text-sm font-black text-slate-600 text-center">포장한 봉지 (눌러서 풀기)</div>
          <div className="flex-1 min-h-0 flex flex-wrap content-center justify-center gap-2">
            <AnimatePresence>
              {Array.from({ length: packed }, (_, i) => (
                <motion.button
                  type="button"
                  key={i}
                  onClick={unpack}
                  initial={{ scale: 0, y: -40 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0 }}
                  className="relative w-24 md:w-28 rounded-2xl border-[3px] border-slate-900 bg-pink-200 p-1 flex flex-col items-center cursor-pointer"
                >
                  <span className="text-lg leading-none">🎀</span>
                  <span className="flex flex-wrap justify-center text-xl leading-tight">
                    {Array.from({ length: order.per }, (_, j) => (
                      <span key={j}>{order.candy}</span>
                    ))}
                  </span>
                  <span className="absolute -top-3 -right-3 rounded-full border-2 border-slate-900 bg-[#FBD000] w-9 h-9 flex items-center justify-center font-game text-base">
                    {(i + 1) * order.per}
                  </span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
          <div className="text-center font-game text-xl text-slate-800">
            {stage !== 'pack' && packed > 0
              ? `${Array.from({ length: packed }, () => order.per).join(' + ')} = ${packed * order.per}`
              : packed > 0
                ? Array.from({ length: packed }, (_, i) => (i + 1) * order.per).join(' → ')
                : '　'}
          </div>
        </div>
      </div>

      {stage === 'ask' || stage === 'done' ? (
        <div className="grid grid-cols-3 gap-3">
          {opts.map((o) => (
            <button
              key={o.text}
              type="button"
              onClick={(e) => answer(o, e)}
              className={`mario-btn min-h-[76px] rounded-2xl font-game text-2xl md:text-3xl cursor-pointer ${
                stage === 'done' && o.ok ? 'bg-[#22B14C] text-white' : bad.includes(o.text) ? 'bg-slate-200 text-slate-400 line-through' : bad.length >= 2 && o.ok ? 'bg-yellow-100 text-slate-950 ring-8 ring-yellow-300 animate-pulse' : 'bg-white text-slate-950'
              }`}
            >
              {o.text}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={pack}
            className="mario-btn flex-1 min-h-[76px] rounded-2xl bg-[#E52521] text-white font-game text-2xl md:text-3xl cursor-pointer"
          >
            🎀 {order.per}개 포장!
          </button>
          {order.kind === 'bags' && (
            <button
              type="button"
              onClick={deliver}
              className="mario-btn min-h-[76px] px-6 rounded-2xl bg-[#22B14C] text-white font-game text-2xl cursor-pointer"
            >
              배달 🛵
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '🍬',
  story: '사탕 가게에 손님이 왔어요! 사탕을 몇 개씩 묶어 포장하고, 모두 몇 개인지 곱셈으로 말해요.',
  howTo: [
    ['🧾', '주문을 들어요'],
    ['🎀', '포장 버튼으로 묶어 세요'],
    ['✖️', '알맞은 곱셈식을 골라요'],
  ],
  goal: 7,
  Game: CandyGame,
};

export default function CandyPack(props) {
  return <ArcadeShell {...props} game={game} />;
}
