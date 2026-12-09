import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ArcadeShell from '../ArcadeShell';
import { OptionGrid, Prompt, josa, shuffle, useLater } from '../kit';
import { FLAG_COUNTRY, Flag } from '../../quest/visuals';
import { playClack, playClick } from '../../../utils/sound';

/* 5-3 세계 음식 요리사 — dishes come out of the festival kitchen; carry each to
   the right country's booth. Dress the costume dolls, and remember Korean
   holiday food and good manners. */

const DISHES = [
  ['🍕', '피자', 'it'],
  ['🍝', '스파게티', 'it'],
  ['🍣', '초밥', 'jp'],
  ['🍙', '주먹밥', 'jp'],
  ['🍜', '쌀국수', 'vn'],
  ['🥖', '바게트', 'fr'],
  ['🥐', '크루아상', 'fr'],
  ['🍔', '햄버거', 'us'],
  ['🌭', '핫도그', 'us'],
  ['🥬', '김치', 'kr'],
  ['🥟', '만두', 'cn'],
];

const CLOTHES = [
  ['👗', '한복', 'kr'],
  ['👘', '기모노', 'jp'],
  ['👚', '아오자이', 'vn'],
];

const HOLIDAY = [
  { scene: '🌕', title: '추석에 우리나라에서 빚어 먹는 떡은?', right: '🍡 송편', wrong: ['🎂 케이크', '🥐 크루아상'], why: '추석에는 햅쌀로 송편을 빚어 먹어요.' },
  { scene: '🧧', title: '설날에 우리나라에서 먹는 음식은?', right: '🍲 떡국', wrong: ['🍕 피자', '🌮 타코'], why: '설날에는 떡국을 먹으며 한 살 더 먹어요.' },
  { scene: '🥻', title: '긴 천을 몸에 둘러 입는 인도의 전통 옷은?', right: '사리', wrong: ['기모노', '한복'], why: '사리는 긴 천을 몸에 감아 입는 인도의 전통 옷이에요.' },
  { scene: '🌮', title: '타코는 어느 나라의 대표 음식일까요?', right: '멕시코', wrong: ['영국', '독일'], why: '타코는 옥수수 빵에 고기와 채소를 싸 먹는 멕시코 음식이에요.' },
];

const MANNER = {
  scene: '🍲❓',
  title: '다른 나라 친구가 처음 보는 음식을 먹고 있어요. 바른 태도는?',
  right: '😋 "어떤 맛이야?" 궁금해하며 물어봐요',
  wrong: ['🤢 "이상한 음식!" 하고 놀려요', '🙈 못 본 척해요'],
  why: '나라마다 즐겨 먹는 음식이 달라요. 관심을 갖고 존중해요.',
};

const PLAN = ['dish', 'dish', 'clothes', 'dish', 'holiday', 'dish', 'sticks', 'dish', 'clothes', 'holiday', 'dish', 'manner'];

function makeDish(d) {
  const others = shuffle(Object.keys(FLAG_COUNTRY).filter((c) => c !== d[2] && DISHES.some((x) => x[2] === c))).slice(0, 3);
  return { d, booths: shuffle([d[2], ...others]) };
}

