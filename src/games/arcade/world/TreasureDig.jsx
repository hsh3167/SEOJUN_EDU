import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, sample, shuffle, useLater } from '../kit';
import { LANDMARK_INFO, Landmark } from '../../quest/visuals';
import { playClack, playClick, playUpgrade } from '../../../utils/sound';

/* 5-5 세계 보물 건축가 — dig the sand off buried world treasures and name
   them, pin each to its country, stack a pyramid from the bottom up, and
   answer the museum guide's questions. */

const KEYS = Object.keys(LANDMARK_INFO);
const COUNTRIES = [...new Set(KEYS.map((k) => LANDMARK_INFO[k][1]))];

const GUIDE = [
  { kind: 'pyramid', title: '이집트의 피라미드는 무엇을 위해 지었을까요?', right: '👑 옛날 왕(파라오)의 무덤', wrong: ['🏫 학교', '🛒 시장'], why: '피라미드는 아주 오래전 이집트 왕의 무덤이에요.' },
  { kind: 'wall', title: '만리장성은 왜 길게 쌓았을까요?', right: '🛡️ 적이 쳐들어오는 것을 막으려고', wrong: ['🏃 달리기 대회를 하려고', '🌊 바닷물을 막으려고'], why: '중국은 적을 막으려고 아주 긴 성벽을 쌓았어요.' },
  { kind: 'bulguksa', title: '경주에 있는 오래된 절로, 세계 유산인 곳은?', right: '🏯 불국사', wrong: ['🗼 에펠탑', '🗽 자유의 여신상'], why: '불국사와 석굴암은 신라 때 지어진 세계 유산이에요.' },
  { kind: null, title: '세계 유산을 구경할 때 바른 태도는?', right: '🙌 만지거나 낙서하지 않고 소중히 봐요', wrong: ['🖍️ 이름을 새겨요', '🧗 올라가서 사진 찍어요'], why: '세계 유산은 모두가 함께 지켜야 할 보물이에요.' },
];

const LAYERS = [
  ['넓은 아랫단', 'w-[90%]', 'bg-amber-500'],
  ['가운데 단', 'w-[62%]', 'bg-amber-400'],
  ['뾰족한 꼭대기', 'w-[34%]', 'bg-amber-300'],
];

const PLAN = ['dig', 'where', 'dig', 'pyramid', 'guide', 'where', 'dig', 'guide', 'where', 'dig', 'guide', 'guide'];

