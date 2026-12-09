import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { Prompt, josa, shuffle, useLater } from '../kit';
import { playClick, playWhoosh } from '../../../utils/sound';

/* 2-5 풍덩! 부력 실험실 — predict float or sink, drop the object into the tank
   and watch what really happens. Special experiments in between. */

const THINGS = [
  { icon: '🥢', name: '나무젓가락', float: true, why: '나무는 가벼워서 물에 떠요.' },
  { icon: '🦆', name: '고무 오리', float: true, why: '고무 오리는 속이 비어 있어서 떠요.' },
  { icon: '🍃', name: '나뭇잎', float: true, why: '나뭇잎은 얇고 가벼워서 떠요.' },
  { icon: '🧽', name: '스펀지', float: true, why: '스펀지는 구멍 속 공기 덕분에 떠요.' },
  { icon: '🍎', name: '사과', float: true, why: '사과는 속에 공기가 있어서 물에 떠요!' },
  { icon: '🏓', name: '탁구공', float: true, why: '탁구공은 속이 비어 있어서 떠요.' },
  { icon: '🍾', name: '뚜껑 닫은 빈 병', float: true, why: '병 속에 공기가 가득해서 떠요.' },
  { icon: '🥇', name: '쇠 메달', float: false, why: '쇠로 만든 메달은 가라앉아요.' },
  { icon: '🥌', name: '돌', float: false, why: '돌은 무거워서 가라앉아요.' },
  { icon: '🔑', name: '쇠 열쇠', float: false, why: '쇠로 만든 열쇠는 가라앉아요.' },
  { icon: '🔩', name: '쇠못', float: false, why: '작아도 쇠못은 가라앉아요.' },
  { icon: '🔮', name: '유리구슬', float: false, why: '유리구슬은 단단하고 무거워서 가라앉아요.' },
  { icon: '🥄', name: '쇠숟가락', float: false, why: '쇠숟가락은 가라앉아요.' },
  { icon: '📎', name: '쇠 클립', float: false, why: '작은 쇠 클립도 가라앉아요.' },
];

const SPECIALS = [
  {
    scene: '🟤',
    title: '찰흙 덩어리가 가라앉았어요! 어떻게 하면 뜰까요?',
    right: '⛵ 넓은 배 모양으로 펴요',
    wrong: ['🟤 더 동그랗게 뭉쳐요', '🔥 물을 따뜻하게 데워요'],
    after: '⛵',
    why: '넓게 펴면 물이 밀어 올리는 힘을 많이 받아서 떠요. 그래서 쇠로 만든 큰 배도 떠요!',
  },
  {
    scene: '🏊🆘',
    title: '친구가 깊은 물에서 허우적거려요! 무엇을 던져 줄까요?',
    right: '⛵ 튜브',
    wrong: ['🔨 망치', '⚓ 닻'],
    after: '⛵',
    why: '튜브는 물에 떠서 친구를 붙잡아 줘요. 직접 뛰어들지 말고 어른을 크게 불러요!',
  },
  {
    scene: '🏐👇',
    title: '물에 뜬 공을 물속으로 꾹 누르면 손에 어떤 느낌이 날까요?',
    right: '⬆️ 물이 공을 위로 밀어 올려요',
    wrong: ['⬇️ 물이 공을 아래로 당겨요', '😶 아무 느낌이 없어요'],
    after: '🏐',
    why: '물은 물체를 위로 밀어 올리는 힘이 있어요. 이 힘 덕분에 물체가 떠요.',
  },
  {
    scene: '🦺',
    title: '물놀이할 때 구명조끼를 입는 까닭은?',
    right: '⛵ 몸이 물에 잘 뜨게 도와줘서',
    wrong: ['😎 멋있어 보여서', '🧣 추위를 막으려고'],
    after: '🦺',
    why: '구명조끼는 몸을 물에 뜨게 해 줘요. 물놀이 때 꼭 입어요!',
  },
];

// P = predict, S = special experiment
const PLAN = ['P', 'P', 'P', 'S', 'P', 'P', 'S', 'P', 'P', 'S', 'P', 'P', 'S'];