function FestivalGame({ api }) {
  const later = useLater();
  const holidays = useMemo(() => shuffle(HOLIDAY), []);
  const clothes = useMemo(() => shuffle(CLOTHES), []);
  const [step, setStep] = useState(0);
  const dishDeck = useMemo(() => shuffle(DISHES), []);
  const [dish, setDish] = useState(() => makeDish(dishDeck[0]));
  const [hi, setHi] = useState(0);
  const [ci, setCi] = useState(0);
  const [bad, setBad] = useState([]);
  const [got, setGot] = useState([]);
  const [busy, setBusy] = useState(false);
  const [served, setServed] = useState(null);
  const kind = PLAN[step % PLAN.length];
  const hol = kind === 'manner' ? MANNER : holidays[hi % holidays.length];
  const holOpts = useMemo(() => shuffle([hol.right, ...hol.wrong]), [hol]);
  const cloth = clothes[ci % clothes.length];
  const sticks = useMemo(() => shuffle(['kr', 'cn', 'jp', 'fr', 'us', 'it']), []);

  const next = () => {
    if (kind === 'holiday') setHi((x) => x + 1);
    if (kind === 'clothes') setCi((x) => x + 1);
    setStep((s) => s + 1);
    setDish(makeDish(dishDeck[(step + 1) % dishDeck.length]));
    setBad([]);
    setGot([]);
    setBusy(false);
    setServed(null);
  };
  const win = (el, text, ms = 1500) => {
    setBusy(true);
    playClack();
    api.hit(el, text);
    later(next, ms);
  };

  const toBooth = (code, e) => {
    if (busy || bad.includes(code)) return;
    playClick();
    const want = kind === 'dish' ? dish.d[2] : cloth[2];
    const item = kind === 'dish' ? dish.d : cloth;
    if (code !== want) {
      setBad((b) => [...b, code]);
      api.miss(`${josa(item[1], '은/는')} ${FLAG_COUNTRY[code]}의 ${kind === 'dish' ? '대표 음식' : '전통 옷'}이 아니에요.`);
      return;
    }
    setServed(code);
    win(e.currentTarget, `${item[0]} ${josa(item[1], '은/는')} ${FLAG_COUNTRY[code]}의 ${kind === 'dish' ? '대표 음식' : '전통 옷'}이에요!`);
  };

  const tapStick = (code, e) => {
    if (busy || got.includes(code) || bad.includes(code)) return;
    if (!['kr', 'cn', 'jp'].includes(code)) {
      setBad((b) => [...b, code]);
      api.miss(`${FLAG_COUNTRY[code]}에서는 포크와 나이프를 더 많이 써요.`);
      return;
    }
    playClick();
    const g = [...got, code];
    setGot(g);
    if (g.length === 3) win(e.currentTarget, '대한민국, 중국, 일본은 젓가락을 많이 써요. 베트남도요!');
  };

  const pick = (o, e) => {
    if (busy || bad.includes(o)) return;
    if (o !== hol.right) {
      setBad((b) => [...b, o]);
      api.miss('다시 생각해 봐요!');
      return;
    }
    win(e.currentTarget, hol.why, 1900);
  };

  const boothCodes = kind === 'dish' ? dish.booths : ['kr', 'jp', 'vn'];
  return (
    <div className="absolute inset-0 flex flex-col p-3 md:p-4 gap-2 bg-gradient-to-b from-orange-200 via-amber-100 to-yellow-50">
      <Prompt sub={kind === 'dish' ? '🍽️ 알맞은 나라 부스로 가져가요' : kind === 'clothes' ? '👘 전통 옷 인형 옷 입히기' : kind === 'sticks' ? '🥢 3나라를 골라요' : '🎪 축제 퀴즈'}>
        {kind === 'dish' && `${dish.d[0]} ${josa(dish.d[1], '이/가')} 나왔어요!`}
        {kind === 'clothes' && `${cloth[0]} ${josa(cloth[1], '은/는')} 어느 나라 옷일까요?`}
        {kind === 'sticks' && '밥을 먹을 때 젓가락을 많이 쓰는 나라는?'}
        {(kind === 'holiday' || kind === 'manner') && hol.title}
      </Prompt>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        {/* bunting */}
        <div className="absolute top-0 inset-x-0 flex justify-around text-2xl">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className={i % 2 ? 'text-red-500' : 'text-sky-500'}>
              ▼
            </span>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {(kind === 'dish' || kind === 'clothes') && (
            <motion.div
              key={step}
              initial={{ y: -80, opacity: 0, rotate: -10 }}
              animate={served ? { y: 160, scale: 0.4, opacity: 0 } : { y: 0, opacity: 1, rotate: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-full border-[4px] border-slate-900 bg-white w-40 h-40 md:w-48 md:h-48 flex items-center justify-center text-8xl shadow-[0_6px_0_#0f172a]"
            >
              {kind === 'dish' ? dish.d[0] : cloth[0]}
            </motion.div>
          )}
        </AnimatePresence>
        {kind === 'sticks' && (
          <div className="grid grid-cols-3 gap-3 w-full max-w-xl">
            {sticks.map((c) => (
              <button
                key={c}
                type="button"
                onClick={(e) => tapStick(c, e)}
                className={`mario-btn relative rounded-2xl p-2 flex flex-col items-center gap-1 cursor-pointer ${got.includes(c) ? 'bg-lime-200' : bad.includes(c) ? 'bg-slate-300 opacity-50' : 'bg-white'}`}
              >
                <Flag code={c} size="sm" />
                <span className="font-black">{FLAG_COUNTRY[c]}</span>
                {got.includes(c) && <span className="absolute top-1 right-2 text-2xl">🥢</span>}
              </button>
            ))}
          </div>
        )}
        {(kind === 'holiday' || kind === 'manner') && <div className="text-8xl">{hol.scene}</div>}
      </div>

      {(kind === 'dish' || kind === 'clothes') && (
        <div className={`grid gap-2 ${boothCodes.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
          {boothCodes.map((c) => (
            <button
              key={c}
              type="button"
              onClick={(e) => toBooth(c, e)}
              className={`mario-btn rounded-t-[28px] rounded-b-2xl p-2 flex flex-col items-center gap-1 cursor-pointer bg-[repeating-linear-gradient(90deg,#fff_0_14px,#fecaca_14px_28px)] ${bad.includes(c) ? 'opacity-30' : ''}`}
            >
              <div className="w-16 md:w-20">
                <Flag code={c} size="sm" />
              </div>
              <span className="font-black text-sm md:text-base bg-white/80 rounded px-1">{FLAG_COUNTRY[c]} 부스</span>
            </button>
          ))}
        </div>
      )}
      {(kind === 'holiday' || kind === 'manner') && <OptionGrid opts={holOpts} bad={bad} onPick={pick} />}
    </div>
  );
}

export const game = {
  hero: '👨‍🍳',
  story: '세계 음식 축제가 열렸어요! 주방에서 나온 음식을 알맞은 나라 부스로 가져가고, 전통 옷과 명절 음식도 알아봐요.',
  howTo: [
    ['🍕', '나온 음식을 보고'],
    ['🏳️', '알맞은 나라 부스로!'],
    ['👘', '전통 옷 · 명절 음식'],
  ],
  goal: PLAN.length,
  Game: FestivalGame,
};

export default function FoodFestival(props) {
  return <ArcadeShell {...props} game={game} />;
}