function TreasureGame({ api }) {
  const later = useLater();
  const digs = useMemo(() => sample(KEYS, 4), []);
  const wheres = useMemo(() => shuffle(KEYS.filter((k) => !digs.includes(k))).slice(0, 3), [digs]);
  const guides = useMemo(() => shuffle(GUIDE), []);
  const [step, setStep] = useState(0);
  const [idx, setIdx] = useState({ dig: 0, where: 0, guide: 0 });
  const [sand, setSand] = useState(() => new Set());
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const [layers, setLayers] = useState(0);
  const [shelf, setShelf] = useState([]);
  const kind = PLAN[step % PLAN.length];
  const digKey = digs[idx.dig % digs.length];
  const whereKey = wheres[idx.where % wheres.length];
  const guide = guides[idx.guide % guides.length];

  const opts = useMemo(() => {
    if (kind === 'dig') return shuffle([LANDMARK_INFO[digKey][0], ...sample(KEYS.filter((k) => k !== digKey), 3).map((k) => LANDMARK_INFO[k][0])]);
    if (kind === 'where') return shuffle([LANDMARK_INFO[whereKey][1], ...sample(COUNTRIES.filter((c) => c !== LANDMARK_INFO[whereKey][1]), 3)]);
    if (kind === 'guide') return shuffle([guide.right, ...guide.wrong]);
    return [];
  }, [kind, digKey, whereKey, guide]);
  const layerOrder = useMemo(() => shuffle([0, 1, 2]), []);

  const next = () => {
    if (kind !== 'pyramid') setIdx((x) => ({ ...x, [kind]: x[kind] + 1 }));
    setStep((s) => s + 1);
    setSand(new Set());
    setBad([]);
    setBusy(false);
  };
  const win = (el, text, ms = 1700) => {
    setBusy(true);
    playUpgrade();
    api.hit(el, text);
    later(next, ms);
  };

  const dig = (i) => {
    if (busy || sand.has(i)) return;
    playClick();
    setSand((s) => new Set([...s, i]));
  };

  const pick = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (kind === 'dig') {
      const [name, country] = LANDMARK_INFO[digKey];
      if (o !== name) {
        setBad((b) => [...b, o]);
        api.miss('모래를 더 파서 모양을 잘 봐요!');
        return;
      }
      setSand(new Set(Array.from({ length: 9 }, (_, i) => i)));
      setShelf((s) => [...s, digKey]);
      win(e.currentTarget, `${country}의 ${josa(name, '이에요/예요')}! ${sand.size <= 3 ? '조금만 파고 알아맞혔어요!' : '보물 발견!'}`);
      return;
    }
    if (kind === 'where') {
      const [name, country] = LANDMARK_INFO[whereKey];
      if (o !== country) {
        setBad((b) => [...b, o]);
        api.miss(`${josa(name, '은/는')} ${o}에 있지 않아요.`);
        return;
      }
      setShelf((s) => [...s, whereKey]);
      win(e.currentTarget, `${josa(name, '은/는')} ${country}에 있어요!`);
      return;
    }
    if (o !== guide.right) {
      setBad((b) => [...b, o]);
      api.miss('안내판을 다시 떠올려 봐요!');
      return;
    }
    win(e.currentTarget, guide.why, 2000);
  };

  const stack = (li, e) => {
    if (busy) return;
    if (li !== layers) {
      api.miss(layers === 0 ? '아래를 넓고 튼튼하게! 가장 넓은 돌부터 쌓아요.' : '아래부터 차례대로 쌓아요!');
      return;
    }
    playClack();
    const n = layers + 1;
    setLayers(n);
    if (n === 3) win(e.currentTarget, '아래를 넓게 쌓아야 꼭대기까지 올릴 수 있어요. 피라미드 완성!');
  };

  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-amber-100 via-orange-50 to-yellow-100">
      {/* museum shelf */}
      <div className="flex items-center gap-1 rounded-xl border-[3px] border-slate-900 bg-amber-800 px-2 py-1 min-h-[40px] overflow-x-auto">
        <span className="text-xs font-black text-amber-100 whitespace-nowrap">🏛️ 보물 전시실</span>
        {shelf.map((k, i) => (
          <motion.span key={i} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="shrink-0 rounded-md bg-amber-100 px-1.5 text-xs font-black">
            {LANDMARK_INFO[k][0]}
          </motion.span>
        ))}
      </div>

      <Prompt sub={kind === 'dig' ? '⛏️ 모래를 눌러 파고, 언제든 이름을 골라요' : kind === 'where' ? '🗺️ 보물이 있는 나라' : kind === 'pyramid' ? '🧱 아래부터 차례대로' : '👩‍🏫 박물관 안내원 퀴즈'}>
        {kind === 'dig' && '모래 속에 어떤 세계의 보물이 묻혀 있을까요?'}
        {kind === 'where' && `${josa(LANDMARK_INFO[whereKey][0], '이/가')} 있는 나라는?`}
        {kind === 'pyramid' && '피라미드를 쌓아요! 어느 돌부터 놓을까요?'}
        {kind === 'guide' && guide.title}
      </Prompt>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {kind === 'dig' && (
            <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative w-full max-w-sm aspect-[4/3]">
              <div className="absolute inset-0 flex items-center justify-center">
                <Landmark kind={digKey} />
              </div>
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }, (_, i) => (
                  <motion.button
                    key={i}
                    type="button"
                    aria-label="모래 파기"
                    onClick={() => dig(i)}
                    animate={sand.has(i) ? { opacity: 0, scale: 0.6 } : { opacity: 1, scale: 1 }}
                    className="bg-[radial-gradient(circle_at_30%_30%,#fde68a,#d97706)] border border-amber-700 cursor-pointer text-2xl"
                    style={{ pointerEvents: sand.has(i) ? 'none' : 'auto' }}
                  >
                    ⛏️
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
          {kind === 'where' && (
            <motion.div key={step} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-sm">
              <Landmark kind={whereKey} />
            </motion.div>
          )}
          {kind === 'guide' && guide.kind && (
            <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-xs">
              <Landmark kind={guide.kind} />
            </motion.div>
          )}
          {kind === 'guide' && !guide.kind && <div className="text-8xl">🏛️</div>}
          {kind === 'pyramid' && (
            <div className="w-full max-w-md h-full flex flex-col-reverse items-center justify-start pb-2">
              <div className="w-full h-3 bg-amber-200 border-t-[3px] border-slate-900" />
              {LAYERS.slice(0, layers).map((l) => (
                <motion.div
                  key={l[0]}
                  initial={{ y: -120, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className={`${l[1]} ${l[2]} h-12 md:h-16 border-[3px] border-slate-900 ${l[0] === '뾰족한 꼭대기' ? '[clip-path:polygon(50%_0,100%_100%,0_100%)]' : 'rounded-sm'}`}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {kind === 'pyramid' ? (
        <div className="grid grid-cols-3 gap-2">
          {layerOrder.map((li) => (
            <button
              key={li}
              type="button"
              onClick={(e) => stack(li, e)}
              disabled={li < layers}
              className={`mario-btn rounded-2xl bg-white p-2 flex flex-col items-center gap-1 cursor-pointer ${li < layers ? 'opacity-30' : ''}`}
            >
              <span className={`${LAYERS[li][1]} h-5 ${LAYERS[li][2]} border-2 border-slate-900`} />
              <span className="font-black text-sm md:text-base">{LAYERS[li][0]}</span>
            </button>
          ))}
        </div>
      ) : (
        <OptionGrid opts={opts} bad={bad} onPick={pick} cols={kind === 'guide' ? 1 : 4} big={kind !== 'guide'} />
      )}
    </div>
  );
}

export const game = {
  hero: '🏛️',
  story: '세계 보물 건축가가 되어 모래 속에 묻힌 피라미드, 만리장성, 에펠탑 같은 세계의 보물을 찾아 전시실을 채워요!',
  howTo: [
    ['⛏️', '모래를 파서 보물 찾기'],
    ['🗺️', '보물이 있는 나라 맞히기'],
    ['🧱', '피라미드 쌓기'],
  ],
  goal: PLAN.length,
  Game: TreasureGame,
};

export default function TreasureDig(props) {
  return <ArcadeShell {...props} game={game} />;
}