function FloatGame({ api }) {
  const later = useLater();
  const deck = useMemo(() => shuffle(THINGS), []);
  const specials = useMemo(() => shuffle(SPECIALS), []);
  const [step, setStep] = useState(0);
  const [pi, setPi] = useState(0);
  const [si, setSi] = useState(0);
  const [drop, setDrop] = useState(null); // object currently falling
  const [tank, setTank] = useState([]); // results so far
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState([]);

  const kind = PLAN[step % PLAN.length];
  const thing = deck[pi % deck.length];
  const sp = specials[si % specials.length];
  const spOpts = useMemo(() => shuffle([sp.right, ...sp.wrong]), [sp]);

  const advance = (wasSpecial) => {
    setDrop(null);
    setBusy(false);
    setBad([]);
    if (wasSpecial) setSi((x) => x + 1);
    else setPi((x) => x + 1);
    setStep((x) => x + 1);
  };

  const predict = (guess, e) => {
    if (busy) return;
    setBusy(true);
    playClick();
    const el = e.currentTarget;
    setDrop(thing);
    playWhoosh();
    later(() => {
      setTank((t) => [...t.slice(-9), { ...thing, id: Math.random(), x: 8 + ((t.length * 23) % 80) }]);
      if (guess === thing.float) api.hit(el, `예측 성공! ${thing.why}`);
      else api.miss(`예측과 달라요! ${josa(thing.name, '은/는')} ${thing.float ? '떠요' : '가라앉아요'}. ${thing.why}`);
      later(() => advance(false), 1500);
    }, 1100);
  };

  const answer = (opt, e) => {
    if (busy || bad.includes(opt)) return;
    if (opt !== sp.right) {
      setBad((b) => [...b, opt]);
      api.miss(`음… 다시 생각해 봐요!`);
      return;
    }
    setBusy(true);
    api.hit(e.currentTarget, sp.why);
    setTank((t) => [...t.slice(-9), { icon: sp.after, id: Math.random(), float: true, x: 50 }]);
    later(() => advance(true), 2200);
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 overflow-hidden bg-gradient-to-b from-teal-100 to-cyan-50">
      <Prompt sub={kind === 'P' ? '먼저 예측하고 → 실험해서 → 결과를 봐요' : '🔬 특별 실험'}>
        {kind === 'P' ? (
          <>
            {thing.icon} {josa(thing.name, '은/는')} 뜰까요, 가라앉을까요?
          </>
        ) : (
          sp.title
        )}
      </Prompt>

      {/* tank */}
      <div className="relative flex-1 min-h-0 mx-auto w-full max-w-2xl">
        {/* the object waiting / falling */}
        {kind === 'P' && (
          <motion.div
            key={`${pi}-${drop ? 'go' : 'wait'}`}
            initial={{ top: '0%', scale: 1 }}
            animate={
              drop
                ? { top: drop.float ? ['0%', '42%', '26%', '30%'] : ['0%', '42%', '80%'], rotate: drop.float ? [0, 8, -6, 0] : 0 }
                : { top: '0%', y: [0, -6, 0] }
            }
            transition={drop ? { duration: 1.1, ease: 'easeIn' } : { duration: 1.4, repeat: Infinity }}
            className="absolute left-1/2 -translate-x-1/2 z-20 text-6xl md:text-7xl"
          >
            {thing.icon}
          </motion.div>
        )}
        {kind === 'S' && (
          <div className="absolute left-1/2 -translate-x-1/2 top-0 z-20 text-6xl md:text-7xl">{sp.scene}</div>
        )}

        <div className="absolute inset-x-0 top-[22%] bottom-0 rounded-b-3xl border-[4px] border-t-0 border-slate-900 bg-white/40 overflow-hidden">
          <motion.div
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 2.4, repeat: Infinity }}
            className="absolute inset-x-0 top-[14%] bottom-0 bg-gradient-to-b from-cyan-300/80 to-blue-500/80"
          >
            <div className="absolute inset-x-0 top-0 h-2 bg-white/60" />
          </motion.div>
          {/* experiment record */}
          {tank.map((o, i) => (
            <motion.span
              key={o.id}
              initial={{ opacity: 0 }}
              animate={o.float ? { opacity: 1, y: [0, -4, 0] } : { opacity: 1 }}
              transition={o.float ? { y: { duration: 2, repeat: Infinity, delay: i * 0.2 }, opacity: { duration: 0.3 } } : { duration: 0.3 }}
              className="absolute text-3xl md:text-4xl"
              style={{ left: `${o.x}%`, top: o.float ? '6%' : undefined, bottom: o.float ? undefined : '3%' }}
            >
              {o.icon}
            </motion.span>
          ))}
        </div>
        <div className="absolute right-2 top-[24%] rounded-xl border-2 border-slate-900 bg-white/90 px-2 py-1 text-xs font-black text-slate-700">
          ⛵ 뜬 것 {tank.filter((o) => o.float).length} · ⬇️ 가라앉은 것 {tank.filter((o) => !o.float).length}
        </div>
      </div>

      {kind === 'P' ? (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={(e) => predict(true, e)}
            className="mario-btn min-h-[80px] rounded-2xl bg-sky-200 font-game text-2xl text-slate-950 cursor-pointer"
          >
            ⛵ 뜰 거야!
          </button>
          <button
            type="button"
            onClick={(e) => predict(false, e)}
            className="mario-btn min-h-[80px] rounded-2xl bg-slate-300 font-game text-2xl text-slate-950 cursor-pointer"
          >
            ⬇️ 가라앉을 거야!
          </button>
        </div>
      ) : (
        <div className="grid gap-2 md:grid-cols-3">
          {spOpts.map((o) => (
            <button
              key={o}
              type="button"
              onClick={(e) => answer(o, e)}
              className={`mario-btn min-h-[64px] rounded-2xl px-3 text-base md:text-lg font-black cursor-pointer ${bad.includes(o) ? 'bg-slate-300 text-slate-500' : 'bg-white text-slate-900'}`}
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const game = {
  hero: '⛵',
  story: '풍덩! 부력 실험실이에요. 물건이 물에 뜰지 가라앉을지 먼저 예측하고, 수조에 넣어 진짜 결과를 확인해요.',
  howTo: [
    ['🤔', '뜰까? 가라앉을까? 예측'],
    ['💦', '수조에 풍덩!'],
    ['🔬', '특별 실험도 해결'],
  ],
  goal: 10,
  Game: FloatGame,
};

export default function FloatLab(props) {
  return <ArcadeShell {...props} game={game} />;
}
